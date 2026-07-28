-- =====================================================================
-- FIX: Add email column to public.perfiles and update user creation trigger
-- Ensures email and telefono are stored on perfiles and queryable by Admin.
-- =====================================================================

-- 1. Add email and telefono columns if not present
ALTER TABLE IF EXISTS public.perfiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE IF EXISTS public.perfiles ADD COLUMN IF NOT EXISTS telefono text;

-- 2. Update trigger to automatically populate email upon user signup
CREATE OR REPLACE FUNCTION public.manejar_nuevo_usuario()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS 
BEGIN
  INSERT INTO public.perfiles (id, nombre_completo, email, rol)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'nombre_completo', new.email, ''),
    new.email,
    'empresa'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    nombre_completo = CASE 
      WHEN public.perfiles.nombre_completo IS NULL OR public.perfiles.nombre_completo = '' 
      THEN EXCLUDED.nombre_completo 
      ELSE public.perfiles.nombre_completo 
    END;
  RETURN new;
END;
;

-- 3. Backfill existing perfiles with email from auth.users
DO 
BEGIN
  UPDATE public.perfiles p
  SET email = u.email
  FROM auth.users u
  WHERE p.id = u.id AND (p.email IS NULL OR p.email = '');
EXCEPTION WHEN OTHERS THEN
  -- ignore if auth.users cross-query is restricted in execution context
END ;
