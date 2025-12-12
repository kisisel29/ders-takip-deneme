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
import type { Homework, Student, HomeworkStatus } from "@/types/database";

interface EditHomeworkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  homework: Homework | null;
  onSuccess: () => void;
}

export function EditHomeworkDialog({ open, onOpenChange, homework, onSuccess }: EditHomeworkDialogProps) {
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [formData, setFormData] = useState({
    student_id: "",
    title: "",
    description: "",
    due_at: "",
    status: "not_done" as HomeworkStatus,
    teacher_note: "",
    resource_url: "",
  });

  useEffect(() => {
    if (open) {
      fetchStudents();
      if (homework) {
        // Format dates for input fields
        const dueAt = homework.due_at
          ? new Date(homework.due_at).toISOString().slice(0, 16)
          : "";

        setFormData({
          student_id: homework.student_id,
          title: homework.title,
          description: homework.description || "",
          due_at: dueAt,
          status: homework.status || "not_done",
          teacher_note: homework.teacher_note || "",
          resource_url: homework.resource_url || "",
        });
      }
    }
  }, [open, homework]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!homework) return;

    if (!formData.title.trim()) {
      toast.error("Ödev başlığı zorunludur");
      return;
    }

    if (!formData.student_id) {
      toast.error("Lütfen bir öğrenci seçin");
      return;
    }

    setLoading(true);

    // Calculate is_completed and completed_at based on status
    const isCompleted = formData.status !== "not_done";
    const completedAt = isCompleted
      ? formData.status === "done_on_time" || formData.status === "done_late"
        ? new Date().toISOString()
        : homework.completed_at || new Date().toISOString()
      : null;

    const { error } = await supabase
      .from("homeworks")
      .update({
        student_id: formData.student_id,
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        due_at: formData.due_at || null,
        status: formData.status,
        is_completed: isCompleted,
        completed_at: completedAt,
        teacher_note: formData.teacher_note.trim() || null,
        resource_url: formData.resource_url.trim() || null,
      })
      .eq("id", homework.id);

    setLoading(false);

    if (error) {
      console.error("Error updating homework:", error);
      toast.error("Ödev güncellenirken bir hata oluştu");
      return;
    }

    toast.success("Ödev başarıyla güncellendi");
    onSuccess();
    onOpenChange(false);
  };

  if (!homework) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Ödevi Düzenle</DialogTitle>
          <DialogDescription>
            Ödev bilgilerini güncelleyin.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-student">Öğrenci *</Label>
            <Select value={formData.student_id} onValueChange={(value) => setFormData({ ...formData, student_id: value })}>
              <SelectTrigger id="edit-student">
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
            <Label htmlFor="edit-title">Başlık *</Label>
            <Input
              id="edit-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Örn: Sayfa 45-48 Problemleri"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Açıklama</Label>
            <Textarea
              id="edit-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ödevin detaylı açıklaması..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-due_at">Teslim Tarihi</Label>
            <Input
              id="edit-due_at"
              type="datetime-local"
              value={formData.due_at}
              onChange={(e) => setFormData({ ...formData, due_at: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-status">Durum *</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as HomeworkStatus })}>
              <SelectTrigger id="edit-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not_done">Yapılmadı</SelectItem>
                <SelectItem value="done_on_time">Zamanında Yapıldı</SelectItem>
                <SelectItem value="done_late">Geç Yapıldı</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-teacher_note">Öğretmen Notu</Label>
            <Textarea
              id="edit-teacher_note"
              value={formData.teacher_note}
              onChange={(e) => setFormData({ ...formData, teacher_note: e.target.value })}
              placeholder="Veliye veya öğrenciye özel not..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-resource_url">Kaynak Linki</Label>
            <Input
              id="edit-resource_url"
              type="url"
              value={formData.resource_url}
              onChange={(e) => setFormData({ ...formData, resource_url: e.target.value })}
              placeholder="https://..."
            />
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

