-- Create lesson_status enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lesson_status') THEN
    CREATE TYPE public.lesson_status AS ENUM ('planned', 'pending', 'completed', 'not_completed');
  END IF;
END $$;

-- Add lesson_status column to lessons table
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
    
    -- Update existing lessons: if is_completed is true, set to 'completed', else set to 'pending' if end_time has passed
    UPDATE public.lessons
    SET lesson_status = CASE
      WHEN is_completed = true THEN 'completed'::public.lesson_status
      WHEN end_time IS NOT NULL AND (lesson_date || ' ' || end_time)::timestamp < NOW() THEN 'pending'::public.lesson_status
      ELSE 'planned'::public.lesson_status
    END;
    
    RAISE NOTICE 'lesson_status sütunu eklendi';
  ELSE
    RAISE NOTICE 'lesson_status sütunu zaten mevcut';
  END IF;
END $$;

-- Add lesson_notes column to lessons table (for lesson notes, initially empty)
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

-- Create index for lesson_status
CREATE INDEX IF NOT EXISTS idx_lessons_lesson_status ON public.lessons(lesson_status);

-- Create index for pending lessons (for quick queries)
CREATE INDEX IF NOT EXISTS idx_lessons_pending ON public.lessons(lesson_status) WHERE lesson_status = 'pending';

