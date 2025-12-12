import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Calendar, Clock, TrendingUp } from "lucide-react";
import type { Student, Lesson } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";
import { format, startOfMonth, endOfMonth, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

export default function TeacherReportsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState<"monthly" | "student">("monthly");
  const [selectedMonth, setSelectedMonth] = useState(
    format(new Date(), "yyyy-MM")
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [startDate, setStartDate] = useState(
    format(startOfMonth(new Date()), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState(
    format(endOfMonth(new Date()), "yyyy-MM-dd")
  );
  const [reportData, setReportData] = useState<{
    totalLessons: number;
    totalHours: number;
    completedLessons: number;
    completedHours: number;
    lessons: Lesson[];
  } | null>(null);

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  useEffect(() => {
    if (reportType === "monthly") {
      generateMonthlyReport();
    }
  }, [selectedMonth, reportType]);

  useEffect(() => {
    if (reportType === "student" && selectedStudentId && startDate && endDate) {
      generateStudentReport();
    }
  }, [selectedStudentId, startDate, endDate, reportType]);

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("is_active", true)
      .order("first_name", { ascending: true });

    if (error) {
      console.error("Error fetching students:", error);
      return;
    }
    setStudents(data || []);
  };

  const generateMonthlyReport = async () => {
    setLoading(true);
    const monthStart = startOfMonth(parseISO(`${selectedMonth}-01`));
    const monthEnd = endOfMonth(monthStart);

    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .gte("lesson_date", format(monthStart, "yyyy-MM-dd"))
      .lte("lesson_date", format(monthEnd, "yyyy-MM-dd"))
      .order("lesson_date", { ascending: true });

    setLoading(false);

    if (error) {
      console.error("Error fetching lessons:", error);
      return;
    }

    const lessons = data || [];
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => l.is_completed).length;
    const totalHours = lessons.reduce(
      (sum, l) => sum + (l.duration_minutes || 0),
      0
    ) / 60;
    const completedHours = lessons
      .filter((l) => l.is_completed)
      .reduce((sum, l) => sum + (l.duration_minutes || 0), 0) / 60;

    setReportData({
      totalLessons,
      totalHours,
      completedLessons,
      completedHours,
      lessons,
    });
  };

  const generateStudentReport = async () => {
    if (!selectedStudentId) return;

    setLoading(true);

    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("student_id", selectedStudentId)
      .gte("lesson_date", startDate)
      .lte("lesson_date", endDate)
      .order("lesson_date", { ascending: true });

    setLoading(false);

    if (error) {
      console.error("Error fetching lessons:", error);
      return;
    }

    const lessons = data || [];
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => l.is_completed).length;
    const totalHours = lessons.reduce(
      (sum, l) => sum + (l.duration_minutes || 0),
      0
    ) / 60;
    const completedHours = lessons
      .filter((l) => l.is_completed)
      .reduce((sum, l) => sum + (l.duration_minutes || 0), 0) / 60;

    setReportData({
      totalLessons,
      totalHours,
      completedLessons,
      completedHours,
      lessons,
    });
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <DashboardLayout>
      <PageHeader
        title="Ders Raporları"
        description="Aylık toplam ders sayısı ve öğrenci bazlı ders raporlarını görüntüleyin"
      />

      {/* Report Type Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Rapor Türü</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button
              variant={reportType === "monthly" ? "default" : "outline"}
              onClick={() => setReportType("monthly")}
            >
              Aylık Rapor
            </Button>
            <Button
              variant={reportType === "student" ? "default" : "outline"}
              onClick={() => setReportType("student")}
            >
              Öğrenci Bazlı Rapor
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          {reportType === "monthly" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="month">Ay Seçin</Label>
                <Input
                  id="month"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="student">Öğrenci *</Label>
                <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                  <SelectTrigger id="student">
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
                <Label htmlFor="start-date">Başlangıç Tarihi</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date">Bitiş Tarihi</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Report Results */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : reportData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Toplam Ders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span className="text-2xl font-bold">{reportData.totalLessons}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Toplam Saat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                <span className="text-2xl font-bold">
                  {reportData.totalHours.toFixed(1)} saat
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Yapılan Ders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-success" />
                <span className="text-2xl font-bold">{reportData.completedLessons}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Yapılan Saat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-success" />
                <span className="text-2xl font-bold">
                  {reportData.completedHours.toFixed(1)} saat
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Lesson List */}
      {reportData && reportData.lessons.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {reportType === "monthly"
                ? `${format(parseISO(`${selectedMonth}-01`), "MMMM yyyy", { locale: tr })} Dersleri`
                : selectedStudent
                ? `${selectedStudent.first_name} ${selectedStudent.last_name} - Ders Listesi`
                : "Ders Listesi"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {reportData.lessons.map((lesson) => {
                const lessonDate = parseISO(lesson.lesson_date);
                return (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-background"
                  >
                    <div className="flex-1">
                      <p className="font-semibold">
                        {format(lessonDate, "d MMMM yyyy, EEEE", { locale: tr })}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        {lesson.start_time && (
                          <span>
                            <Clock className="w-3 h-3 inline mr-1" />
                            {lesson.start_time} ({lesson.duration_minutes} dk)
                          </span>
                        )}
                        <span
                          className={
                            lesson.is_completed
                              ? "text-success font-semibold"
                              : "text-muted-foreground"
                          }
                        >
                          {lesson.is_completed ? "✓ Yapıldı" : "○ Yapılmadı"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {reportData && reportData.lessons.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              Seçilen kriterlere uygun ders bulunamadı
            </p>
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
}

