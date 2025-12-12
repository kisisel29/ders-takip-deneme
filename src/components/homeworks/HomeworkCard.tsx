import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ExternalLink, Clock, Edit, Trash2 } from "lucide-react";
import type { Homework, HomeworkStatus } from "@/types/database";
import { format, parseISO, isPast, isToday } from "date-fns";
import { tr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { EditHomeworkDialog } from "./EditHomeworkDialog";

interface HomeworkCardProps {
  homework: Homework & {
    students?: {
      first_name: string;
      last_name: string;
    };
  };
  onUpdate?: () => void;
  isTeacher?: boolean;
  isParent?: boolean;
}

export function HomeworkCard({ homework, onUpdate, isTeacher = false, isParent = false }: HomeworkCardProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [localStatus, setLocalStatus] = useState<HomeworkStatus | null>(homework.status || null);
  const [localIsCompleted, setLocalIsCompleted] = useState(homework.is_completed);

  // Update local state when homework prop changes (e.g., after onUpdate refresh)
  useEffect(() => {
    setLocalStatus(homework.status || null);
    setLocalIsCompleted(homework.is_completed);
  }, [homework.id, homework.status, homework.is_completed]);

  const dueDate = homework.due_at ? parseISO(homework.due_at) : null;
  // Use local state if available, otherwise fall back to homework prop
  const currentStatus = localStatus !== null ? localStatus : (homework.status || "not_done");
  const currentIsCompleted = localIsCompleted !== undefined ? localIsCompleted : homework.is_completed;
  const isOverdue = dueDate && isPast(dueDate) && currentStatus === "not_done";
  const isDueToday = dueDate && isToday(dueDate);

  const handleStatusChange = async (newStatus: HomeworkStatus) => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:47',message:'handleStatusChange called',data:{homework_id:homework.id,current_status:homework.status,new_status:newStatus,has_status_field:!!homework.status,homework_keys:Object.keys(homework)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    setUpdatingStatus(true);
    const isCompleted = newStatus !== "not_done";
    const completedAt = isCompleted ? new Date().toISOString() : null;

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:52',message:'Before update',data:{update_data:{status:newStatus,is_completed:isCompleted,completed_at:completedAt},homework_id:homework.id,homework_status_field:homework.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    // Try to update with status first
    let updateData: any = {
      status: newStatus,
      is_completed: isCompleted,
      completed_at: completedAt,
    };

    let { error, data } = await supabase
      .from("homeworks")
      .update(updateData)
      .eq("id", homework.id)
      .select();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:75',message:'After update with status',data:{error:error?.message||null,error_code:error?.code||null,error_details:error?.details||null,data_returned:!!data},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    // If error is about missing column, try without status
    if (error && (error.message?.includes('column') || error.message?.includes('status') || error.code === '42703' || error.code === '42804')) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:79',message:'Retrying without status field',data:{error_message:error.message,error_code:error.code},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      
      // Retry without status field (migration not run yet)
      updateData = {
        is_completed: isCompleted,
        completed_at: completedAt,
      };

      const retryResult = await supabase
        .from("homeworks")
        .update(updateData)
        .eq("id", homework.id)
        .select();

      error = retryResult.error;
      data = retryResult.data;

      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:95',message:'After retry without status',data:{error:error?.message||null,error_code:error?.code||null,success:!error},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion

      if (!error) {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:103',message:'Update successful without status, calling onUpdate',data:{homework_id:homework.id,is_completed:isCompleted},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        
        toast.warning(
          "Ödev durumu güncellendi (sadece tamamlanma durumu). Lütfen migration'ı çalıştırın: 20251210000000_add_homework_status.sql",
          { duration: 5000 }
        );
        
        // Update local state to reflect the change immediately
        setLocalIsCompleted(isCompleted);
        // Derive status from is_completed for display
        if (isCompleted) {
          if (completedAt && homework.due_at) {
            const completedDate = parseISO(completedAt);
            const dueDate = parseISO(homework.due_at);
            setLocalStatus(completedDate <= dueDate ? "done_on_time" : "done_late");
          } else {
            setLocalStatus("done_on_time");
          }
        } else {
          setLocalStatus("not_done");
        }
        
        onUpdate?.();
        setUpdatingStatus(false);
        return;
      }
    }

    setUpdatingStatus(false);

    if (error) {
      console.error("Error updating homework status:", error);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:113',message:'Update error details',data:{error_message:error.message,error_code:error.code,error_hint:error.hint,error_details:JSON.stringify(error.details),error_full:JSON.stringify(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      toast.error(`Ödev durumu güncellenirken hata oluştu: ${error.message}`);
      return;
    }

    const statusLabels: Record<HomeworkStatus, string> = {
      not_done: "Yapılmadı",
      done_on_time: "Zamanında yapıldı",
      done_late: "Geç yapıldı",
    };
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'HomeworkCard.tsx:139',message:'Update successful with status, calling onUpdate',data:{homework_id:homework.id,new_status:newStatus,is_completed:isCompleted},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    
    // Update local state to reflect the change immediately
    setLocalStatus(newStatus);
    setLocalIsCompleted(isCompleted);
    
    toast.success(`Ödev durumu "${statusLabels[newStatus]}" olarak güncellendi`);
    onUpdate?.();
  };

  const handleDelete = async () => {
    setDeleting(true);
    const { error } = await supabase.from("homeworks").delete().eq("id", homework.id);

    setDeleting(false);
    setDeleteDialogOpen(false);

    if (error) {
      console.error("Error deleting homework:", error);
      toast.error("Ödev silinirken bir hata oluştu");
      return;
    }

    toast.success("Ödev başarıyla silindi");
    onUpdate?.();
  };

  const getStatusBadge = () => {
    switch (currentStatus) {
      case "done_on_time":
        return (
          <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
            Zamanında Yapıldı
          </Badge>
        );
      case "done_late":
        return (
          <Badge variant="destructive">
            Geç Yapıldı
          </Badge>
        );
      case "not_done":
      default:
        if (isOverdue) {
          return <Badge variant="destructive">Gecikmiş</Badge>;
        }
        if (isDueToday) {
          return (
            <Badge variant="default" className="bg-warning text-warning-foreground">
              Bugün Son
            </Badge>
          );
        }
        return (
          <Badge variant="outline" className="text-muted-foreground">
            Yapılmadı
          </Badge>
        );
    }
  };

  return (
    <>
      <Card className={`transition-all ${currentStatus !== "not_done" ? "opacity-70" : ""} ${isOverdue ? "border-destructive/50" : ""}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              {/* Student name (for teacher view) */}
              {isTeacher && homework.students && (
                <div className="text-xs text-muted-foreground mb-1">
                  {homework.students.first_name} {homework.students.last_name}
                </div>
              )}

              {/* Title and status */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className={`font-display font-semibold ${currentStatus !== "not_done" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {homework.title}
                </h4>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {getStatusBadge()}
                  {isTeacher && (
                    <div className="flex items-center gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setEditDialogOpen(true)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteDialogOpen(true)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

            {/* Description */}
            {homework.description && (
              <p className="text-sm text-muted-foreground mb-2">
                {homework.description}
              </p>
            )}

            {/* Due date */}
            {dueDate && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Clock className="w-4 h-4" />
                <span>Teslim: {format(dueDate, "d MMMM yyyy, HH:mm", { locale: tr })}</span>
              </div>
            )}

            {/* Teacher note */}
            {homework.teacher_note && (
              <p className="text-sm text-muted-foreground italic bg-muted/50 p-2 rounded-lg mb-2">
                "{homework.teacher_note}"
              </p>
            )}

              {/* Resource link */}
              {homework.resource_url && (
                <Button variant="link" size="sm" className="h-auto p-0" asChild>
                  <a href={homework.resource_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Kaynak Linki
                  </a>
                </Button>
              )}

              {/* Status selector for teacher and parent */}
              {(isTeacher || isParent) && (
                <div className="mt-3 pt-3 border-t border-border">
                  <Label htmlFor={`status-${homework.id}`} className="text-sm font-medium mb-2 block">
                    Durum
                  </Label>
                  <Select
                    value={(() => {
                      // Use local state if available
                      if (localStatus !== null) {
                        return localStatus;
                      }
                      // If status field exists in homework prop, use it
                      if (homework.status !== undefined && homework.status !== null) {
                        return homework.status as string;
                      }
                      // Otherwise, derive from is_completed (migration not run yet)
                      if (currentIsCompleted) {
                        // Try to determine if it was done on time or late
                        if (homework.completed_at && homework.due_at) {
                          const completedDate = parseISO(homework.completed_at);
                          const dueDate = parseISO(homework.due_at);
                          return completedDate <= dueDate ? "done_on_time" : "done_late";
                        }
                        return "done_on_time"; // Default to done_on_time if we can't determine
                      }
                      return "not_done";
                    })()}
                    onValueChange={(value) => handleStatusChange(value as HomeworkStatus)}
                    disabled={updatingStatus}
                  >
                    <SelectTrigger id={`status-${homework.id}`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_done">Yapılmadı</SelectItem>
                      <SelectItem value="done_on_time">Zamanında Yapıldı</SelectItem>
                      <SelectItem value="done_late">Geç Yapıldı</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <EditHomeworkDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        homework={homework}
        onSuccess={() => {
          setEditDialogOpen(false);
          onUpdate?.();
        }}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ödevi Sil</AlertDialogTitle>
            <AlertDialogDescription>
              Bu ödevi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Siliniyor..." : "Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
