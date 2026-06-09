-- Migration: add source column to leads
-- Run this with Supabase CLI or psql against your local/dev Supabase instance
ALTER TABLE leads
ADD COLUMN source text NOT NULL DEFAULT 'referral';
