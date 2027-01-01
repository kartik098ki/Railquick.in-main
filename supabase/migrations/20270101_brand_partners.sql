-- RailQuick Brand Onboarding Table (`Partner with RailQuick`)
-- Run this idempotent SQL on Primary (and Backup) Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.brand_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id text UNIQUE,
  partnership_type text NOT NULL DEFAULT 'List Brand / Sell Products',
  brand_name text NOT NULL DEFAULT '',
  contact_name text NOT NULL DEFAULT '',
  designation text DEFAULT '',
  phone text NOT NULL DEFAULT '',
  whatsapp_number text DEFAULT '',
  email text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  website_url text DEFAULT '',
  categories text NOT NULL DEFAULT '',
  target_stations text DEFAULT 'ANVT (Live)',
  pack_formats text DEFAULT '',
  ad_formats text DEFAULT '',
  monthly_capacity text DEFAULT '',
  gstin text DEFAULT '',
  notes text DEFAULT '',
  source text DEFAULT 'partner_with_railquick',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS partner_id text;
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS partnership_type text NOT NULL DEFAULT 'List Brand / Sell Products';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS brand_name text NOT NULL DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS contact_name text NOT NULL DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS designation text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS whatsapp_number text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS email text NOT NULL DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS website_url text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS categories text NOT NULL DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS target_stations text DEFAULT 'ANVT (Live)';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS pack_formats text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS ad_formats text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS monthly_capacity text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS gstin text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS notes text DEFAULT '';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS source text DEFAULT 'partner_with_railquick';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_brand_partners_created_at ON public.brand_partners (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_brand_partners_partnership_type ON public.brand_partners (partnership_type);
CREATE INDEX IF NOT EXISTS idx_brand_partners_phone ON public.brand_partners (phone);
CREATE INDEX IF NOT EXISTS idx_brand_partners_email ON public.brand_partners (email);

-- Enable Row Level Security (Service Role key on Next.js / Worker server retains full insert/read access)
ALTER TABLE public.brand_partners ENABLE ROW LEVEL SECURITY;
