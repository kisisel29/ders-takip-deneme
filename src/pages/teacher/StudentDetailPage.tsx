import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { QuickLessonForm } from "@/components/lessons/QuickLessonForm";
import { LessonCard } from "@/components/lessons/LessonCard";
import { HomeworkCard } from "@/components/homeworks/HomeworkCard";
import { AddHomeworkDialog } from "@/components/homeworks/AddHomeworkDialog";
import { MessagesPanel } from "@/components/messages/MessagesPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, BookOpen, ClipboardList, MessageSquare, School, User, Plus, Loader2 } from "lucide-react";
import type { Student, Lesson, Homework } from "@/types/database";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [loading, setLoading] = useState(true);
  const [homeworkDialogOpen, setHomeworkDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  useEffect(() => {
    if (!id) {
      console.error("Student ID is missing");
      setLoading(false);
      return;
    }
    
    // Reset state when ID changes
    setStudent(null);
    setLessons([]);
    setHomeworks([]);
    setLoading(true);
    
    // Timeout fallback - if loading takes too long, show error
    const timeoutId = setTimeout(() => {
      if (loading && !student) {
        console.error("Timeout: Student fetch took too long");
        setLoading(false);
        toast.error("Öğrenci bilgileri yüklenirken zaman aşımı oluştu");
      }
    }, 10000); // 10 seconds
    
    fetchStudent();
    fetchLessons();
    fetchHomeworks();
    
    return () => {
      clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchStudent = async () => {
    if (!id) {
      console.error("Student ID is missing");
      setLoading(false);
      return;
    }

    console.log("Fetching student with ID:", id);
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("id", id)
        .single();

      console.log("Student fetch result:", { data, error });

      if (error) {
        console.error("Error fetching student:", error);
        setLoading(false);
        toast.error("Öğrenci bilgileri yüklenirken bir hata oluştu");
        return;
      }

      if (!data) {
        console.error("Student not found for ID:", id);
        setLoading(false);
        return;
      }

      console.log("Student loaded successfully:", data);
      setStudent(data);
      setLoading(false);
    } catch (err) {
      console.error("Exception fetching student:", err);
      setLoading(false);
      toast.error("Beklenmeyen bir hata oluştu");
    }
  };

  const fetchLessons = async () => {
    if (!id) return;
    
    try {
      const { data, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("student_id", id)
        .order("lesson_date", { ascending: false })
        .order("start_time", { ascending: false });

      if (error) {
        console.error("Error fetching lessons:", error);
        return;
      }

      setLessons(data || []);
    } catch (err) {
      console.error("Exception fetching lessons:", err);
    }
  };

  const fetchHomeworks = async () => {
    if (!id) return;
    
    try {
      const { data, error } = await supabase
        .from("homeworks")
        .select("*")
        .eq("student_id", id)
        .order("assigned_at", { ascending: false });

      if (error) {
        console.error("Error fetching homeworks:", error);
        return;
      }

      setHomeworks(data || []);
    } catch (err) {
      console.error("Exception fetching homeworks:", err);
    }
  };

  const handleDataUpdate = () => {
    fetchLessons();
    fetchHomeworks();
  };

  const handleStudentUpdated = () => {
    fetchStudent();
  };

  console.log("StudentDetailPage render:", { loading, student: !!student, id, studentData: student });

  // Always show something, even if loading
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-12 min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Öğrenci bilgileri yükleniyor...</p>
          <p className="text-xs text-muted-foreground mt-2">ID: {id}</p>
        </div>
      </DashboardLayout>
    );
  }

  // Show error state if student not found
  if (!student) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 min-h-[400px] flex flex-col items-center justify-center">
          <p className="text-lg font-semibold text-foreground mb-2">Öğrenci bulunamadı</p>
          <p className="text-sm text-muted-foreground mb-4">ID: {id}</p>
          <Button variant="outline" onClick={() => navigate("/teacher/students")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Öğrenci Listesine Dön
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const initials = `${student.first_name[0]}${student.last_name[0]}`.toUpperCase();
  const pendingHomeworks = homeworks.filter(h => !h.is_completed);
  const completedHomeworks = homeworks.filter(h => h.is_completed);

  return (
    <DashboardLayout>
      {/* Debug info - remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mb-2 p-2 bg-muted/50 rounded text-xs">
          Debug: Student loaded - {student.first_name} {student.last_name}
        </div>
      )}
      
      {/* Back + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <Button
          variant="ghost"
          onClick={() => navigate("/teacher/students")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Geri
        </Button>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditDialogOpen(true)}>
            Öğrenci Bilgilerini Düzenle
          </Button>
          <Button onClick={() => setHomeworkDialogOpen(true)}>
            Yeni Ödev Ekle
          </Button>
        </div>
      </div>

      {/* Student Info Card */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Avatar className="w-16 h-16 border-2 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-primary font-display font-bold text-xl">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl font-display font-bold">
                  {student.first_name} {student.last_name}
                </h1>
                <Badge variant={student.is_active ? "default" : "secondary"}>
                  {student.is_active ? "Aktif" : "Pasif"}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                {student.grade_level && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    {student.grade_level}
                  </span>
                )}
                {student.school_name && (
                  <span className="flex items-center gap-1">
                    <School className="w-4 h-4" />
                    {student.school_name}
                  </span>
                )}
              </div>

              {student.notes && (
                <p className="mt-3 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  {student.notes}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Lesson Form */}
        <div className="lg:col-span-1">
          <QuickLessonForm
            preselectedStudentId={student.id}
            onSuccess={handleDataUpdate}
          />
        </div>

        {/* Tabs Section */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="lessons">
            <TabsList className="mb-4">
              <TabsTrigger value="lessons" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Dersler ({lessons.length})
              </TabsTrigger>
              <TabsTrigger value="homeworks" className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4" />
                Ödevler ({homeworks.length})
              </TabsTrigger>
              <TabsTrigger value="messages" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Mesajlar
              </TabsTrigger>
            </TabsList>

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
                    <LessonCard 
                      key={lesson.id} 
                      lesson={lesson} 
                      isTeacher={true}
                      onUpdate={handleDataUpdate}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="homeworks">
              <div className="flex justify-end mb-4">
                <Button onClick={() => setHomeworkDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Ödev Ekle
                </Button>
              </div>

              {homeworks.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">
                      Henüz ödev verilmemiş
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingHomeworks.length > 0 && (
                    <div>
                      <h3 className="font-display font-semibold text-foreground mb-3">
                        Bekleyen Ödevler ({pendingHomeworks.length})
                      </h3>
                      <div className="space-y-3">
                        {pendingHomeworks.map((homework) => (
                          <HomeworkCard
                            key={homework.id}
                            homework={homework}
                            onUpdate={fetchHomeworks}
                            isTeacher
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {completedHomeworks.length > 0 && (
                    <div>
                      <h3 className="font-display font-semibold text-muted-foreground mb-3">
                        Tamamlanan Ödevler ({completedHomeworks.length})
                      </h3>
                      <div className="space-y-3">
                        {completedHomeworks.map((homework) => (
                          <HomeworkCard
                            key={homework.id}
                            homework={homework}
                            onUpdate={fetchHomeworks}
                            isTeacher
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="messages">
              <MessagesPanel studentId={student.id} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <AddHomeworkDialog
        open={homeworkDialogOpen}
        onOpenChange={setHomeworkDialogOpen}
        studentId={student.id}
        onSuccess={fetchHomeworks}
      />
      <EditStudentDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        student={student}
        onSuccess={handleStudentUpdated}
      />
    </DashboardLayout>
  );
}
