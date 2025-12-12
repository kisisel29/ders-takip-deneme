import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, BookOpen, Save, Sparkles } from "lucide-react";
import type { Student } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";

interface QuickLessonFormProps {
  onSuccess?: () => void;
  preselectedStudentId?: string;
}

export function QuickLessonForm({ onSuccess, preselectedStudentId }: QuickLessonFormProps) {
  const { role } = useAuth();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [formData, setFormData] = useState({
    student_id: preselectedStudentId || "",
    lesson_date: new Date().toISOString().split("T")[0],
    start_time: new Date().toTimeString().slice(0, 5),
    duration_minutes: "60",
    topics_covered: "",
    performance_note: "",
    homework_summary: "",
    next_lesson_at: "",
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (preselectedStudentId) {
      setFormData(prev => ({ ...prev, student_id: preselectedStudentId }));
    }
  }, [preselectedStudentId]);

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("is_active", true)
      .order("first_name");
    
    if (error) {
      console.error("Error fetching students:", error);
      return;
    }
    setStudents(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.student_id) {
      toast.error("Lütfen bir öğrenci seçin");
      return;
    }

    // RLS: only teachers can insert lessons
    if (role !== "teacher") {
      toast.error("Ders eklemek için öğretmen rolüyle giriş yapmalısınız.");
      return;
    }

    setLoading(true);

    // Calculate end time
    const startDate = new Date(`${formData.lesson_date}T${formData.start_time}`);
    const endDate = new Date(startDate.getTime() + parseInt(formData.duration_minutes) * 60000);
    const endTime = endDate.toTimeString().slice(0, 5);

    const { error: lessonError } = await supabase.from("lessons").insert({
      student_id: formData.student_id,
      lesson_date: formData.lesson_date,
      start_time: formData.start_time,
      end_time: endTime,
      duration_minutes: parseInt(formData.duration_minutes),
      topics_covered: formData.topics_covered.trim() || null,
      performance_note: formData.performance_note.trim() || null,
      homework_summary: formData.homework_summary.trim() || null,
      next_lesson_at: formData.next_lesson_at || null,
    });

    if (lessonError) {
      console.error("Error adding lesson:", lessonError);
      const message = lessonError.message?.includes("policy")
        ? "Yetki hatası: Öğretmen rolüyle giriş yaptığınızdan emin olun."
        : `Ders kaydı eklenirken hata: ${lessonError.message}`;
      toast.error(message);
      setLoading(false);
      return;
    }

    // If homework_summary is provided, create a homework entry
    const homeworkSummary = formData.homework_summary.trim();
    if (homeworkSummary) {
      // Format due_at from next_lesson_at if available
      let dueAt: string | null = null;
      if (formData.next_lesson_at) {
        // Convert datetime-local format to ISO string
        dueAt = new Date(formData.next_lesson_at).toISOString();
      }

      // Create homework title from lesson date
      const lessonDateFormatted = new Date(formData.lesson_date).toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const homeworkTitle = `Ders Ödevi - ${lessonDateFormatted}`;

      const { error: homeworkError } = await supabase.from("homeworks").insert({
        student_id: formData.student_id,
        title: homeworkTitle,
        description: homeworkSummary,
        due_at: dueAt,
        is_completed: false,
      });

      if (homeworkError) {
        console.error("Error adding homework:", homeworkError);
        toast.error(`Ders kaydı eklendi ancak ödev eklenirken hata oluştu: ${homeworkError.message}`);
      } else {
        toast.success("Ders kaydı ve ödev başarıyla eklendi");
      }
    } else {
      toast.success("Ders kaydı başarıyla eklendi");
    }

    setLoading(false);
    
    // Reset form except student selection if preselected
    setFormData({
      student_id: preselectedStudentId || "",
      lesson_date: new Date().toISOString().split("T")[0],
      start_time: new Date().toTimeString().slice(0, 5),
      duration_minutes: "60",
      topics_covered: "",
      performance_note: "",
      homework_summary: "",
      next_lesson_at: "",
    });

    onSuccess?.();
  };

  return (
    <Card className="border-primary/20 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="font-display flex items-center gap-2">
              Hızlı Ders Kaydı
              <Sparkles className="w-4 h-4 text-accent" />
            </CardTitle>
            <CardDescription>Dersten sonra hızlıca not girin</CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student selection */}
          <div className="space-y-2">
            <Label htmlFor="student">Öğrenci *</Label>
            <Select
              value={formData.student_id}
              onValueChange={(value) => setFormData({ ...formData, student_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Öğrenci seçin..." />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.first_name} {student.last_name}
                    {student.grade_level && ` (${student.grade_level})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date and time */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="lesson_date">Tarih</Label>
              <Input
                id="lesson_date"
                type="date"
                value={formData.lesson_date}
                onChange={(e) => setFormData({ ...formData, lesson_date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start_time">Saat</Label>
              <Input
                id="start_time"
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Süre (dk)</Label>
              <Select
                value={formData.duration_minutes}
                onValueChange={(value) => setFormData({ ...formData, duration_minutes: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 dk</SelectItem>
                  <SelectItem value="45">45 dk</SelectItem>
                  <SelectItem value="60">60 dk</SelectItem>
                  <SelectItem value="90">90 dk</SelectItem>
                  <SelectItem value="120">120 dk</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Topics covered */}
          <div className="space-y-2">
            <Label htmlFor="topics">İşlenen Konular</Label>
            <Textarea
              id="topics"
              value={formData.topics_covered}
              onChange={(e) => setFormData({ ...formData, topics_covered: e.target.value })}
              placeholder="Örn: Denklem çözümü, 1. dereceden denklemler, problem çözümü..."
              rows={2}
            />
          </div>

          {/* Performance note */}
          <div className="space-y-2">
            <Label htmlFor="performance">Ders Nasıl Geçti?</Label>
            <Textarea
              id="performance"
              value={formData.performance_note}
              onChange={(e) => setFormData({ ...formData, performance_note: e.target.value })}
              placeholder="Örn: Öğrenci konuyu iyi kavradı, pratik yapması gerekiyor..."
              rows={2}
            />
          </div>

          {/* Homework */}
          <div className="space-y-2">
            <Label htmlFor="homework">Verilen Ödev</Label>
            <Textarea
              id="homework"
              value={formData.homework_summary}
              onChange={(e) => setFormData({ ...formData, homework_summary: e.target.value })}
              placeholder="Örn: Sayfa 45-48 arası sorular, 10 adet problem çözümü..."
              rows={2}
            />
          </div>

          {/* Next lesson */}
          <div className="space-y-2">
            <Label htmlFor="next_lesson">Bir Sonraki Ders</Label>
            <Input
              id="next_lesson"
              type="datetime-local"
              value={formData.next_lesson_at}
              onChange={(e) => setFormData({ ...formData, next_lesson_at: e.target.value })}
            />
          </div>

          {/* Submit */}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Ders Kaydını Kaydet
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
