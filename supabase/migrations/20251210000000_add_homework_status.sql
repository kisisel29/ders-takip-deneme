-- Create homework status enum
DO $$ BEGIN
  CREATE TYPE public.homework_status AS ENUM ('not_done', 'done_on_time', 'done_late');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Add status column to homeworks table
ALTER TABLE public.homeworks 
ADD COLUMN IF NOT EXISTS status public.homework_status DEFAULT 'not_done'::public.homework_status;

-- Update existing completed homeworks to done_on_time if completed_at <= due_at
UPDATE public.homeworks
SET status = CASE
  WHEN is_completed = true AND completed_at IS NOT NULL AND due_at IS NOT NULL AND completed_at <= due_at THEN 'done_on_time'::public.homework_status
  WHEN is_completed = true AND completed_at IS NOT NULL AND due_at IS NOT NULL AND completed_at > due_at THEN 'done_late'::public.homework_status
  WHEN is_completed = true AND (completed_at IS NULL OR due_at IS NULL) THEN 'done_on_time'::public.homework_status
  ELSE 'not_done'::public.homework_status
END
WHERE status IS NULL OR status = 'not_done'::public.homework_status;

