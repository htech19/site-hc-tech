-- Migration to add user info fields to user_roles table

-- First, add missing columns to user_roles
ALTER TABLE public.user_roles 
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS nome TEXT,
ADD COLUMN IF NOT EXISTS cpf_cnpj TEXT,
ADD COLUMN IF NOT EXISTS telefone TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- Update existing rows to populate email from auth.users
UPDATE public.user_roles ur
SET email = u.email
FROM auth.users u
WHERE ur.user_id = u.id
AND ur.email IS NULL;

-- Set default values for created_at/updated_at
UPDATE public.user_roles
SET created_at = now(), updated_at = now()
WHERE created_at IS NULL OR updated_at IS NULL;

