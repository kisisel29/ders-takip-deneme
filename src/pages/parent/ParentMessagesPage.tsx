import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MessagesPanel } from "@/components/messages/MessagesPanel";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { Student } from "@/types/database";
import { useAuth } from "@/contexts/AuthContext";
import { PageHeader } from "@/components/layout/PageHeader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ParentMessagesPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("is_active", true)
      .eq("parent_id", user?.id)
      .order("first_name", { ascending: true });

    setLoading(false);

    if (error) {
      console.error("Error fetching students:", error);
      return;
    }

    setStudents(data || []);
    if (data && data.length > 0 && !selectedStudentId) {
      setSelectedStudentId(data[0].id);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (students.length === 0) {
    return (
      <DashboardLayout>
        <PageHeader
          title="Mesajlar"
          description="Öğretmenle mesajlaşın"
        />
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              Mesajlaşabileceğiniz kayıtlı öğrenciniz bulunmuyor.
            </p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="Mesajlar"
        description="Öğretmenle mesajlaşın"
      />

      {/* Student Selection */}
      <div className="mb-6">
        <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
          <SelectTrigger className="w-full sm:w-[300px]">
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

      {/* Messages Panel */}
      {selectedStudentId && (
        <MessagesPanel studentId={selectedStudentId} />
      )}
    </DashboardLayout>
  );
}



