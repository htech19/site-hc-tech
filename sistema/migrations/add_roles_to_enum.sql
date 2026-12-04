-- Migration: add missing roles to app_role enum
-- Execute este SQL no Supabase Dashboard > SQL Editor
-- Data: 2026-12-03

-- Adiciona os perfis faltantes ao enum app_role
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'manager';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'viewer';

-- Verifica os valores do enum (opcional)
-- SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_enum.enumtypid = pg_type.oid WHERE pg_type.typname = 'app_role';
