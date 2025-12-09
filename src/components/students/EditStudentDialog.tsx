import React, { useEffect, useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { Student } from "@/types/database";

interface Parent {
  id: string;
  full_name: string | null;
}

interface EditStudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student;
  onSuccess: () => void;
}

export function EditStudentDialog({ open, onOpenChange, student, onSuccess }: EditStudentDialogProps) {
  const [loading, setLoading] = useState(false);
  const [parents, setParents] = useState<Parent[]>([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [formData, setFormData] = useState({
    first_name: student.first_name,
    last_name: student.last_name,
    grade_level: student.grade_level || "",
    school_name: student.school_name || "",
    notes: student.notes || "",
    parent_id: student.parent_id || "",
    is_active: student.is_active,
  });

  useEffect(() => {
    if (open) {
      fetchParents();
      // Sync with latest student prop when dialog opens
      setFormData({
        first_name: student.first_name,
        last_name: student.last_name,
        grade_level: student.grade_level || "",
        school_name: student.school_name || "",
        notes: student.notes || "",
        parent_id: student.parent_id || "",
        is_active: student.is_active,
      });
    }
  }, [open, student]);

  const fetchParents = async () => {
    setLoadingParents(true);
    try {
      // Use a more efficient query with JOIN through profiles table
      // Since teachers can view all profiles, we'll get profiles and filter by checking user_roles
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          user_roles!inner(role)
        `)
        .eq("user_roles.role", "parent")
        .order("full_name");

      if (profilesError) {
        console.error("Error fetching parent profiles:", profilesError);
        // Fallback: try the old method
        const { data: roleData, error: roleError } = await supabase
          .from("user_roles")
          .select("user_id")
          .eq("role", "parent");

        if (roleError) {
          console.error("Error fetching parent roles (fallback):", roleError);
          setLoadingParents(false);
          return;
        }

        if (!roleData || roleData.length === 0) {
          setParents([]);
          setLoadingParents(false);
          return;
        }

        const parentIds = roleData.map((r) => r.user_id);
        const { data: fallbackProfiles, error: fallbackError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", parentIds)
          .order("full_name");

        if (fallbackError) {
          console.error("Error fetching parent profiles (fallback):", fallbackError);
          setLoadingParents(false);
          return;
        }

        setParents(fallbackProfiles || []);
        setLoadingParents(false);
        return;
      }

      // Transform the data if needed
      const parentsList = (profilesData || []).map((p: any) => ({
        id: p.id,
        full_name: p.full_name,
      }));

      console.log("Fetched parents:", parentsList);
      setParents(parentsList);
    } catch (error) {
      console.error("Error fetching parents:", error);
    } finally {
      setLoadingParents(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      toast.error("Ad ve soyad zorunludur");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("students")
      .update({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        grade_level: formData.grade_level.trim() || null,
        school_name: formData.school_name.trim() || null,
        notes: formData.notes.trim() || null,
        parent_id: formData.parent_id || null,
        is_active: formData.is_active,
      })
      .eq("id", student.id);

    setLoading(false);

    if (error) {
      console.error("Error updating student:", error);
      toast.error("Öğrenci güncellenirken bir hata oluştu");
      return;
    }

    toast.success("Öğrenci bilgileri güncellendi");
    onSuccess();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Öğrenci Bilgilerini Düzenle</DialogTitle>
          <DialogDescription>
            Öğrenci bilgilerini güncelleyin ve sistemdeki kayıtlı velilerden birini seçin.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">Ad *</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                placeholder="Ahmet"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Soyad *</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                placeholder="Yılmaz"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="parent_id">Veli</Label>
            <Select
              value={formData.parent_id || "none"}
              onValueChange={(value) => setFormData({ ...formData, parent_id: value === "none" ? "" : value })}
              disabled={loadingParents}
            >
              <SelectTrigger id="parent_id">
                <SelectValue placeholder={loadingParents ? "Yükleniyor..." : "Veli seçin (opsiyonel)"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Veli seçilmedi</SelectItem>
                {parents.map((parent) => (
                  <SelectItem key={parent.id} value={parent.id}>
                    {parent.full_name || "İsimsiz Veli"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {parents.length === 0 && !loadingParents && (
              <p className="text-xs text-muted-foreground">Sistemde kayıtlı veli bulunmamaktadır.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grade_level">Sınıf</Label>
              <Input
                id="grade_level"
                value={formData.grade_level}
                onChange={(e) => setFormData({ ...formData, grade_level: e.target.value })}
                placeholder="7. Sınıf, TYT, AYT..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school_name">Okul</Label>
              <Input
                id="school_name"
                value={formData.school_name}
                onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                placeholder="Atatürk Ortaokulu"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notlar</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Öğrenci hakkında genel notlar, öğrenme stili, dikkat edilecekler..."
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="is_active">Aktif Öğrenci</Label>
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Güncelle
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


