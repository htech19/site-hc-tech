-- ========================================
-- SUPABASE MIGRATIONS - EXECUTE EM ORDEM
-- ========================================
-- Execute cada bloco no Supabase Dashboard > SQL Editor
-- ========================================

-- BLOCO 1: Adicionar colunas à tabela user_roles
-- ========================================
ALTER TABLE public.user_roles
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS nome TEXT,
ADD COLUMN IF NOT EXISTS cpf_cnpj TEXT,
ADD COLUMN IF NOT EXISTS telefone TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

UPDATE public.user_roles ur
SET email = u.email
FROM auth.users u
WHERE ur.user_id = u.id
AND ur.email IS NULL;

UPDATE public.user_roles
SET created_at = now(), updated_at = now()
WHERE created_at IS NULL OR updated_at IS NULL;

-- ========================================
-- BLOCO 2: Adicionar perfis ao enum app_role
-- ========================================
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'manager';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'viewer';

-- ========================================
-- BLOCO 3: Atualizar user_roles com novos perfis
-- (opcional - para dados existentes que já tenham perfis elevados)
-- ========================================
-- UPDATE public.user_roles SET role = 'user' WHERE role = 'viewer';

-- ========================================
-- VERIFICAÇÃO (opcional)
-- ========================================
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'user_roles' ORDER BY ordinal_position;
-- SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_enum.enumtypid = pg_type.oid WHERE pg_type.typname = 'app_role' ORDER BY enumsortorder;
