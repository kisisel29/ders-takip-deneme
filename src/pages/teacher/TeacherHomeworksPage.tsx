import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { HomeworkCard } from "@/components/homeworks/HomeworkCard";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ClipboardList } from "lucide-react";
import type { Homework, Student } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AddHomeworkDialog } from "@/components/homeworks/AddHomeworkDialog";

interface HomeworkWithStudent extends Homework {
  students?: {
    first_name: string;
    last_name: string;
  };
}

export default function TeacherHomeworksPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("all");
  const [homeworks, setHomeworks] = useState<HomeworkWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [homeworkDialogOpen, setHomeworkDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchStudents();
      fetchHomeworks();
    }
  }, [user]);

  useEffect(() => {
    fetchHomeworks();
  }, [selectedStudentId]);

  // Realtime subscription for homeworks
  useEffect(() => {
    const channel = supabase
      .channel('homeworks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'homeworks',
        },
        (payload) => {
          // Only refresh if the homework matches the current filter
          if (selectedStudentId === "all" || 
              payload.new?.student_id === selectedStudentId || 
              payload.old?.student_id === selectedStudentId) {
            fetchHomeworks();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedStudentId]);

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

  const fetchHomeworks = async () => {
    setLoading(true);

    let query = supabase
      .from("homeworks")
      .select(`
        *,
        students(first_name, last_name)
      `)
      .order("assigned_at", { ascending: false });

    if (selectedStudentId !== "all") {
      query = query.eq("student_id", selectedStudentId);
    }

    const { data, error } = await query;

    setLoading(false);

    if (error) {
      console.error("Error fetching homeworks:", error);
      return;
    }

    setHomeworks((data || []) as HomeworkWithStudent[]);
  };

  const handleHomeworkUpdate = () => {
    fetchHomeworks();
  };

  const pendingHomeworks = homeworks.filter(h => !h.is_completed);
  const completedHomeworks = homeworks.filter(h => h.is_completed);

  if (loading && homeworks.length === 0) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="Ödevler"
        description="Tüm öğrencilerin ödevlerini görüntüleyin ve durumlarını güncelleyin"
        action={
          <Button onClick={() => setHomeworkDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Ödev Ekle
          </Button>
        }
      />

      {/* Student Filter */}
      <div className="mb-6">
        <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
          <SelectTrigger className="w-full sm:w-[300px]">
            <SelectValue placeholder="Öğrenci seçin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm Öğrenciler</SelectItem>
            {students.map((student) => (
              <SelectItem key={student.id} value={student.id}>
                {student.first_name} {student.last_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="mb-4">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            Bekleyen Ödevler ({pendingHomeworks.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            Tamamlanan Ödevler ({completedHomeworks.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {pendingHomeworks.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">
                  Bekleyen ödev yok
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingHomeworks.map((homework) => (
                <HomeworkCard
                  key={homework.id}
                  homework={homework}
                  onUpdate={handleHomeworkUpdate}
                  isTeacher={true}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {completedHomeworks.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">
                  Tamamlanan ödev yok
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {completedHomeworks.map((homework) => (
                <HomeworkCard
                  key={homework.id}
                  homework={homework}
                  onUpdate={handleHomeworkUpdate}
                  isTeacher={true}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AddHomeworkDialog
        open={homeworkDialogOpen}
        onOpenChange={setHomeworkDialogOpen}
        onSuccess={handleHomeworkUpdate}
        studentId={selectedStudentId !== "all" ? selectedStudentId : undefined}
      />
    </DashboardLayout>
  );
}

