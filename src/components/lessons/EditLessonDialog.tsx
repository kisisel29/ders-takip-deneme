import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { Lesson, Student } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";

interface EditLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: Lesson | null;
  onSuccess: () => void;
}

export function EditLessonDialog({ open, onOpenChange, lesson, onSuccess }: EditLessonDialogProps) {
  const { role } = useAuth();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [formData, setFormData] = useState({
    student_id: "",
    lesson_date: "",
    start_time: "",
    duration_minutes: "60",
    topics_covered: "",
    performance_note: "",
    homework_summary: "",
    is_completed: true,
  });

  useEffect(() => {
    if (open) {
      fetchStudents();
      if (lesson) {
        // Format dates for input fields
        const lessonDate = lesson.lesson_date.split("T")[0];
        const startTime = lesson.start_time ? lesson.start_time.slice(0, 5) : "";

        setFormData({
          student_id: lesson.student_id,
          lesson_date: lessonDate,
          start_time: startTime,
          duration_minutes: lesson.duration_minutes?.toString() || "60",
          topics_covered: lesson.topics_covered || "",
          performance_note: lesson.performance_note || "",
          homework_summary: lesson.homework_summary || "",
          is_completed: lesson.is_completed ?? true,
        });
      }
    }
  }, [open, lesson]);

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

    if (!lesson) return;

    if (!formData.student_id) {
      toast.error("Lütfen bir öğrenci seçin");
      return;
    }

    if (role !== "teacher") {
      toast.error("Ders düzenlemek için öğretmen rolüyle giriş yapmalısınız.");
      return;
    }

    setLoading(true);

    // Calculate end time
    const startDate = new Date(`${formData.lesson_date}T${formData.start_time}`);
    const endDate = new Date(startDate.getTime() + parseInt(formData.duration_minutes) * 60000);
    const endTime = endDate.toTimeString().slice(0, 5);

    const { error } = await supabase
      .from("lessons")
      .update({
        student_id: formData.student_id,
        lesson_date: formData.lesson_date,
        start_time: formData.start_time,
        end_time: endTime,
        duration_minutes: parseInt(formData.duration_minutes),
        topics_covered: formData.topics_covered.trim() || null,
        performance_note: formData.performance_note.trim() || null,
        homework_summary: formData.homework_summary.trim() || null,
        is_completed: formData.is_completed,
      })
      .eq("id", lesson.id);

    setLoading(false);

    if (error) {
      console.error("Error updating lesson:", error);
      const message = error.message?.includes("policy")
        ? "Yetki hatası: Öğretmen rolüyle giriş yaptığınızdan emin olun."
        : `Ders kaydı güncellenirken hata: ${error.message}`;
      toast.error(message);
      return;
    }

    toast.success("Ders kaydı başarıyla güncellendi");
    onSuccess();
    onOpenChange(false);
  };

  if (!lesson) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ders Kaydını Düzenle</DialogTitle>
          <DialogDescription>Ders bilgilerini güncelleyin</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student selection */}
          <div className="space-y-2">
            <Label htmlFor="edit-student">Öğrenci *</Label>
            <Select
              value={formData.student_id}
              onValueChange={(value) => setFormData({ ...formData, student_id: value })}
            >
              <SelectTrigger id="edit-student">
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
              <Label htmlFor="edit-lesson_date">Tarih</Label>
              <Input
                id="edit-lesson_date"
                type="date"
                value={formData.lesson_date}
                onChange={(e) => setFormData({ ...formData, lesson_date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-start_time">Saat</Label>
              <Input
                id="edit-start_time"
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-duration">Süre (dk)</Label>
              <Select
                value={formData.duration_minutes}
                onValueChange={(value) => setFormData({ ...formData, duration_minutes: value })}
              >
                <SelectTrigger id="edit-duration">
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
            <Label htmlFor="edit-topics">İşlenen Konular</Label>
            <Textarea
              id="edit-topics"
              value={formData.topics_covered}
              onChange={(e) => setFormData({ ...formData, topics_covered: e.target.value })}
              placeholder="Örn: Denklem çözümü, 1. dereceden denklemler, problem çözümü..."
              rows={2}
            />
          </div>

          {/* Performance note */}
          <div className="space-y-2">
            <Label htmlFor="edit-performance">Ders Nasıl Geçti?</Label>
            <Textarea
              id="edit-performance"
              value={formData.performance_note}
              onChange={(e) => setFormData({ ...formData, performance_note: e.target.value })}
              placeholder="Örn: Öğrenci konuyu iyi kavradı, pratik yapması gerekiyor..."
              rows={2}
            />
          </div>

          {/* Homework */}
          <div className="space-y-2">
            <Label htmlFor="edit-homework">Verilen Ödev</Label>
            <Textarea
              id="edit-homework"
              value={formData.homework_summary}
              onChange={(e) => setFormData({ ...formData, homework_summary: e.target.value })}
              placeholder="Örn: Sayfa 45-48 arası sorular, 10 adet problem çözümü..."
              rows={2}
            />
          </div>

          {/* Is completed */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="edit-is_completed"
                checked={formData.is_completed}
                onChange={(e) => setFormData({ ...formData, is_completed: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300"
              />
              <Label htmlFor="edit-is_completed" className="cursor-pointer">
                Ders yapıldı olarak işaretle
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Kaydet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

