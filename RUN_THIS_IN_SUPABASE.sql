-- ============================================
-- BU DOSYAYI SUPABASE SQL EDITOR'DE ÇALIŞTIRIN
-- ============================================
-- Adımlar:
-- 1. https://supabase.com/dashboard adresine gidin
-- 2. Projenizi seçin
-- 3. Sol menüden "SQL Editor" seçin
-- 4. "New query" butonuna tıklayın
-- 5. Bu dosyanın TÜM İÇERİĞİNİ kopyalayıp yapıştırın
-- 6. "Run" butonuna tıklayın (veya Ctrl+Enter)
-- ============================================

-- 1. Enum tipini oluştur
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lesson_status') THEN
    CREATE TYPE public.lesson_status AS ENUM ('planned', 'pending', 'completed', 'not_completed');
    RAISE NOTICE '✓ lesson_status enum oluşturuldu';
  ELSE
    RAISE NOTICE '✓ lesson_status enum zaten mevcut';
  END IF;
END $$;

-- 2. lesson_status sütununu ekle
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
    
    -- Mevcut dersleri güncelle
    UPDATE public.lessons
    SET lesson_status = CASE
      WHEN is_completed = true THEN 'completed'::public.lesson_status
      WHEN end_time IS NOT NULL AND lesson_date IS NOT NULL 
           AND (lesson_date || ' ' || COALESCE(end_time, '00:00:00'))::timestamp < NOW() 
      THEN 'pending'::public.lesson_status
      ELSE 'planned'::public.lesson_status
    END;
    
    RAISE NOTICE '✓ lesson_status sütunu eklendi ve mevcut dersler güncellendi';
  ELSE
    RAISE NOTICE '✓ lesson_status sütunu zaten mevcut';
  END IF;
END $$;

-- 3. lesson_notes sütununu ekle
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
    RAISE NOTICE '✓ lesson_notes sütunu eklendi';
  ELSE
    RAISE NOTICE '✓ lesson_notes sütunu zaten mevcut';
  END IF;
END $$;

-- 4. İndeksleri oluştur
CREATE INDEX IF NOT EXISTS idx_lessons_lesson_status ON public.lessons(lesson_status);
CREATE INDEX IF NOT EXISTS idx_lessons_pending ON public.lessons(lesson_status) WHERE lesson_status = 'pending';

-- 5. Kontrol: Sütunun eklendiğini doğrula
SELECT 
  column_name, 
  data_type, 
  udt_name,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'lessons' 
  AND column_name IN ('lesson_status', 'lesson_notes')
ORDER BY column_name;

-- ============================================
-- BAŞARILI OLURSA ŞU MESAJI GÖRMELİSİNİZ:
-- "Success. No rows returned" veya
-- lesson_status ve lesson_notes sütunlarını gösteren bir tablo
-- ============================================
-- Sonra tarayıcıda sayfayı yenileyin (F5)
-- Konsoldaki hatalar kaybolmalı
-- ============================================

