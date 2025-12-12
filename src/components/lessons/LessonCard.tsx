import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Calendar, Clock, BookOpen, MessageSquare, ClipboardList, Edit, Trash2 } from "lucide-react";
import type { Lesson, LessonWithStudent } from "@/types/database";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { EditLessonDialog } from "./EditLessonDialog";

interface LessonCardProps {
  lesson: Lesson | LessonWithStudent;
  showStudent?: boolean;
  isTeacher?: boolean;
  onUpdate?: () => void;
}

export function LessonCard({ lesson, showStudent = false, isTeacher = false, onUpdate }: LessonCardProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const lessonDate = parseISO(lesson.lesson_date);
  const formattedDate = format(lessonDate, "d MMMM yyyy, EEEE", { locale: tr });
  
  const studentName = "students" in lesson && lesson.students 
    ? `${lesson.students.first_name} ${lesson.students.last_name}`
    : null;

  const handleDelete = async () => {
    setDeleting(true);
    const { error } = await supabase.from("lessons").delete().eq("id", lesson.id);

    setDeleting(false);
    setDeleteDialogOpen(false);

    if (error) {
      console.error("Error deleting lesson:", error);
      toast.error("Ders kaydı silinirken bir hata oluştu");
      return;
    }

    toast.success("Ders kaydı başarıyla silindi");
    onUpdate?.();
  };

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2">
              {lesson.start_time && (
                <Badge variant="outline" className="font-mono">
                  <Clock className="w-3 h-3 mr-1" />
                  {lesson.start_time.slice(0, 5)}
                </Badge>
              )}
              {lesson.duration_minutes && (
                <Badge variant="secondary">
                  {lesson.duration_minutes} dk
                </Badge>
              )}
              {isTeacher && (
                <div className="flex items-center gap-1 ml-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setEditDialogOpen(true)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

        {/* Student name if showing */}
        {showStudent && studentName && (
          <p className="font-display font-semibold text-foreground mb-2">
            {studentName}
          </p>
        )}

        {/* Topics */}
        {lesson.topics_covered && (
          <div className="mb-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
              <BookOpen className="w-4 h-4 text-primary" />
              İşlenen Konular
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {lesson.topics_covered}
            </p>
          </div>
        )}

        {/* Performance note */}
        {lesson.performance_note && (
          <div className="mb-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
              <MessageSquare className="w-4 h-4 text-accent" />
              Değerlendirme
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {lesson.performance_note}
            </p>
          </div>
        )}

        {/* Homework */}
        {lesson.homework_summary && (
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
              <ClipboardList className="w-4 h-4 text-warning" />
              Verilen Ödev
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {lesson.homework_summary}
            </p>
          </div>
        )}

        {/* Completion status */}
        {isTeacher && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Durum:</span>{" "}
              {lesson.is_completed ? (
                <span className="text-success">✓ Yapıldı</span>
              ) : (
                <span className="text-muted-foreground">○ Yapılmadı</span>
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>

    <EditLessonDialog
      open={editDialogOpen}
      onOpenChange={setEditDialogOpen}
      lesson={lesson}
      onSuccess={() => {
        setEditDialogOpen(false);
        onUpdate?.();
      }}
    />

    <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Ders Kaydını Sil</AlertDialogTitle>
          <AlertDialogDescription>
            Bu ders kaydını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>İptal</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={deleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleting ? "Siliniyor..." : "Sil"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>
  );
}
