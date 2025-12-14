import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Calendar, Clock, Loader2 } from "lucide-react";
import type { Student, WeeklySchedule } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";

const DAYS_OF_WEEK = [
  { value: 0, label: "Pazar" },
  { value: 1, label: "Pazartesi" },
  { value: 2, label: "Salı" },
  { value: 3, label: "Çarşamba" },
  { value: 4, label: "Perşembe" },
  { value: 5, label: "Cuma" },
  { value: 6, label: "Cumartesi" },
];

export default function WeeklySchedulePage() {
  const { user, loading: authLoading } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [schedules, setSchedules] = useState<WeeklySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [tableError, setTableError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newSchedule, setNewSchedule] = useState({
    student_id: "",
    day_of_week: "1",
    start_time: "09:00",
    duration_minutes: "60",
  });

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("is_active", true)
        .order("first_name", { ascending: true });

      if (error) {
        console.error("Error fetching students:", error);
        toast.error("Öğrenciler yüklenirken hata oluştu");
        return;
      }
      setStudents(data || []);
    } catch (err) {
      console.error("Unexpected error:", err);
      toast.error("Beklenmeyen bir hata oluştu");
    }
  };

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("weekly_schedules")
        .select("*")
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true });

      if (error) {
        console.error("Error fetching schedules:", error);
        // Check if table doesn't exist
        if (error.code === 'PGRST205' || error.message?.includes('weekly_schedules')) {
          setTableError("weekly_schedules tablosu bulunamadı. Lütfen migration'ı çalıştırın: 20251211000000_add_weekly_schedule_and_lesson_completion.sql");
          toast.error(
            "weekly_schedules tablosu bulunamadı. Lütfen migration'ı çalıştırın.",
            { duration: 10000 }
          );
        } else {
          toast.error("Program yüklenirken hata oluştu");
          setTableError(null);
        }
        setSchedules([]);
      } else {
        setTableError(null);
        setSchedules(data || []);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      toast.error("Beklenmeyen bir hata oluştu");
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      console.log("WeeklySchedulePage: useEffect triggered", { authLoading, hasUser: !!user });
      
      // Auth yüklenene kadar bekle
      if (authLoading) {
        console.log("WeeklySchedulePage: Auth still loading, waiting...");
        return;
      }

      if (user) {
        console.log("WeeklySchedulePage: User found, fetching data...");
        fetchStudents();
        fetchSchedules();
      } else {
        console.log("WeeklySchedulePage: No user, setting loading to false");
        setLoading(false);
      }
    } catch (err) {
      console.error("WeeklySchedulePage: Error in useEffect", err);
      setError("Sayfa yüklenirken bir hata oluştu");
      setLoading(false);
    }
  }, [user, authLoading]);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("is_active", true)
        .order("first_name", { ascending: true });

      if (error) {
        console.error("Error fetching students:", error);
        toast.error("Öğrenciler yüklenirken hata oluştu");
        return;
      }
      setStudents(data || []);
    } catch (err) {
      console.error("Unexpected error:", err);
      toast.error("Beklenmeyen bir hata oluştu");
    }
  };

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("weekly_schedules")
        .select("*")
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true });

      if (error) {
        console.error("Error fetching schedules:", error);
        // Check if table doesn't exist
        if (error.code === 'PGRST205' || error.message?.includes('weekly_schedules')) {
          setTableError("weekly_schedules tablosu bulunamadı. Lütfen migration'ı çalıştırın: 20251211000000_add_weekly_schedule_and_lesson_completion.sql");
          toast.error(
            "weekly_schedules tablosu bulunamadı. Lütfen migration'ı çalıştırın.",
            { duration: 10000 }
          );
        } else {
          toast.error("Program yüklenirken hata oluştu");
          setTableError(null);
        }
        setSchedules([]);
      } else {
        setTableError(null);
        setSchedules(data || []);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      toast.error("Beklenmeyen bir hata oluştu");
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSchedule = async () => {
    if (!newSchedule.student_id) {
      toast.error("Lütfen bir öğrenci seçin");
      return;
    }

    const { error } = await supabase.from("weekly_schedules").insert({
      student_id: newSchedule.student_id,
      day_of_week: parseInt(newSchedule.day_of_week),
      start_time: newSchedule.start_time,
      duration_minutes: parseInt(newSchedule.duration_minutes),
      is_active: true,
    });

    if (error) {
      console.error("Error adding schedule:", error);
      toast.error("Program eklenirken hata oluştu");
      return;
    }

    toast.success("Program başarıyla eklendi");
    setNewSchedule({
      student_id: "",
      day_of_week: "1",
      start_time: "09:00",
      duration_minutes: "60",
    });
    fetchSchedules();
  };

  const handleDeleteSchedule = async (id: string) => {
    const { error } = await supabase.from("weekly_schedules").delete().eq("id", id);

    if (error) {
      console.error("Error deleting schedule:", error);
      toast.error("Program silinirken hata oluştu");
      return;
    }

    toast.success("Program başarıyla silindi");
    fetchSchedules();
  };

  const handleToggleActive = async (schedule: WeeklySchedule) => {
    const { error } = await supabase
      .from("weekly_schedules")
      .update({ is_active: !schedule.is_active })
      .eq("id", schedule.id);

    if (error) {
      console.error("Error updating schedule:", error);
      toast.error("Program güncellenirken hata oluştu");
      return;
    }

    toast.success(`Program ${!schedule.is_active ? "aktif" : "pasif"} edildi`);
    fetchSchedules();
  };

  const handleGenerateLessons = async () => {
    if (!selectedStudentId) {
      toast.error("Lütfen bir öğrenci seçin");
      return;
    }

    const studentSchedules = schedules.filter(
      (s) => s.student_id === selectedStudentId && s.is_active
    );

    if (studentSchedules.length === 0) {
      toast.error("Seçilen öğrenci için aktif program bulunamadı");
      return;
    }

    // Generate lessons for the next 4 weeks
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lessons: any[] = [];

    for (let week = 0; week < 4; week++) {
      for (const schedule of studentSchedules) {
        // Calculate the next occurrence of this day of week
        const currentDay = today.getDay(); // 0 = Sunday, 6 = Saturday
        let daysUntilNext = (schedule.day_of_week - currentDay + 7) % 7;
        
        // If it's the same day, check if time has passed
        if (daysUntilNext === 0) {
          const [hours, minutes] = schedule.start_time.split(":").map(Number);
          const scheduleTime = new Date(today);
          scheduleTime.setHours(hours, minutes, 0, 0);
          if (scheduleTime < new Date()) {
            daysUntilNext = 7; // Move to next week
          }
        }
        
        // If daysUntilNext is 0 and we're in a future week, add 7 days
        if (daysUntilNext === 0 && week > 0) {
          daysUntilNext = 7;
        }

        const lessonDate = new Date(today);
        lessonDate.setDate(today.getDate() + week * 7 + daysUntilNext);

        // Skip if date is in the past
        if (lessonDate < today) continue;

        const [hours, minutes] = schedule.start_time.split(":").map(Number);
        lessonDate.setHours(hours, minutes, 0, 0);

        const endTime = new Date(lessonDate);
        endTime.setMinutes(endTime.getMinutes() + schedule.duration_minutes);

        lessons.push({
          student_id: selectedStudentId,
          lesson_date: lessonDate.toISOString().split("T")[0],
          start_time: schedule.start_time,
          end_time: endTime.toTimeString().slice(0, 5),
          duration_minutes: schedule.duration_minutes,
          is_completed: false,
          scheduled_lesson_id: schedule.id,
          lesson_status: 'planned', // Yeni planlanan dersler 'planned' durumunda
        });
      }
    }

    // Check for existing lessons to avoid duplicates
    const existingLessons = await supabase
      .from("lessons")
      .select("lesson_date, start_time, student_id")
      .eq("student_id", selectedStudentId);

    const existingKeys = new Set(
      (existingLessons.data || []).map(
        (l) => `${l.lesson_date}_${l.start_time}_${l.student_id}`
      )
    );

    const newLessons = lessons.filter(
      (l) => !existingKeys.has(`${l.lesson_date}_${l.start_time}_${l.student_id}`)
    );

    if (newLessons.length === 0) {
      toast.info("Yeni ders bulunamadı (tüm dersler zaten planlanmış)");
      return;
    }

    const { error } = await supabase.from("lessons").insert(newLessons);

    if (error) {
      console.error("Error generating lessons:", error);
      toast.error("Dersler oluşturulurken hata oluştu");
      return;
    }

    toast.success(`${newLessons.length} ders başarıyla planlandı`);
  };

  const filteredSchedules = selectedStudentId
    ? schedules.filter((s) => s.student_id === selectedStudentId)
    : schedules;

  const groupedSchedules = DAYS_OF_WEEK.map((day) => ({
    day,
    schedules: filteredSchedules.filter((s) => s.day_of_week === day.value),
  }));

  // Hata durumunda göster
  if (error) {
    return (
      <DashboardLayout>
        <PageHeader
          title="Haftalık Ders Programı"
          description="Öğrencilerinizin haftalık ders programını oluşturun ve otomatik ders planlaması yapın"
        />
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-destructive font-semibold mb-2">Hata</p>
              <p className="text-muted-foreground">{error}</p>
              <Button 
                onClick={() => {
                  setError(null);
                  setLoading(true);
                  if (user) {
                    fetchStudents();
                    fetchSchedules();
                  }
                }} 
                className="mt-4"
              >
                Tekrar Dene
              </Button>
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="ml-3 text-muted-foreground">Yükleniyor...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout>
        <PageHeader
          title="Haftalık Ders Programı"
          description="Öğrencilerinizin haftalık ders programını oluşturun ve otomatik ders planlaması yapın"
        />
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground py-8">
              Lütfen giriş yapın.
            </p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="Haftalık Ders Programı"
        description="Öğrencilerinizin haftalık ders programını oluşturun ve otomatik ders planlaması yapın"
      />
      
      {/* Test: Sayfa render ediliyor mu kontrolü - HER ZAMAN GÖSTER */}
      <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg">
        <p className="text-green-800 dark:text-green-200 font-semibold">
          ✓ Sayfa yüklendi! Öğrenci sayısı: {students.length}, Program sayısı: {schedules.length}
        </p>
      </div>

      {/* Migration Error Alert */}
      {tableError && (
        <Card className="mb-6 border-destructive bg-destructive/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="font-semibold text-destructive mb-2">Migration Gerekli</h3>
                <p className="text-sm text-muted-foreground">{tableError}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Supabase Dashboard'dan SQL Editor'ü açın ve migration dosyasını çalıştırın:
                  <code className="block mt-1 p-2 bg-background rounded text-xs">
                    supabase/migrations/20251211000000_add_weekly_schedule_and_lesson_completion.sql
                  </code>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Student Filter and Generate Button */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1">
          <Label htmlFor="student-filter">Öğrenci Filtrele</Label>
          <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
            <SelectTrigger id="student-filter" className="w-full sm:w-[300px]">
              <SelectValue placeholder="Tüm öğrenciler" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tüm Öğrenciler</SelectItem>
              {students.map((student) => (
                <SelectItem key={student.id} value={student.id}>
                  {student.first_name} {student.last_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {selectedStudentId && (
          <Button onClick={handleGenerateLessons} className="w-full sm:w-auto">
            <Calendar className="w-4 h-4 mr-2" />
            Sonraki 4 Hafta İçin Dersleri Planla
          </Button>
        )}
      </div>

      {/* Add New Schedule */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Yeni Program Ekle</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="new-student">Öğrenci *</Label>
              <Select
                value={newSchedule.student_id}
                onValueChange={(value) => setNewSchedule({ ...newSchedule, student_id: value })}
              >
                <SelectTrigger id="new-student">
                  <SelectValue placeholder="Öğrenci seçin" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.first_name} {student.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-day">Gün *</Label>
              <Select
                value={newSchedule.day_of_week}
                onValueChange={(value) => setNewSchedule({ ...newSchedule, day_of_week: value })}
              >
                <SelectTrigger id="new-day">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS_OF_WEEK.map((day) => (
                    <SelectItem key={day.value} value={day.value.toString()}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-time">Başlangıç Saati *</Label>
              <Input
                id="new-time"
                type="time"
                value={newSchedule.start_time}
                onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-duration">Süre (dk) *</Label>
              <Input
                id="new-duration"
                type="number"
                min="30"
                step="15"
                value={newSchedule.duration_minutes}
                onChange={(e) => setNewSchedule({ ...newSchedule, duration_minutes: e.target.value })}
              />
            </div>
          </div>

          <Button onClick={handleAddSchedule} className="mt-4" disabled={!newSchedule.student_id}>
            <Plus className="w-4 h-4 mr-2" />
            Program Ekle
          </Button>
        </CardContent>
      </Card>

      {/* Weekly Schedule Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groupedSchedules.map(({ day, schedules: daySchedules }) => (
          <Card key={day.value}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                {day.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {daySchedules.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Program yok
                </p>
              ) : (
                <div className="space-y-3">
                  {daySchedules.map((schedule) => {
                    const student = students.find((s) => s.id === schedule.student_id);
                    return (
                      <div
                        key={schedule.id}
                        className={`p-3 rounded-lg border ${
                          schedule.is_active ? "bg-background" : "bg-muted/50 opacity-60"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold">
                              {student ? `${student.first_name} ${student.last_name}` : "Bilinmeyen"}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <Clock className="w-3 h-3" />
                              <span>
                                {schedule.start_time} ({schedule.duration_minutes} dk)
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleToggleActive(schedule)}
                              title={schedule.is_active ? "Pasif et" : "Aktif et"}
                            >
                              {schedule.is_active ? "✓" : "○"}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleDeleteSchedule(schedule.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}

