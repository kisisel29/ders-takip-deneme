import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { QuickLessonForm } from "@/components/lessons/QuickLessonForm";
import { LessonCard } from "@/components/lessons/LessonCard";
import { LessonStatusDialog } from "@/components/lessons/LessonStatusDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Users, BookOpen, ClipboardList, Calendar, Clock, AlertCircle, Edit } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { LessonWithStudent, Homework, Lesson } from "@/types/database";

export default function TeacherDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    totalLessons: 0,
    pendingHomeworks: 0,
  });
  const [recentLessons, setRecentLessons] = useState<LessonWithStudent[]>([]);
  const [upcomingLessons, setUpcomingLessons] = useState<LessonWithStudent[]>([]);
  const [pendingLessons, setPendingLessons] = useState<LessonWithStudent[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  useEffect(() => {
    checkAndUpdatePendingLessons();
    fetchStats();
    fetchRecentLessons();
    fetchUpcomingLessons();
    fetchPendingLessons();
    
    // Her 5 dakikada bir kontrol et
    const interval = setInterval(() => {
      checkAndUpdatePendingLessons();
      fetchPendingLessons();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    // Fetch student counts
    const { data: students } = await supabase
      .from("students")
      .select("id, is_active");
    
    // Fetch lesson count
    const { count: lessonCount } = await supabase
      .from("lessons")
      .select("*", { count: "exact", head: true });

    // Fetch pending homeworks
    const { count: homeworkCount } = await supabase
      .from("homeworks")
      .select("*", { count: "exact", head: true })
      .eq("is_completed", false);

    setStats({
      totalStudents: students?.length || 0,
      activeStudents: students?.filter(s => s.is_active).length || 0,
      totalLessons: lessonCount || 0,
      pendingHomeworks: homeworkCount || 0,
    });
  };

  const fetchRecentLessons = async () => {
    // Select only columns that definitely exist (exclude lesson_status and lesson_notes for now)
    const { data, error } = await supabase
      .from("lessons")
      .select(`
        id,
        student_id,
        lesson_date,
        start_time,
        end_time,
        duration_minutes,
        topics_covered,
        performance_note,
        homework_summary,
        next_lesson_at,
        is_completed,
        scheduled_lesson_id,
        created_at,
        students(first_name, last_name)
      `)
      .order("lesson_date", { ascending: false })
      .order("start_time", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Error fetching recent lessons:", error);
      setRecentLessons([]);
      return;
    }

    setRecentLessons(data || []);
  };

  const fetchUpcomingLessons = async () => {
    const today = new Date().toISOString();
    
    // Select only columns that definitely exist (exclude lesson_status and lesson_notes for now)
    const { data, error } = await supabase
      .from("lessons")
      .select(`
        id,
        student_id,
        lesson_date,
        start_time,
        end_time,
        duration_minutes,
        topics_covered,
        performance_note,
        homework_summary,
        next_lesson_at,
        is_completed,
        scheduled_lesson_id,
        created_at,
        students(first_name, last_name)
      `)
      .not("next_lesson_at", "is", null)
      .gte("next_lesson_at", today)
      .order("next_lesson_at", { ascending: true })
      .limit(5);

    if (error) {
      console.error("Error fetching upcoming lessons:", error);
      setUpcomingLessons([]);
      return;
    }

    setUpcomingLessons(data || []);
  };

  // Otomatik kontrol: Bitiş saatinden sonra planned dersleri pending yap
  const checkAndUpdatePendingLessons = async () => {
    // Önce lesson_status sütununun var olup olmadığını kontrol et
    const { data: testData, error: testError } = await supabase
      .from("lessons")
      .select("lesson_status")
      .limit(1);

    // Eğer sütun yoksa, bu fonksiyonu sessizce atla
    if (testError && (testError.code === '42703' || testError.message?.includes('lesson_status') || testError.message?.includes('Lesson_status'))) {
      return; // Sessizce çık, hata gösterme
    }

    const now = new Date();
    
    // Bitiş saatini geçmiş ve hala 'planned' durumunda olan dersleri bul
    const { data: plannedLessons, error: fetchError } = await supabase
      .from("lessons")
      .select("id, lesson_date, end_time, lesson_status")
      .eq("lesson_status", "planned")
      .not("end_time", "is", null)
      .not("lesson_date", "is", null);

    if (fetchError) {
      return; // Sessizce çık
    }

    if (!plannedLessons) return;

    const lessonsToUpdate = plannedLessons.filter((lesson) => {
      if (!lesson.lesson_date || !lesson.end_time) return false;
      
      const endDateTime = new Date(`${lesson.lesson_date}T${lesson.end_time}`);
      return endDateTime < now;
    });

    if (lessonsToUpdate.length > 0) {
      const { error: updateError } = await supabase
        .from("lessons")
        .update({ lesson_status: "pending" })
        .in(
          "id",
          lessonsToUpdate.map((l) => l.id)
        );

      if (updateError) {
        console.error("Error updating pending lessons:", updateError);
      }
    }
  };

  const fetchPendingLessons = async () => {
    // Önce lesson_status sütununun var olup olmadığını kontrol et
    const { data: testData, error: testError } = await supabase
      .from("lessons")
      .select("lesson_status")
      .limit(1);

    // Eğer sütun yoksa, boş liste döndür ve sessizce çık
    if (testError && (testError.code === '42703' || testError.message?.includes('lesson_status') || testError.message?.includes('Lesson_status'))) {
      setPendingLessons([]);
      return; // Sessizce çık, hata gösterme
    }

    const { data, error } = await supabase
      .from("lessons")
      .select(`
        id,
        student_id,
        lesson_date,
        start_time,
        end_time,
        duration_minutes,
        topics_covered,
        performance_note,
        homework_summary,
        next_lesson_at,
        is_completed,
        scheduled_lesson_id,
        lesson_status,
        lesson_notes,
        created_at,
        students(first_name, last_name)
      `)
      .eq("lesson_status", "pending")
      .order("lesson_date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(10);

    if (error) {
      setPendingLessons([]);
      return; // Sessizce çık
    }

    setPendingLessons(data || []);
  };

  const handlePendingLessonClick = (lesson: LessonWithStudent) => {
    setSelectedLesson(lesson);
    setStatusDialogOpen(true);
  };

  const handleStatusDialogSuccess = () => {
    fetchPendingLessons();
    fetchRecentLessons();
    fetchStats();
  };

  const handleLessonAdded = () => {
    fetchStats();
    fetchRecentLessons();
    fetchUpcomingLessons();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Günaydın";
    if (hour < 18) return "İyi günler";
    return "İyi akşamlar";
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={`${getGreeting()}, ${profile?.full_name?.split(" ")[0] || "Öğretmen"}!`}
        description="Özel derslerinizi kolayca takip edin"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Toplam Öğrenci"
          value={stats.totalStudents}
          icon={Users}
          description={`${stats.activeStudents} aktif`}
        />
        <StatCard
          title="Toplam Ders"
          value={stats.totalLessons}
          icon={BookOpen}
        />
        <StatCard
          title="Bekleyen Ödev"
          value={stats.pendingHomeworks}
          icon={ClipboardList}
        />
        <StatCard
          title="Bu Hafta"
          value={recentLessons.length}
          icon={Calendar}
          description="yapılan ders"
        />
      </div>

      {/* Bekleyen Dersler Uyarıları */}
      {pendingLessons.length > 0 && (
        <Card className="mb-6 border-amber-500 bg-amber-50 dark:bg-amber-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="font-display flex items-center gap-2 text-amber-900 dark:text-amber-100">
              <AlertCircle className="w-5 h-5" />
              Bekleyen Dersler ({pendingLessons.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingLessons.map((lesson) => {
                const studentName = lesson.students
                  ? `${lesson.students.first_name} ${lesson.students.last_name}`
                  : "Bilinmeyen Öğrenci";
                const lessonTime = lesson.start_time
                  ? lesson.start_time.slice(0, 5)
                  : "";

                return (
                  <Alert
                    key={lesson.id}
                    className="cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-950/40 transition-colors"
                    onClick={() => handlePendingLessonClick(lesson)}
                  >
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="flex items-center justify-between">
                      <span>
                        Bugün <strong>{studentName}</strong> ile <strong>{lessonTime}</strong> dersinin bilgilerini girdin mi?
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePendingLessonClick(lesson);
                        }}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Düzenle
                      </Button>
                    </AlertDescription>
                  </Alert>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Quick Lesson Form */}
        <div>
          <QuickLessonForm onSuccess={handleLessonAdded} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Upcoming Lessons */}
          {upcomingLessons.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="font-display flex items-center gap-2">
                  <Clock className="w-5 h-5 text-accent" />
                  Yaklaşan Dersler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {upcomingLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {lesson.students?.first_name} {lesson.students?.last_name}
                        </p>
                        {lesson.next_lesson_at && (
                          <p className="text-sm text-muted-foreground">
                            {format(parseISO(lesson.next_lesson_at), "d MMMM, EEEE HH:mm", { locale: tr })}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Lessons */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="font-display flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Son Dersler
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentLessons.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Henüz ders kaydı yok
                </p>
              ) : (
                <div className="space-y-3">
                  {recentLessons.map((lesson) => (
                    <LessonCard 
                      key={lesson.id} 
                      lesson={lesson} 
                      showStudent 
                      isTeacher={true}
                      onUpdate={() => {
                        fetchRecentLessons();
                        fetchStats();
                      }}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Ders Durumu Dialog */}
      {selectedLesson && (
        <LessonStatusDialog
          open={statusDialogOpen}
          onOpenChange={setStatusDialogOpen}
          lesson={selectedLesson}
          studentName={
            selectedLesson.students
              ? `${selectedLesson.students.first_name} ${selectedLesson.students.last_name}`
              : undefined
          }
          onSuccess={handleStatusDialogSuccess}
        />
      )}
    </DashboardLayout>
  );
}
