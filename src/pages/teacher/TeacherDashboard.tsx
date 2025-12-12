import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { QuickLessonForm } from "@/components/lessons/QuickLessonForm";
import { LessonCard } from "@/components/lessons/LessonCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Users, BookOpen, ClipboardList, Calendar, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { LessonWithStudent, Homework } from "@/types/database";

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

  useEffect(() => {
    fetchStats();
    fetchRecentLessons();
    fetchUpcomingLessons();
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
    const { data, error } = await supabase
      .from("lessons")
      .select(`
        *,
        students(first_name, last_name)
      `)
      .order("lesson_date", { ascending: false })
      .order("start_time", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Error fetching recent lessons:", error);
      return;
    }

    setRecentLessons(data || []);
  };

  const fetchUpcomingLessons = async () => {
    const today = new Date().toISOString();
    
    const { data, error } = await supabase
      .from("lessons")
      .select(`
        *,
        students(first_name, last_name)
      `)
      .not("next_lesson_at", "is", null)
      .gte("next_lesson_at", today)
      .order("next_lesson_at", { ascending: true })
      .limit(5);

    if (error) {
      console.error("Error fetching upcoming lessons:", error);
      return;
    }

    setUpcomingLessons(data || []);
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
    </DashboardLayout>
  );
}
