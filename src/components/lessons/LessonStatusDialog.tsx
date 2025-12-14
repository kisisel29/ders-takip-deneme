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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, AlertCircle } from "lucide-react";
import type { Lesson, LessonStatus } from "@/types/database";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface LessonStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: Lesson | null;
  studentName?: string;
  onSuccess: () => void;
}

export function LessonStatusDialog({
  open,
  onOpenChange,
  lesson,
  studentName,
  onSuccess,
}: LessonStatusDialogProps) {
  const [loading, setLoading] = useState(false);
  const [lessonNotes, setLessonNotes] = useState("");
  const [status, setStatus] = useState<LessonStatus>("completed");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lesson) {
      setLessonNotes(lesson.lesson_notes || "");
      setStatus(lesson.lesson_status || "pending");
    }
  }, [lesson]);

  const handleSubmit = async () => {
    if (!lesson) return;

    // Zorunlu kontrol: Eğer "Yapıldı" seçilirse, ders notları girilmiş olmalı
    if (status === "completed" && !lessonNotes.trim()) {
      setError("Ders notları zorunludur. 'Yapıldı' olarak işaretlemek için ders notlarını girmelisiniz.");
      return;
    }

    setError(null);
    setLoading(true);

    const updateData: any = {
      lesson_status: status,
      lesson_notes: lessonNotes.trim() || null,
    };

    // Status'a göre is_completed'ı güncelle
    if (status === "completed") {
      updateData.is_completed = true;
    } else if (status === "not_completed") {
      updateData.is_completed = false;
    }

    const { error: updateError } = await supabase
      .from("lessons")
      .update(updateData)
      .eq("id", lesson.id);

    setLoading(false);

    if (updateError) {
      // If lesson_status or lesson_notes columns don't exist, try updating only is_completed
      if (updateError.code === '42703' || updateError.message?.includes('lesson_status') || updateError.message?.includes('Lesson_status') || updateError.message?.includes('Lesson_notes') || updateError.message?.includes('lesson_notes')) {
        const fallbackData: any = {};
        if (status === "completed") {
          fallbackData.is_completed = true;
        } else if (status === "not_completed") {
          fallbackData.is_completed = false;
        }
        
        const { error: fallbackError } = await supabase
          .from("lessons")
          .update(fallbackData)
          .eq("id", lesson.id);

        if (fallbackError) {
          console.error("Error updating lesson:", fallbackError);
          toast.error(`Ders güncellenirken hata: ${fallbackError.message}`);
          return;
        }
        
        toast.warning("Ders durumu güncellendi (sadece tamamlanma durumu). Lütfen migration'ı çalıştırın.");
        onSuccess();
        onOpenChange(false);
        return;
      }
      
      console.error("Error updating lesson:", updateError);
      toast.error(`Ders güncellenirken hata: ${updateError.message}`);
      return;
    }

    toast.success("Ders durumu başarıyla güncellendi");
    onSuccess();
    onOpenChange(false);
    
    // Reset form
    setLessonNotes("");
    setStatus("completed");
    setError(null);
  };

  if (!lesson) return null;

  const formatDateTime = () => {
    if (!lesson.lesson_date || !lesson.start_time) return "";
    const date = new Date(`${lesson.lesson_date}T${lesson.start_time}`);
    return date.toLocaleString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Ders Durumunu Güncelle</DialogTitle>
          <DialogDescription>
            {studentName && (
              <div className="mt-2">
                <p className="font-semibold text-foreground">{studentName}</p>
                <p className="text-sm text-muted-foreground">{formatDateTime()}</p>
              </div>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label>Ders Notları *</Label>
            <Textarea
              value={lessonNotes}
              onChange={(e) => {
                setLessonNotes(e.target.value);
                setError(null);
              }}
              placeholder="Ders sırasında işlenen konular, öğrenci performansı, ödevler vb. notlarınızı buraya girin..."
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Ders notları zorunludur. Bu notlar ders kaydının tamamlanması için gereklidir.
            </p>
          </div>

          <div className="space-y-3">
            <Label>Ders Durumu *</Label>
            <RadioGroup value={status} onValueChange={(value) => setStatus(value as LessonStatus)}>
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-muted/50">
                <RadioGroupItem value="completed" id="completed" />
                <Label htmlFor="completed" className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-medium">Yapıldı</p>
                    <p className="text-sm text-muted-foreground">
                      Ders gerçekleştirildi ve kayıt tamamlandı. İstatistiklere eklenir.
                    </p>
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-muted/50">
                <RadioGroupItem value="not_completed" id="not_completed" />
                <Label htmlFor="not_completed" className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-medium">Yapılmadı</p>
                    <p className="text-sm text-muted-foreground">
                      Ders gerçekleştirilmedi. İstatistiklere eklenmez, sadece kayıt amaçlı saklanır.
                    </p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            İptal
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Kaydediliyor...
              </>
            ) : (
              "Kaydet"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

