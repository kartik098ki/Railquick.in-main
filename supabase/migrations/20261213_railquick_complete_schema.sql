-- RailQuick Complete Supabase Schema Migration (Safe / Idempotent)
-- Ensures all 5 submission tables and columns exist on both Primary & Backup Supabase projects.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Waitlist (Homepage Open App modal, Download App, Notify Me — supports email OR +91 phone)
CREATE TABLE IF NOT EXISTS public.waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  city text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.waitlist ADD COLUMN IF NOT EXISTS city text DEFAULT '';

-- 2. Contact Messages (Multi-step Contact RailQuick inbox — supports email OR +91 mobile + Complaint/Order ref)
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  email text NOT NULL,
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Hiring Applications (/hiring)
CREATE TABLE IF NOT EXISTS public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL,
  phone text DEFAULT '',
  role text DEFAULT '',
  linkedin text DEFAULT '',
  why_railquick text DEFAULT '',
  journey text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Vendor Network Applications (/vendor onboarding — supports English & Hindi forms + UPI/Bank details)
CREATE TABLE IF NOT EXISTS public.vendor_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id text,
  name text NOT NULL DEFAULT '',
  owner_name text DEFAULT '',
  shop_name text DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  whatsapp_number text DEFAULT '',
  city text DEFAULT '',
  location_details text DEFAULT '',
  vendor_type text DEFAULT '',
  categories text DEFAULT '',
  fssai_gstin text DEFAULT '',
  payout_details text DEFAULT '',
  is_irctc_tender text DEFAULT 'No',
  details text DEFAULT '',
  language text DEFAULT 'en',
  status text DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS partner_id text;
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS owner_name text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS shop_name text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS whatsapp_number text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS location_details text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS vendor_type text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS categories text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS fssai_gstin text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS payout_details text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS details text DEFAULT '';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS language text DEFAULT 'en';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';

-- 5. Live Train & PNR Availability Alerts (/check-train, /pnr Order Essentials)
CREATE TABLE IF NOT EXISTS public.railquick_train_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mobile_number text NOT NULL,
  email text,
  pnr text,
  train_number text NOT NULL,
  train_name text,
  journey_date date,
  source text DEFAULT 'train_tracking',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security (Service Role key on Next.js / Worker server retains full insert/read access)
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.railquick_train_alerts ENABLE ROW LEVEL SECURITY;
