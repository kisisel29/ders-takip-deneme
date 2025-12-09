-- User roles enum
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('teacher', 'parent');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Profiles table linked to auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User roles table (separate for security)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Students table
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  grade_level TEXT,
  school_name TEXT,
  notes TEXT,
  parent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- Lessons table
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  lesson_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  duration_minutes INTEGER,
  topics_covered TEXT,
  performance_note TEXT,
  homework_summary TEXT,
  next_lesson_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Homeworks table
CREATE TABLE IF NOT EXISTS public.homeworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  due_at TIMESTAMP WITH TIME ZONE,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  teacher_note TEXT,
  resource_url TEXT
);

-- Parent-teacher messages table
CREATE TABLE IF NOT EXISTS public.parent_teacher_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  sender_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  message_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_read BOOLEAN DEFAULT FALSE
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homeworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_teacher_messages ENABLE ROW LEVEL SECURITY;

-- Security definer function to check user role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user's student ids (for parents)
CREATE OR REPLACE FUNCTION public.get_parent_student_ids(_user_id UUID)
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.students WHERE parent_id = _user_id
$$;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Teachers can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;
DROP POLICY IF EXISTS "Teachers can do everything with students" ON public.students;
DROP POLICY IF EXISTS "Parents can view their own students" ON public.students;
DROP POLICY IF EXISTS "Teachers can do everything with lessons" ON public.lessons;
DROP POLICY IF EXISTS "Parents can view their children's lessons" ON public.lessons;
DROP POLICY IF EXISTS "Teachers can do everything with homeworks" ON public.homeworks;
DROP POLICY IF EXISTS "Parents can view their children's homeworks" ON public.homeworks;
DROP POLICY IF EXISTS "Teachers can do everything with messages" ON public.parent_teacher_messages;
DROP POLICY IF EXISTS "Parents can view messages about their children" ON public.parent_teacher_messages;
DROP POLICY IF EXISTS "Parents can insert messages about their children" ON public.parent_teacher_messages;

-- Profiles policies
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Teachers can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));

-- User roles policies
CREATE POLICY "Users can view own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- IMPORTANT: Allow users to insert their own role during signup
CREATE POLICY "Users can insert own role"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Students policies
CREATE POLICY "Teachers can do everything with students"
ON public.students FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Parents can view their own students"
ON public.students FOR SELECT
TO authenticated
USING (parent_id = auth.uid());

-- Lessons policies
CREATE POLICY "Teachers can do everything with lessons"
ON public.lessons FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Parents can view their children's lessons"
ON public.lessons FOR SELECT
TO authenticated
USING (student_id IN (SELECT public.get_parent_student_ids(auth.uid())));

-- Homeworks policies
CREATE POLICY "Teachers can do everything with homeworks"
ON public.homeworks FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Parents can view their children's homeworks"
ON public.homeworks FOR SELECT
TO authenticated
USING (student_id IN (SELECT public.get_parent_student_ids(auth.uid())));

-- Messages policies
CREATE POLICY "Teachers can do everything with messages"
ON public.parent_teacher_messages FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Parents can view messages about their children"
ON public.parent_teacher_messages FOR SELECT
TO authenticated
USING (student_id IN (SELECT public.get_parent_student_ids(auth.uid())));

CREATE POLICY "Parents can insert messages about their children"
ON public.parent_teacher_messages FOR INSERT
TO authenticated
WITH CHECK (student_id IN (SELECT public.get_parent_student_ids(auth.uid())) AND sender_profile_id = auth.uid());

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable realtime for messages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'parent_teacher_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.parent_teacher_messages;
  END IF;
END $$;

