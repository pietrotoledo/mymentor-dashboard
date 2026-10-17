CREATE TABLE public.disc_planos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  cliente_id text not null,
  analise_id text,
  versao integer not null default 1,
  plano jsonb not null,
  created_at timestamptz not null default now()
);
GRANT SELECT, INSERT ON public.disc_planos TO authenticated;
GRANT ALL ON public.disc_planos TO service_role;
ALTER TABLE public.disc_planos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gerencia planos DISC" ON public.disc_planos
  FOR ALL TO authenticated
  USING (public.is_cv_admin(auth.uid()))
  WITH CHECK (public.is_cv_admin(auth.uid()));