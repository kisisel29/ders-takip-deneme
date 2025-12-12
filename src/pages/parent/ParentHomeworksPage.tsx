import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { HomeworkCard } from "@/components/homeworks/HomeworkCard";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ClipboardList } from "lucide-react";
import type { Student, Homework, Lesson } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ParentHomeworksPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  useEffect(() => {
    if (selectedStudent) {
      fetchHomeworks();
      fetchLessons();
    }
  }, [selectedStudent]);

  // Realtime subscription for homeworks
  useEffect(() => {
    if (!selectedStudent) return;

    const channel = supabase
      .channel(`homeworks-changes-${selectedStudent.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'homeworks',
          filter: `student_id=eq.${selectedStudent.id}`,
        },
        () => {
          fetchHomeworks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedStudent]);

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
    if (data && data.length > 0) {
      setSelectedStudent(data[0]);
    } else {
      setLoading(false);
    }
  };

  const fetchLessons = async () => {
    if (!selectedStudent) return;

    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("student_id", selectedStudent.id)
      .order("lesson_date", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Error fetching lessons:", error);
      return;
    }

    setLessons(data || []);
  };

  const fetchHomeworks = async () => {
    if (!selectedStudent) return;

    const { data, error } = await supabase
      .from("homeworks")
      .select("*")
      .eq("student_id", selectedStudent.id)
      .order("assigned_at", { ascending: false });

    setLoading(false);

    if (error) {
      console.error("Error fetching homeworks:", error);
      return;
    }

    setHomeworks(data || []);
  };

  const handleHomeworkUpdate = () => {
    fetchHomeworks();
  };

  // Get next lesson date for the selected student
  // Find the closest future lesson date from all lessons' next_lesson_at
  const now = new Date();
  const futureLessonDates = lessons
    .map(l => l.next_lesson_at)
    .filter(date => date !== null)
    .map(date => new Date(date!))
    .filter(date => date >= now)
    .sort((a, b) => a.getTime() - b.getTime());
  
  const nextLessonDate = futureLessonDates.length > 0 ? futureLessonDates[0] : null;

  // Filter homeworks: pending (not completed) and due before or on next lesson date
  const pendingHomeworks = homeworks.filter(h => {
    if (h.is_completed) return false;
    if (!nextLessonDate) return true; // If no next lesson, show all pending
    if (!h.due_at) return true; // If no due date, show it
    const dueDate = new Date(h.due_at);
    return dueDate <= nextLessonDate; // Show if due before or on next lesson
  });

  const completedHomeworks = homeworks.filter(h => h.is_completed);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (students.length === 0) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Henüz kayıtlı öğrenciniz bulunmamaktadır.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="Ödevler"
        description="Öğrencinizin ödevlerini görüntüleyin ve tamamlandı olarak işaretleyin"
      />

      {/* Student Selection (if multiple) */}
      {students.length > 1 && (
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
          {students.map((student) => {
            const isSelected = selectedStudent?.id === student.id;
            return (
              <button
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className={`px-4 py-2 rounded-lg border transition-all shrink-0 ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border hover:border-primary/50"
                }`}
              >
                {student.first_name} {student.last_name}
              </button>
            );
          })}
        </div>
      )}

      {selectedStudent && (
        <Tabs defaultValue="pending">
          <TabsList className="mb-4">
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              Bekleyen Ödevler ({pendingHomeworks.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              Tamamlanan Ödevler ({completedHomeworks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {pendingHomeworks.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    {nextLessonDate
                      ? "Sonraki derse kadar bekleyen ödev yok"
                      : "Bekleyen ödev yok"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {pendingHomeworks.map((homework) => (
                  <HomeworkCard
                    key={homework.id}
                    homework={homework}
                    onUpdate={handleHomeworkUpdate}
                    isParent={true}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {completedHomeworks.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    Tamamlanan ödev yok
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {completedHomeworks.map((homework) => (
                  <HomeworkCard
                    key={homework.id}
                    homework={homework}
                    onUpdate={handleHomeworkUpdate}
                    isParent={true}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </DashboardLayout>
  );
}

