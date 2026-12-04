-- Migration to add missing roles to app_role enum

-- PostgreSQL 14+ allows ALTER TYPE ADD VALUE
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'manager';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'viewer';

