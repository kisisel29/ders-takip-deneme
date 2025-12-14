-- Bu SQL scriptini Supabase Dashboard > SQL Editor'den çalıştırın
-- is_completed sütununu lessons tablosuna ekler

-- ÖNCE: Create weekly_schedules table if not exists (scheduled_lesson_id için gerekli)
CREATE TABLE IF NOT EXISTS public.weekly_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, day_of_week, start_time)
);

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

-- SONRA: Add is_completed field to lessons table (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'lessons' 
    AND column_name = 'is_completed'
  ) THEN
    ALTER TABLE public.lessons 
    ADD COLUMN is_completed BOOLEAN DEFAULT FALSE;
    RAISE NOTICE 'is_completed sütunu eklendi';
  ELSE
    RAISE NOTICE 'is_completed sütunu zaten mevcut';
  END IF;
END $$;

-- SONRA: Add scheduled_lesson_id field to lessons table (if not exists)
-- NOT: Bu sütun weekly_schedules tablosu oluşturulduktan SONRA eklenmelidir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'lessons' 
    AND column_name = 'scheduled_lesson_id'
  ) THEN
    ALTER TABLE public.lessons 
    ADD COLUMN scheduled_lesson_id UUID REFERENCES public.weekly_schedules(id) ON DELETE SET NULL;
    RAISE NOTICE 'scheduled_lesson_id sütunu eklendi';
  ELSE
    RAISE NOTICE 'scheduled_lesson_id sütunu zaten mevcut';
  END IF;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_weekly_schedules_student_id ON public.weekly_schedules(student_id);
CREATE INDEX IF NOT EXISTS idx_weekly_schedules_active ON public.weekly_schedules(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_lessons_is_completed ON public.lessons(is_completed);
CREATE INDEX IF NOT EXISTS idx_lessons_scheduled_lesson_id ON public.lessons(scheduled_lesson_id);

-- Verify the column was added
SELECT 
  column_name, 
  data_type, 
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'lessons' 
AND column_name IN ('is_completed', 'scheduled_lesson_id');

