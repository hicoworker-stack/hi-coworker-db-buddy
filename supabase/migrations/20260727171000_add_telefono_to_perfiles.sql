-- Migration: Add telefono column to perfiles table if it does not exist
ALTER TABLE IF EXISTS public.perfiles ADD COLUMN IF NOT EXISTS telefono text;
