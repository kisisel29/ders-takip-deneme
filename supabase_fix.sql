-- Bu SQL'i çalıştırın - sadece eksik/hatalı kısımları düzeltir

-- 1. INSERT politikasını kontrol et ve ekle (EN ÖNEMLİSİ!)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'user_roles' 
    AND policyname = 'Users can insert own role'
  ) THEN
    CREATE POLICY "Users can insert own role"
    ON public.user_roles FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());
    RAISE NOTICE 'INSERT policy eklendi';
  ELSE
    RAISE NOTICE 'INSERT policy zaten mevcut';
  END IF;
END $$;

-- 2. user_roles tablosunun var olduğunu kontrol et
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'user_roles'
  ) THEN
    CREATE TABLE public.user_roles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
      role app_role NOT NULL,
      UNIQUE (user_id, role)
    );
    RAISE NOTICE 'user_roles tablosu oluşturuldu';
  ELSE
    RAISE NOTICE 'user_roles tablosu zaten mevcut';
  END IF;
END $$;

-- 3. RLS'nin aktif olduğundan emin ol
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 4. Tüm politikaları listele (kontrol için)
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'user_roles'
ORDER BY policyname;

