export interface Student {
  id: string;
  first_name: string;
  last_name: string;
  grade_level: string | null;
  school_name: string | null;
  notes: string | null;
  parent_id: string | null;
  created_at: string;
  is_active: boolean;
}

export interface WeeklySchedule {
  id: string;
  student_id: string;
  day_of_week: number; // 0 = Sunday, 6 = Saturday
  start_time: string;
  duration_minutes: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type HomeworkStatus = 'not_done' | 'done_on_time' | 'done_late';
export type LessonStatus = 'planned' | 'pending' | 'completed' | 'not_completed';

export interface Lesson {
  id: string;
  student_id: string;
  lesson_date: string;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number | null;
  topics_covered: string | null;
  performance_note: string | null;
  homework_summary: string | null;
  next_lesson_at: string | null;
  is_completed: boolean;
  scheduled_lesson_id: string | null;
  lesson_status: LessonStatus;
  lesson_notes: string | null;
  created_at: string;
}

export interface Homework {
  id: string;
  student_id: string;
  title: string;
  description: string | null;
  assigned_at: string;
  due_at: string | null;
  is_completed: boolean;
  completed_at: string | null;
  status: HomeworkStatus;
  teacher_note: string | null;
  resource_url: string | null;
}

export interface Message {
  id: string;
  student_id: string;
  sender_profile_id: string | null;
  message_text: string;
  created_at: string;
  is_read: boolean;
}

export interface StudentWithParent extends Student {
  parent?: {
    full_name: string | null;
  };
}

export interface LessonWithStudent extends Lesson {
  students?: {
    first_name: string;
    last_name: string;
  };
}


