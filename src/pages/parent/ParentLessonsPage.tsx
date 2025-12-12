import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LessonCard } from "@/components/lessons/LessonCard";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, BookOpen } from "lucide-react";
import type { Student, Lesson } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";

export default function ParentLessonsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  useEffect(() => {
    if (students.length > 0) {
      fetchLessons();
    }
  }, [students]);

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("parent_id", user?.id)
      .eq("is_active", true);

    if (error) {
      console.error("Error fetching students:", error);
      setLoading(false);
      return;
    }

    setStudents(data || []);
  };

  const fetchLessons = async () => {
    if (students.length === 0) {
      setLessons([]);
      setLoading(false);
      return;
    }

    const studentIds = students.map((s) => s.id);

    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .in("student_id", studentIds)
      .order("lesson_date", { ascending: false })
      .order("start_time", { ascending: false })
      .limit(50);

    setLoading(false);

    if (error) {
      console.error("Error fetching lessons:", error);
      return;
    }

    setLessons(data || []);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display">Ders Geçmişi</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Son Dersler
          </CardTitle>
        </CardHeader>
        <CardContent>
          {lessons.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Ders kaydı bulunamadı
            </p>
          ) : (
            <div className="space-y-3">
              {lessons.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}






