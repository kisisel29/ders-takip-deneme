-- Fix lesson_status column issue
-- Run this in Supabase SQL Editor

-- 1. Create lesson_status enum if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lesson_status') THEN
    CREATE TYPE public.lesson_status AS ENUM ('planned', 'pending', 'completed', 'not_completed');
    RAISE NOTICE 'lesson_status enum oluşturuldu';
  ELSE
    RAISE NOTICE 'lesson_status enum zaten mevcut';
  END IF;
END $$;

-- 2. Add lesson_status column if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'lessons' 
    AND column_name = 'lesson_status'
  ) THEN
    ALTER TABLE public.lessons 
    ADD COLUMN lesson_status public.lesson_status DEFAULT 'planned';
    
    -- Update existing lessons
    UPDATE public.lessons
    SET lesson_status = CASE
      WHEN is_completed = true THEN 'completed'::public.lesson_status
      WHEN end_time IS NOT NULL AND lesson_date IS NOT NULL 
           AND (lesson_date || ' ' || COALESCE(end_time, '00:00:00'))::timestamp < NOW() 
      THEN 'pending'::public.lesson_status
      ELSE 'planned'::public.lesson_status
    END;
    
    RAISE NOTICE 'lesson_status sütunu eklendi ve mevcut dersler güncellendi';
  ELSE
    RAISE NOTICE 'lesson_status sütunu zaten mevcut';
  END IF;
END $$;

-- 3. Add lesson_notes column if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'lessons' 
    AND column_name = 'lesson_notes'
  ) THEN
    ALTER TABLE public.lessons 
    ADD COLUMN lesson_notes TEXT DEFAULT NULL;
    RAISE NOTICE 'lesson_notes sütunu eklendi';
  ELSE
    RAISE NOTICE 'lesson_notes sütunu zaten mevcut';
  END IF;
END $$;

-- 4. Create indexes
CREATE INDEX IF NOT EXISTS idx_lessons_lesson_status ON public.lessons(lesson_status);
CREATE INDEX IF NOT EXISTS idx_lessons_pending ON public.lessons(lesson_status) WHERE lesson_status = 'pending';

-- 5. Verify the column exists
SELECT 
  column_name, 
  data_type, 
  udt_name
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'lessons' 
  AND column_name = 'lesson_status';

