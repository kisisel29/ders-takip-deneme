import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, BookOpen, MessageSquare, ClipboardList } from "lucide-react";
import type { Lesson, LessonWithStudent } from "@/types/database";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface LessonCardProps {
  lesson: Lesson | LessonWithStudent;
  showStudent?: boolean;
}

export function LessonCard({ lesson, showStudent = false }: LessonCardProps) {
  const lessonDate = parseISO(lesson.lesson_date);
  const formattedDate = format(lessonDate, "d MMMM yyyy, EEEE", { locale: tr });
  
  const studentName = "students" in lesson && lesson.students 
    ? `${lesson.students.first_name} ${lesson.students.last_name}`
    : null;

  return (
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

        {/* Next lesson */}
        {lesson.next_lesson_at && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Sonraki Ders:</span>{" "}
              {format(parseISO(lesson.next_lesson_at), "d MMMM yyyy, HH:mm", { locale: tr })}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
