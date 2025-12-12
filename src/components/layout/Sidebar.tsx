import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { signOut } from "@/lib/auth";
import { 
  Users, 
  BookOpen, 
  ClipboardList, 
  MessageSquare, 
  Home,
  LogOut,
  GraduationCap,
  Menu,
  X,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface SidebarProps {
  isTeacher: boolean;
}

export function Sidebar({ isTeacher }: SidebarProps) {
  const location = useLocation();
  const { profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const [messageCount, setMessageCount] = useState<number>(0);

  useEffect(() => {
    fetchMessageCount();

    // Realtime subscription for message updates
    if (profile?.id) {
      const channel = supabase
        .channel("sidebar-messages")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "parent_teacher_messages",
          },
          () => {
            fetchMessageCount();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTeacher, profile?.id]);

  const fetchMessageCount = async () => {
    try {
      if (!profile?.id) {
        setMessageCount(0);
        return;
      }

      let studentsQuery = supabase.from("students").select("id").eq("is_active", true);

      if (!isTeacher) {
        studentsQuery = studentsQuery.eq("parent_id", profile.id);
      }

      const { data: students, error: studentError } = await studentsQuery;
      if (studentError || !students || students.length === 0) {
        setMessageCount(0);
        return;
      }

      const studentIds = students.map((s) => s.id);
      
      // Sadece okunmamış mesajları say (kullanıcının kendi gönderdiği mesajlar hariç)
      // Önce tüm mesajları al, sonra filtrele (Supabase'in or() syntax'ı karmaşık olabilir)
      const { data: allMessages, error: messageError } = await supabase
        .from("parent_teacher_messages")
        .select("id, sender_profile_id, is_read")
        .in("student_id", studentIds)
        .neq("sender_profile_id", profile.id); // Kendi gönderdiği mesajları sayma

      if (messageError) {
        setMessageCount(0);
        return;
      }

      // Sadece okunmamış mesajları say
      const unreadCount = (allMessages || []).filter(
        (msg) => msg.is_read === false || msg.is_read === null
      ).length;

      setMessageCount(unreadCount);

      if (messageError || count === null) {
        setMessageCount(0);
        return;
      }

      setMessageCount(count);
    } catch (err) {
      console.error("Error fetching message count:", err);
      setMessageCount(0);
    }
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      console.error("Sign out error:", error);
      return;
    }
    navigate("/auth");
  };

  const teacherLinks = [
    { to: "/teacher", icon: Home, label: "Ana Sayfa" },
    { to: "/teacher/students", icon: Users, label: "Öğrencilerim" },
    { to: "/teacher/schedule", icon: Calendar, label: "Haftalık Program" },
    { to: "/teacher/lessons", icon: BookOpen, label: "Ders Kayıtları" },
    { to: "/teacher/homeworks", icon: ClipboardList, label: "Ödevler" },
    { to: "/teacher/reports", icon: BookOpen, label: "Raporlar" },
    { to: "/teacher/messages", icon: MessageSquare, label: "Mesajlar" },
  ];

  const parentLinks = [
    { to: "/parent", icon: Home, label: "Ana Sayfa" },
    { to: "/parent/lessons", icon: BookOpen, label: "Ders Geçmişi" },
    { to: "/parent/homeworks", icon: ClipboardList, label: "Ödevler" },
    { to: "/parent/messages", icon: MessageSquare, label: "Mesajlar" },
  ];

  const links = isTeacher ? teacherLinks : parentLinks;

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6 border-b-3 border-teal-300/30">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400 via-yellow-400 to-pink-400 flex items-center justify-center shadow-xl transform hover:scale-110 hover:rotate-3 transition-all duration-300 relative">
          <GraduationCap className="w-7 h-7 text-white drop-shadow-lg" />
          <span className="absolute -top-1 -right-1 text-yellow-500 text-lg animate-bounce" style={{ animationDuration: '2s' }}>⭐</span>
        </div>
        <div>
          <h1 className="font-display font-extrabold text-xl bg-gradient-to-r from-teal-500 via-yellow-500 to-pink-500 bg-clip-text text-transparent">
            Özel Ders
          </h1>
          <p className="text-xs text-sidebar-foreground/80 font-semibold">Takip Sistemi</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const isActive = location.pathname === link.to || 
            (link.to !== "/teacher" && link.to !== "/parent" && location.pathname.startsWith(link.to));
          const showMessageBadge = link.label === "Mesajlar" && messageCount > 0;
          
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "sidebar-item",
                isActive && "sidebar-item-active"
              )}
            >
              <link.icon className="w-5 h-5" />
              <span className="font-medium">{link.label}</span>
              {showMessageBadge && (
                <span className="ml-auto inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold text-white bg-red-500 rounded-full">
                  {messageCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User info and logout */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="mb-3 px-3">
          <p className="text-sm font-medium text-sidebar-foreground truncate">
            {profile?.full_name || "Kullanıcı"}
          </p>
          <p className="text-xs text-sidebar-foreground/60">
            {isTeacher ? "Öğretmen" : "Veli"}
          </p>
        </div>
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start gap-3 text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="w-5 h-5" />
          <span>Çıkış Yap</span>
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-teal-900 to-teal-800 px-4 py-3 flex items-center justify-between shadow-lg border-b-3 border-teal-400/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 via-yellow-400 to-pink-400 flex items-center justify-center shadow-md">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-extrabold text-white">Özel Ders</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-foreground/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside className={cn(
        "lg:hidden fixed top-14 left-0 bottom-0 z-40 w-64 bg-gradient-to-b from-teal-900 via-teal-800 to-teal-900 flex flex-col transition-transform duration-300 shadow-2xl border-r-3 border-teal-400/30",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 bg-gradient-to-b from-teal-900 via-teal-800 to-teal-900 flex-col z-30 shadow-2xl border-r-3 border-teal-400/30">
        <SidebarContent />
      </aside>
    </>
  );
}
