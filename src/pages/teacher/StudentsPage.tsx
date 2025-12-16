import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { StudentCard } from "@/components/students/StudentCard";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Search, Loader2 } from "lucide-react";
import type { StudentWithParent } from "@/types/database";

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentWithParent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("active");
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    
    const { data, error } = await supabase
      .from("students")
      .select(`
        *,
        parent:profiles!students_parent_id_fkey(full_name)
      `)
      .order("first_name");

    setLoading(false);

    if (error) {
      console.error("Error fetching students:", error);
      return;
    }

    setStudents(data || []);
  };

  const filteredStudents = students.filter((student) => {
    // Filter by status
    if (filter === "active" && !student.is_active) return false;
    if (filter === "inactive" && student.is_active) return false;

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
      const school = student.school_name?.toLowerCase() || "";
      const grade = student.grade_level?.toLowerCase() || "";
      
      return fullName.includes(searchLower) || school.includes(searchLower) || grade.includes(searchLower);
    }

    return true;
  });

  const activeCount = students.filter(s => s.is_active).length;
  const inactiveCount = students.filter(s => !s.is_active).length;

  const handleDeleteStudent = async (studentId: string) => {
    const { error } = await supabase
      .from("students")
      .delete()
      .eq("id", studentId);

    if (error) {
      console.error("Error deleting student:", error);
      toast.error("Öğrenci silinirken bir hata oluştu");
      return;
    }

    toast.success("Öğrenci başarıyla silindi");
    fetchStudents();
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Öğrencilerim"
        description={`Toplam ${students.length} öğrenci`}
        action={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Yeni Öğrenci
          </Button>
        }
      />

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Öğrenci, okul veya sınıf ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="w-auto">
          <TabsList>
            <TabsTrigger value="all">Tümü ({students.length})</TabsTrigger>
            <TabsTrigger value="active">Aktif ({activeCount})</TabsTrigger>
            <TabsTrigger value="inactive">Pasif ({inactiveCount})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Student List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            {search ? "Aramanızla eşleşen öğrenci bulunamadı" : "Henüz öğrenci eklenmemiş"}
          </p>
          {!search && (
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              İlk Öğrenciyi Ekle
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredStudents.map((student) => (
            <StudentCard 
              key={student.id} 
              student={student} 
              onDelete={handleDeleteStudent}
            />
          ))}
        </div>
      )}

      <AddStudentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={fetchStudents}
      />
    </DashboardLayout>
  );
}
