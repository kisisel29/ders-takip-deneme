import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LessonCard } from "@/components/lessons/LessonCard";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, BookOpen } from "lucide-react";
import type { Lesson } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";

export default function TeacherLessonsPage() {
  const { role } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role === "teacher") {
      fetchLessons();
    }
  }, [role]);

  const fetchLessons = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("lessons")
      .select("*")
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
        <h1 className="text-2xl font-display">Ders Kayıtları</h1>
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
              Henüz ders kaydı yok
            </p>
          ) : (
            <div className="space-y-3">
              {lessons.map((lesson) => (
                <LessonCard 
                  key={lesson.id} 
                  lesson={lesson} 
                  isTeacher={true}
                  onUpdate={fetchLessons}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}






