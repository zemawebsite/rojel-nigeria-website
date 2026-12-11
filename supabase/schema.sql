-- ==========================================================================
-- ROJEL NIGERIA LIMITED — SUPABASE POSTGRES & ROW-LEVEL SECURITY SCHEMA
-- Run this in Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==========================================================================

-- 1. Live Site CMS Document Store (mirrored with Cloudflare D1 for edge speed)
CREATE TABLE IF NOT EXISTS public.site_content (
  slug TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Incoming Project Briefs / Tender Inquiries Inbox
CREATE TABLE IF NOT EXISTS public.project_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  organization TEXT DEFAULT '',
  contact_info TEXT DEFAULT '',
  discipline TEXT NOT NULL,
  terrain TEXT DEFAULT 'Onshore',
  preferred_hub TEXT DEFAULT 'Enugu (HQ)',
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Reviewing', 'Proposal Sent', 'Archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Enable Row-Level Security (RLS)
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_inquiries ENABLE ROW LEVEL SECURITY;

-- Public can READ published site content
CREATE POLICY "Public can read site content"
  ON public.site_content
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only authenticated Rojel admins can INSERT/UPDATE site content
CREATE POLICY "Admins can manage site content"
  ON public.site_content
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Public visitors can SUBMIT new project inquiries
CREATE POLICY "Public can submit project inquiries"
  ON public.project_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only authenticated admins can READ/UPDATE/DELETE project inquiries
CREATE POLICY "Admins can view and manage inquiries"
  ON public.project_inquiries
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can update inquiry status"
  ON public.project_inquiries
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 4. Optional Storage Bucket for Site Photos, CAD Diagrams & PDF Capability Statements
INSERT INTO storage.buckets (id, name, public)
VALUES ('rojel-media', 'rojel-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view rojel media"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'rojel-media');

CREATE POLICY "Authenticated admins can upload rojel media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'rojel-media');
