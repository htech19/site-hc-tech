-- Migration: add user info fields to user_roles table
-- Execute este SQL no Supabase Dashboard > SQL Editor
-- Data: 2026-12-03

-- Adiciona colunas ausentes à tabela user_roles
ALTER TABLE public.user_roles
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS nome TEXT,
ADD COLUMN IF NOT EXISTS cpf_cnpj TEXT,
ADD COLUMN IF NOT EXISTS telefone TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- Popula o email das linhas existentes a partir de auth.users
UPDATE public.user_roles ur
SET email = u.email
FROM auth.users u
WHERE ur.user_id = u.id
AND ur.email IS NULL;

-- Define valores padrão para created_at/updated_at
UPDATE public.user_roles
SET created_at = now(), updated_at = now()
WHERE created_at IS NULL OR updated_at IS NULL;

-- Verifica as colunas da tabela (opcional)
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'user_roles';
