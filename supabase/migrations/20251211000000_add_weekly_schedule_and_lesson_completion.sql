-- Create weekly schedule table
CREATE TABLE IF NOT EXISTS public.weekly_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Sunday, 6 = Saturday
  start_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, day_of_week, start_time)
);

-- Add is_completed field to lessons table
ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT FALSE;

-- Add scheduled_lesson_id to link lessons to weekly schedule (optional)
ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS scheduled_lesson_id UUID REFERENCES public.weekly_schedules(id) ON DELETE SET NULL;

-- Enable RLS on weekly_schedules
ALTER TABLE public.weekly_schedules ENABLE ROW LEVEL SECURITY;

-- Weekly schedules policies
DROP POLICY IF EXISTS "Teachers can do everything with weekly schedules" ON public.weekly_schedules;
DROP POLICY IF EXISTS "Parents can view their children's weekly schedules" ON public.weekly_schedules;

CREATE POLICY "Teachers can do everything with weekly schedules"
ON public.weekly_schedules FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Parents can view their children's weekly schedules"
ON public.weekly_schedules FOR SELECT
TO authenticated
USING (student_id IN (SELECT public.get_parent_student_ids(auth.uid())));

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_weekly_schedules_student_id ON public.weekly_schedules(student_id);
CREATE INDEX IF NOT EXISTS idx_weekly_schedules_active ON public.weekly_schedules(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_lessons_is_completed ON public.lessons(is_completed);
CREATE INDEX IF NOT EXISTS idx_lessons_scheduled_lesson_id ON public.lessons(scheduled_lesson_id);

