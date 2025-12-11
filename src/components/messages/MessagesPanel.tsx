import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Send, Loader2, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { Message } from "@/types/database";

interface MessagesPanelProps {
  studentId: string;
}

interface MessageWithSender extends Message {
  sender?: {
    full_name: string | null;
  };
}

export function MessagesPanel({ studentId }: MessagesPanelProps) {
  const { user, role } = useAuth();
  const [messages, setMessages] = useState<MessageWithSender[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`messages-${studentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "parent_teacher_messages",
          filter: `student_id=eq.${studentId}`,
        },
        () => {
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from("parent_teacher_messages")
      .select(`
        *,
        sender:profiles!parent_teacher_messages_sender_profile_id_fkey(full_name)
      `)
      .eq("student_id", studentId)
      .order("created_at", { ascending: true });

    setLoading(false);

    if (error) {
      console.error("Error fetching messages:", error);
      return;
    }

    setMessages(data || []);

    // Mesajlar görüntülendiğinde, kullanıcının kendi gönderdiği mesajlar hariç, diğer kişinin gönderdiği okunmamış mesajları okundu olarak işaretle
    if (data && user) {
      const unreadMessages = data.filter(
        (msg) => 
          msg.sender_profile_id !== user.id && 
          (msg.is_read === false || msg.is_read === null)
      );

      if (unreadMessages.length > 0) {
        const messageIds = unreadMessages.map((msg) => msg.id);
        await supabase
          .from("parent_teacher_messages")
          .update({ is_read: true })
          .in("id", messageIds);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !user) return;

    setSending(true);

    const { error } = await supabase.from("parent_teacher_messages").insert({
      student_id: studentId,
      sender_profile_id: user.id,
      message_text: newMessage.trim(),
    });

    setSending(false);

    if (error) {
      console.error("Error sending message:", error);
      toast.error("Mesaj gönderilemedi");
      return;
    }

    setNewMessage("");
  };

  const isOwnMessage = (message: MessageWithSender) => {
    return message.sender_profile_id === user?.id;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-display flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Mesajlar
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {/* Messages list */}
        <div className="h-64 overflow-y-auto mb-4 space-y-3 p-2 bg-muted/30 rounded-lg">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">Henüz mesaj yok</p>
            </div>
          ) : (
            messages.map((message) => {
              const isOwn = isOwnMessage(message);
              return (
                <div
                  key={message.id}
                  className={`flex gap-2 ${isOwn ? "flex-row-reverse" : ""}`}
                >
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarFallback className={`text-xs ${isOwn ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
                      {message.sender?.full_name?.[0]?.toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`max-w-[75%] ${isOwn ? "text-right" : ""}`}>
                    <div className={`inline-block px-3 py-2 rounded-lg ${isOwn ? "bg-primary text-primary-foreground" : "bg-card border"}`}>
                      <p className="text-sm">{message.message_text}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {message.sender?.full_name || (isOwn ? (role === "teacher" ? "Öğretmen" : "Veli") : "")}{" "}
                      · {format(parseISO(message.created_at), "d MMM HH:mm", { locale: tr })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message input */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Mesajınızı yazın..."
            className="min-h-[44px] max-h-24 resize-none"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
          />
          <Button type="submit" size="icon" disabled={sending || !newMessage.trim()}>
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
