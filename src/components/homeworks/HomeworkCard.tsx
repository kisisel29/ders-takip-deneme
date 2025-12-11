import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ExternalLink, CheckCircle, Circle, Clock } from "lucide-react";
import type { Homework } from "@/types/database";
import { format, parseISO, isPast, isToday } from "date-fns";
import { tr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface HomeworkCardProps {
  homework: Homework & {
    students?: {
      first_name: string;
      last_name: string;
    };
  };
  onUpdate?: () => void;
  isTeacher?: boolean;
  isParent?: boolean;
}

export function HomeworkCard({ homework, onUpdate, isTeacher = false, isParent = false }: HomeworkCardProps) {
  const dueDate = homework.due_at ? parseISO(homework.due_at) : null;
  const isOverdue = dueDate && isPast(dueDate) && !homework.is_completed;
  const isDueToday = dueDate && isToday(dueDate);

  const handleToggleComplete = async () => {
    const { error } = await supabase
      .from("homeworks")
      .update({
        is_completed: !homework.is_completed,
        completed_at: !homework.is_completed ? new Date().toISOString() : null,
      })
      .eq("id", homework.id);

    if (error) {
      console.error("Error updating homework:", error);
      toast.error("Ödev durumu güncellenirken hata oluştu");
      return;
    }

    toast.success(homework.is_completed ? "Ödev tamamlanmadı olarak işaretlendi" : "Ödev tamamlandı olarak işaretlendi");
    onUpdate?.();
  };

  return (
    <Card className={`transition-all ${homework.is_completed ? "opacity-70" : ""} ${isOverdue ? "border-destructive/50" : ""}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Completion toggle - Show for both teacher and parent */}
          {(isTeacher || isParent) && (
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 mt-0.5"
              onClick={handleToggleComplete}
            >
              {homework.is_completed ? (
                <CheckCircle className="w-5 h-5 text-success" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground" />
              )}
            </Button>
          )}

          <div className="flex-1 min-w-0">
            {/* Student name (for teacher view) */}
            {isTeacher && homework.students && (
              <div className="text-xs text-muted-foreground mb-1">
                {homework.students.first_name} {homework.students.last_name}
              </div>
            )}

            {/* Title and status */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className={`font-display font-semibold ${homework.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {homework.title}
              </h4>
              <div className="flex items-center gap-2 flex-shrink-0">
                {homework.is_completed ? (
                  <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                    Tamamlandı
                  </Badge>
                ) : isOverdue ? (
                  <Badge variant="destructive">
                    Gecikmiş
                  </Badge>
                ) : isDueToday ? (
                  <Badge variant="default" className="bg-warning text-warning-foreground">
                    Bugün Son
                  </Badge>
                ) : null}
              </div>
            </div>

            {/* Description */}
            {homework.description && (
              <p className="text-sm text-muted-foreground mb-2">
                {homework.description}
              </p>
            )}

            {/* Due date */}
            {dueDate && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Clock className="w-4 h-4" />
                <span>Teslim: {format(dueDate, "d MMMM yyyy, HH:mm", { locale: tr })}</span>
              </div>
            )}

            {/* Teacher note */}
            {homework.teacher_note && (
              <p className="text-sm text-muted-foreground italic bg-muted/50 p-2 rounded-lg mb-2">
                "{homework.teacher_note}"
              </p>
            )}

            {/* Resource link */}
            {homework.resource_url && (
              <Button variant="link" size="sm" className="h-auto p-0" asChild>
                <a href={homework.resource_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Kaynak Linki
                </a>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
