ALTER TABLE public.disc_planos ADD COLUMN aprovado_em timestamptz;
GRANT UPDATE ON public.disc_planos TO authenticated;
CREATE TABLE public.disc_plano_acessos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL DEFAULT auth.uid(), cliente_id text NOT NULL, nome text NOT NULL, destinatario text NOT NULL, token text NOT NULL UNIQUE CHECK(token ~ '^[a-f0-9]{64}$'), expires_at timestamptz NOT NULL, revoked boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(owner_id,cliente_id)
);
COMMENT ON TABLE public.disc_plano_acessos IS 'Private capability links to the latest professionally approved DISC plan; not an email queue or delivery log.';
GRANT SELECT,INSERT,UPDATE,DELETE ON public.disc_plano_acessos TO authenticated;
GRANT ALL ON public.disc_plano_acessos TO service_role;
ALTER TABLE public.disc_plano_acessos ENABLE ROW LEVEL SECURITY;
CREATE POLICY disc_plano_acessos_owner ON public.disc_plano_acessos FOR ALL TO authenticated USING(owner_id=auth.uid() AND public.is_cv_admin(auth.uid())) WITH CHECK(owner_id=auth.uid() AND public.is_cv_admin(auth.uid()) AND EXISTS(SELECT 1 FROM public.disc_planos p WHERE p.owner_id=auth.uid() AND p.cliente_id=disc_plano_acessos.cliente_id));