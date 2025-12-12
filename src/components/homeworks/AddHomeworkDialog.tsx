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
import type { Student } from "@/types/database";

interface AddHomeworkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId?: string;
  onSuccess: () => void;
}

export function AddHomeworkDialog({ open, onOpenChange, studentId, onSuccess }: AddHomeworkDialogProps) {
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(studentId || "");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    due_at: "",
    teacher_note: "",
    resource_url: "",
  });

  useEffect(() => {
    if (open && !studentId) {
      fetchStudents();
    }
  }, [open, studentId]);

  useEffect(() => {
    if (studentId) {
      setSelectedStudentId(studentId);
    }
  }, [studentId]);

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
    
    if (!formData.title.trim()) {
      toast.error("Ödev başlığı zorunludur");
      return;
    }

    if (!selectedStudentId) {
      toast.error("Lütfen bir öğrenci seçin");
      return;
    }

    setLoading(true);
    
    const { error } = await supabase.from("homeworks").insert({
      student_id: selectedStudentId,
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      due_at: formData.due_at || null,
      status: "not_done",
      teacher_note: formData.teacher_note.trim() || null,
      resource_url: formData.resource_url.trim() || null,
    });

    setLoading(false);

    if (error) {
      console.error("Error adding homework:", error);
      toast.error("Ödev eklenirken bir hata oluştu");
      return;
    }

    toast.success("Ödev başarıyla eklendi");
    setFormData({
      title: "",
      description: "",
      due_at: "",
      teacher_note: "",
      resource_url: "",
    });
    if (!studentId) {
      setSelectedStudentId("");
    }
    onSuccess();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Yeni Ödev Ekle</DialogTitle>
          <DialogDescription>
            Öğrenciye yeni bir ödev verin.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!studentId && (
            <div className="space-y-2">
              <Label htmlFor="student">Öğrenci *</Label>
              <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                <SelectTrigger>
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
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Başlık *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Örn: Sayfa 45-48 Problemleri"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Açıklama</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ödevin detaylı açıklaması..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="due_at">Teslim Tarihi</Label>
            <Input
              id="due_at"
              type="datetime-local"
              value={formData.due_at}
              onChange={(e) => setFormData({ ...formData, due_at: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacher_note">Öğretmen Notu</Label>
            <Textarea
              id="teacher_note"
              value={formData.teacher_note}
              onChange={(e) => setFormData({ ...formData, teacher_note: e.target.value })}
              placeholder="Veliye veya öğrenciye özel not..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resource_url">Kaynak Linki</Label>
            <Input
              id="resource_url"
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
