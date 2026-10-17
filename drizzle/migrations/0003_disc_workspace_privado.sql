CREATE TABLE public.disc_registros (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL DEFAULT auth.uid(), cliente_id text, parent_id uuid REFERENCES public.disc_registros(id), tipo text NOT NULL CHECK(tipo IN ('instrumento','avaliacao','analise','plano','checkin','controle_ia')), conteudo jsonb NOT NULL DEFAULT '{}'::jsonb, revisao integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.disc_registros TO authenticated;
GRANT ALL ON public.disc_registros TO service_role;
ALTER TABLE public.disc_registros ENABLE ROW LEVEL SECURITY;
CREATE POLICY disc_registros_owner ON public.disc_registros FOR ALL TO authenticated USING(owner_id=auth.uid() AND public.is_cv_admin(auth.uid())) WITH CHECK(owner_id=auth.uid() AND public.is_cv_admin(auth.uid()));
CREATE TABLE public.disc_revisoes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), registro_id uuid NOT NULL REFERENCES public.disc_registros(id) ON DELETE CASCADE, owner_id uuid NOT NULL, revisao integer NOT NULL, conteudo jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(registro_id,revisao));
GRANT SELECT ON public.disc_revisoes TO authenticated;
GRANT ALL ON public.disc_revisoes TO service_role;
ALTER TABLE public.disc_revisoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY disc_revisoes_owner ON public.disc_revisoes FOR SELECT TO authenticated USING(owner_id=auth.uid() AND public.is_cv_admin(auth.uid()));
CREATE FUNCTION public.disc_versionar_registro() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF TG_OP='UPDATE' THEN NEW.revisao=OLD.revisao+1; NEW.updated_at=now(); END IF; INSERT INTO public.disc_revisoes(registro_id,owner_id,revisao,conteudo) VALUES(NEW.id,NEW.owner_id,NEW.revisao,NEW.conteudo); RETURN NEW; END $$;
CREATE TRIGGER disc_registro_revisao AFTER INSERT OR UPDATE ON public.disc_registros FOR EACH ROW EXECUTE FUNCTION public.disc_versionar_registro();
CREATE FUNCTION public.disc_incrementar_revisao() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.revisao=OLD.revisao+1; NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER disc_registro_incremento BEFORE UPDATE ON public.disc_registros FOR EACH ROW EXECUTE FUNCTION public.disc_incrementar_revisao();
CREATE TABLE public.disc_acessos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL DEFAULT auth.uid(), avaliacao_id uuid NOT NULL UNIQUE REFERENCES public.disc_registros(id) ON DELETE CASCADE, token text NOT NULL UNIQUE CHECK(token ~ '^[a-f0-9]{64}$'), expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), revoked boolean NOT NULL DEFAULT false);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.disc_acessos TO authenticated;
GRANT ALL ON public.disc_acessos TO service_role;
ALTER TABLE public.disc_acessos ENABLE ROW LEVEL SECURITY;
CREATE POLICY disc_acessos_owner ON public.disc_acessos FOR ALL TO authenticated USING(owner_id=auth.uid() AND public.is_cv_admin(auth.uid())) WITH CHECK(owner_id=auth.uid() AND public.is_cv_admin(auth.uid()) AND EXISTS(SELECT 1 FROM public.disc_registros r WHERE r.id=avaliacao_id AND r.owner_id=auth.uid() AND r.tipo='avaliacao'));
CREATE POLICY disc_documentos_owner ON storage.objects FOR ALL TO authenticated USING(bucket_id='disc-documentos' AND (storage.foldername(name))[1]=auth.uid()::text AND public.is_cv_admin(auth.uid())) WITH CHECK(bucket_id='disc-documentos' AND (storage.foldername(name))[1]=auth.uid()::text AND public.is_cv_admin(auth.uid()));
COMMENT ON TABLE public.disc_registros IS 'Owner-scoped DISC workspace; immutable original results and append-only revisions.';