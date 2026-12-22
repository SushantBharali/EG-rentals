-- Server-only password store. No anon/authenticated policies or grants.
CREATE TABLE IF NOT EXISTS public.owner_panel_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 password_hash text NOT NULL,
 salt text NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.owner_panel_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.owner_panel_settings FROM anon, authenticated;
