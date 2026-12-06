CREATE TYPE public.campanha_status AS ENUM ('rascunho','ativa','pausada','encerrada');
CREATE TYPE public.numero_status AS ENUM ('livre','reservado','vendido');

CREATE TABLE public.campanhas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  slug text NOT NULL UNIQUE,
  descricao text NOT NULL DEFAULT '',
  descricao_curta text NOT NULL DEFAULT '',
  regulamento text NOT NULL DEFAULT '',
  imagens text[] NOT NULL DEFAULT '{}',
  premio text NOT NULL DEFAULT '',
  valor_por_numero numeric(10,2),
  total_numeros integer NOT NULL CHECK (total_numeros > 0 AND total_numeros <= 100000),
  status public.campanha_status NOT NULL DEFAULT 'rascunho',
  destaque boolean NOT NULL DEFAULT false,
  data_encerramento timestamptz,
  numero_sorteado integer,
  ganhador_pedido_id uuid,
  criado_em timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.campanhas TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.campanhas TO authenticated;
GRANT ALL ON public.campanhas TO service_role;
ALTER TABLE public.campanhas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publico ve campanhas publicadas" ON public.campanhas FOR SELECT TO anon, authenticated USING (status <> 'rascunho');
CREATE POLICY "Admin ve tudo" ON public.campanhas FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin cria" ON public.campanhas FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin edita" ON public.campanhas FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin exclui" ON public.campanhas FOR DELETE TO authenticated USING (public.is_admin());

CREATE TABLE public.numeros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campanha_id uuid NOT NULL REFERENCES public.campanhas(id) ON DELETE CASCADE,
  numero integer NOT NULL,
  status public.numero_status NOT NULL DEFAULT 'livre',
  pedido_id uuid,
  UNIQUE (campanha_id, numero)
);
CREATE INDEX numeros_campanha_idx ON public.numeros (campanha_id, status);
GRANT SELECT (id, campanha_id, numero, status) ON public.numeros TO anon, authenticated;
GRANT ALL ON public.numeros TO service_role;
ALTER TABLE public.numeros ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publico ve numeros de campanhas publicadas" ON public.numeros FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.campanhas c WHERE c.id = campanha_id AND c.status <> 'rascunho'));

-- Gera a grade automaticamente ao criar a campanha
CREATE OR REPLACE FUNCTION public.gerar_numeros() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.numeros (campanha_id, numero)
  SELECT NEW.id, g FROM generate_series(1, NEW.total_numeros) g ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.gerar_numeros() FROM public, anon, authenticated;
CREATE TRIGGER campanhas_gerar_numeros AFTER INSERT ON public.campanhas FOR EACH ROW EXECUTE FUNCTION public.gerar_numeros();