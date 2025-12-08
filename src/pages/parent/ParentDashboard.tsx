import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { LessonCard } from "@/components/lessons/LessonCard";
import { HomeworkCard } from "@/components/homeworks/HomeworkCard";
import { MessagesPanel } from "@/components/messages/MessagesPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, ClipboardList, MessageSquare, Calendar, Clock, Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { Student, Lesson, Homework } from "@/types/database";

export default function ParentDashboard() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  useEffect(() => {
    if (selectedStudent) {
      fetchLessons();
      fetchHomeworks();
    }
  }, [selectedStudent]);

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("parent_id", user?.id)
      .eq("is_active", true);

    setLoading(false);

    if (error) {
      console.error("Error fetching students:", error);
      return;
    }

    setStudents(data || []);
    if (data && data.length > 0) {
      setSelectedStudent(data[0]);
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

    if (error) {
      console.error("Error fetching homeworks:", error);
      return;
    }

    setHomeworks(data || []);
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

  if (students.length === 0) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Henüz kayıtlı öğrenciniz bulunmamaktadır.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Lütfen öğretmeninizle iletişime geçin.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const lastLesson = lessons[0];
  const nextLesson = lessons.find(l => l.next_lesson_at);
  const pendingHomeworks = homeworks.filter(h => !h.is_completed);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Günaydın";
    if (hour < 18) return "İyi günler";
    return "İyi akşamlar";
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={`${getGreeting()}, ${profile?.full_name?.split(" ")[0] || "Sayın Veli"}!`}
        description="Çocuğunuzun ders takibini buradan görüntüleyebilirsiniz"
      />

      {/* Student Selection (if multiple) */}
      {students.length > 1 && (
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
          {students.map((student) => {
            const isSelected = selectedStudent?.id === student.id;
            const initials = `${student.first_name[0]}${student.last_name[0]}`.toUpperCase();
            
            return (
              <button
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all shrink-0 ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border hover:border-primary/50"
                }`}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className={isSelected ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/10 text-primary"}>
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">
                  {student.first_name} {student.last_name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selectedStudent && (
        <>
          {/* Student Info & Quick Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {/* Student Card */}
            <Card className="md:col-span-1">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="w-12 h-12 border-2 border-primary/20">
                    <AvatarFallback className="bg-primary/10 text-primary font-display font-bold">
                      {`${selectedStudent.first_name[0]}${selectedStudent.last_name[0]}`.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="font-display font-bold text-lg">
                      {selectedStudent.first_name} {selectedStudent.last_name}
                    </h2>
                    {selectedStudent.grade_level && (
                      <Badge variant="secondary">{selectedStudent.grade_level}</Badge>
                    )}
                  </div>
                </div>
                {selectedStudent.school_name && (
                  <p className="text-sm text-muted-foreground">
                    {selectedStudent.school_name}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Next Lesson */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Sonraki Ders
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {nextLesson?.next_lesson_at ? (
                  <p className="text-lg font-display font-bold">
                    {format(parseISO(nextLesson.next_lesson_at), "d MMMM, EEEE", { locale: tr })}
                    <span className="block text-sm font-normal text-muted-foreground">
                      Saat {format(parseISO(nextLesson.next_lesson_at), "HH:mm")}
                    </span>
                  </p>
                ) : (
                  <p className="text-muted-foreground">Planlanmadı</p>
                )}
              </CardContent>
            </Card>

            {/* Pending Homeworks */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" />
                  Bekleyen Ödev
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-3xl font-display font-bold text-foreground">
                  {pendingHomeworks.length}
                </p>
                <p className="text-sm text-muted-foreground">adet ödev var</p>
              </CardContent>
            </Card>
          </div>

          {/* Last Lesson Summary */}
          {lastLesson && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Son Ders Özeti
                </CardTitle>
              </CardHeader>
              <CardContent>
                <LessonCard lesson={lastLesson} />
              </CardContent>
            </Card>
          )}

          {/* Tabs */}
          <Tabs defaultValue="homeworks">
            <TabsList className="mb-4">
              <TabsTrigger value="homeworks" className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4" />
                Ödevler
              </TabsTrigger>
              <TabsTrigger value="lessons" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Ders Geçmişi
              </TabsTrigger>
              <TabsTrigger value="messages" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Mesajlar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="homeworks">
              {pendingHomeworks.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">
                      Bekleyen ödev yok
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {pendingHomeworks.map((homework) => (
                    <HomeworkCard key={homework.id} homework={homework} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="lessons">
              {lessons.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">
                      Henüz ders kaydı yok
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {lessons.map((lesson) => (
                    <LessonCard key={lesson.id} lesson={lesson} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="messages">
              <MessagesPanel studentId={selectedStudent.id} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </DashboardLayout>
  );
}
