-- Crescimento de Verdade: base aditiva para migração dos registros locais.
-- Pré-condições: auth.users(id uuid), auth.uid() e public.user_roles(user_id, role)
-- já existentes; roles anon/authenticated já provisionados pelo Supabase.
-- Executar futuramente como proprietário autorizado das migrações. Este arquivo
-- não concede administradores, não importa dados e não altera tabelas existentes.
-- IDs locais são preservados literalmente, sem normalização de espaços.
-- cv_clientes contém somente cadastro mínimo: não adicionar notas/snapshot privados
-- ali, pois o cliente vinculado pode ler sua linha. Informações internas ficam nas
-- tabelas com políticas exclusivas de administrador e nunca são liberadas por join.
-- O portal lê apenas cópias publicadas em cv_portal_documentos; publicar um documento
-- exige revisão do conteúdo pelo mentor. Nenhum laudo/contrato é publicado por padrão.
-- Sem preços, pesos DISC, frequência de encontros ou modelo jurídico presumidos.
-- Superusuários/proprietários autorizados continuam sujeitos ao modelo nativo de
-- privilégios do PostgreSQL; nunca distribuir suas credenciais ao navegador.

begin;

create schema private_cv;
revoke all on schema private_cv from public, anon, authenticated;
grant usage on schema private_cv to authenticated;

create function private_cv.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from public.user_roles as r
    where r.user_id = auth.uid() and r.role = 'admin'
  );
$$;
revoke all on function private_cv.is_admin() from public, anon, authenticated;
grant execute on function private_cv.is_admin() to authenticated;

create function private_cv.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function private_cv.touch_updated_at() from public, anon, authenticated;
grant execute on function private_cv.touch_updated_at() to authenticated;

create table public.cv_clientes (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  auth_user_id uuid references auth.users(id) on delete set null,
  nome text not null check (length(btrim(nome)) > 0),
  email text,
  telefone text,
  empresa text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id)
);
create index cv_clientes_auth_user_idx on public.cv_clientes(auth_user_id)
  where auth_user_id is not null;
comment on table public.cv_clientes is
  'Cadastro mínimo visível ao próprio cliente vinculado. Não armazenar notas ou payloads internos aqui.';

create table public.cv_cliente_detalhes (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  objetivo text,
  plano text check (plano in ('Essencial', 'Avançado', 'Premium')),
  valor_mensal numeric(14,2) check (valor_mensal >= 0 and valor_mensal <> 'NaN'::numeric),
  inicio date,
  status text check (status in ('ativo', 'pausado', 'concluido')),
  fase integer check (fase between 1 and 5),
  sessoes_contratadas integer check (sessoes_contratadas >= 0),
  snapshot jsonb not null default '{}'::jsonb check (jsonb_typeof(snapshot) = 'object'),
  detalhes jsonb not null default '{}'::jsonb check (jsonb_typeof(detalhes) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, cliente_id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict
);
comment on table public.cv_cliente_detalhes is
  'Admin-only: objetivo, condições de mentoria e snapshot legado completo; não exposto ao portal.';

create table public.cv_leads (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text,
  nome text not null check (length(btrim(nome)) > 0),
  empresa text,
  email text,
  telefone text,
  origem text,
  etapa text not null default 'novo'
    check (etapa in ('novo', 'contato', 'diagnostico', 'proposta', 'ganho', 'perdido')),
  valor_potencial numeric(14,2) check (valor_potencial >= 0 and valor_potencial <> 'NaN'::numeric),
  ultimo_contato date,
  observacao text,
  dados_internos jsonb not null default '{}'::jsonb
    check (jsonb_typeof(dados_internos) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict
);
create index cv_leads_cliente_idx on public.cv_leads(owner_id, cliente_id);
create index cv_leads_etapa_idx on public.cv_leads(owner_id, etapa);

create table public.cv_sessoes (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  data timestamptz not null,
  duracao integer check (duracao > 0),
  tema text,
  status text not null default 'agendada' check (status in ('agendada', 'realizada', 'cancelada')),
  notas text,
  dados_internos jsonb not null default '{}'::jsonb
    check (jsonb_typeof(dados_internos) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  unique (owner_id, cliente_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict
);
create index cv_sessoes_cliente_data_idx on public.cv_sessoes(owner_id, cliente_id, data);

create table public.cv_disc_avaliacoes (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  data timestamptz not null,
  origem text,
  perfil_natural jsonb not null check (jsonb_typeof(perfil_natural) = 'object'),
  perfil_adaptado jsonb not null check (jsonb_typeof(perfil_adaptado) = 'object'),
  payload_original jsonb not null check (jsonb_typeof(payload_original) = 'object'),
  respostas jsonb not null default '[]'::jsonb check (jsonb_typeof(respostas) = 'array'),
  leitura jsonb not null default '{}'::jsonb check (jsonb_typeof(leitura) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict
);
create index cv_disc_avaliacoes_cliente_data_idx on public.cv_disc_avaliacoes(owner_id, cliente_id, data);
comment on column public.cv_disc_avaliacoes.payload_original is
  'Laudo original sem transformação. Escalas e pesos dependem do fornecedor confirmado.';
comment on column public.cv_disc_avaliacoes.leitura is
  'Interpretação interna separada do laudo. Não deve substituir natural/adaptado ou payload_original.';

create table public.cv_acoes (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  sessao_id text,
  titulo text not null check (length(btrim(titulo)) > 0),
  descricao text,
  responsavel text,
  prazo date,
  status text not null default 'pendente' check (status in ('pendente', 'em_andamento', 'concluida', 'cancelada')),
  evidencia jsonb not null default '{}'::jsonb check (jsonb_typeof(evidencia) = 'object'),
  revisao jsonb not null default '{}'::jsonb check (jsonb_typeof(revisao) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict,
  foreign key (owner_id, cliente_id, sessao_id) references public.cv_sessoes(owner_id, cliente_id, id) on delete restrict
);
create index cv_acoes_cliente_idx on public.cv_acoes(owner_id, cliente_id);
create index cv_acoes_sessao_idx on public.cv_acoes(owner_id, cliente_id, sessao_id);
create index cv_acoes_status_prazo_idx on public.cv_acoes(owner_id, status, prazo);

create table public.cv_propostas (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  escopo text,
  encontros integer check (encontros > 0),
  frequencia text,
  valor numeric(14,2) check (valor >= 0 and valor <> 'NaN'::numeric),
  pagamento text,
  status text not null default 'rascunho' check (status in ('rascunho', 'enviada', 'aceita', 'recusada', 'cancelada')),
  dados_internos jsonb not null default '{}'::jsonb check (jsonb_typeof(dados_internos) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  unique (owner_id, cliente_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict
);
create index cv_propostas_cliente_idx on public.cv_propostas(owner_id, cliente_id);
create index cv_propostas_status_idx on public.cv_propostas(owner_id, status);

create table public.cv_contratos (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  proposta_id text,
  titulo text,
  status text not null default 'rascunho'
    check (status in ('rascunho', 'em_revisao', 'aguardando_assinatura', 'assinado', 'cancelado')),
  conteudo jsonb not null default '{}'::jsonb check (jsonb_typeof(conteudo) = 'object'),
  assinatura jsonb not null default '{}'::jsonb check (jsonb_typeof(assinatura) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict,
  foreign key (owner_id, cliente_id, proposta_id) references public.cv_propostas(owner_id, cliente_id, id) on delete restrict
);
create index cv_contratos_cliente_idx on public.cv_contratos(owner_id, cliente_id);
create index cv_contratos_proposta_idx on public.cv_contratos(owner_id, cliente_id, proposta_id);
comment on table public.cv_contratos is
  'Rascunhos internos; modelo jurídico e fornecedor de assinatura ainda dependem de aprovação.';

create table public.cv_portal_documentos (
  id text not null check (length(btrim(id)) > 0),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  cliente_id text not null,
  titulo text not null check (length(btrim(titulo)) > 0),
  tipo text not null check (tipo in ('disc', 'plano', 'contrato', 'proposta', 'encontro', 'outro')),
  conteudo jsonb not null default '{}'::jsonb check (jsonb_typeof(conteudo) = 'object'),
  publicado boolean not null default false,
  publicado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id),
  foreign key (owner_id, cliente_id) references public.cv_clientes(owner_id, id) on delete restrict,
  check (not publicado or publicado_em is not null)
);
create index cv_portal_documentos_cliente_idx on public.cv_portal_documentos(owner_id, cliente_id);
create index cv_portal_documentos_publicados_idx on public.cv_portal_documentos(owner_id, cliente_id, publicado_em)
  where publicado;
comment on table public.cv_portal_documentos is
  'Somente conteúdo escolhido para liberação; não copiar snapshots ou notas privadas do mentor.';

-- Revoga inclusive grants de criação que possam vir de default privileges do ambiente.
-- A política de todas as mutações exige simultaneamente dono e administrador.
-- Nenhuma política de cliente permite INSERT/UPDATE/DELETE, inclusive auth_user_id.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'cv_clientes', 'cv_cliente_detalhes', 'cv_leads', 'cv_sessoes', 'cv_disc_avaliacoes',
    'cv_acoes', 'cv_propostas', 'cv_contratos', 'cv_portal_documentos'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('alter table public.%I force row level security', table_name);
    execute format('revoke all on table public.%I from public, anon, authenticated', table_name);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', table_name);
    execute format(
      'create policy cv_admin_select on public.%I for select to authenticated using (owner_id = (select auth.uid()) and (select private_cv.is_admin()))',
      table_name
    );
    execute format(
      'create policy cv_admin_insert on public.%I for insert to authenticated with check (owner_id = (select auth.uid()) and (select private_cv.is_admin()))',
      table_name
    );
    execute format(
      'create policy cv_admin_update on public.%I for update to authenticated using (owner_id = (select auth.uid()) and (select private_cv.is_admin())) with check (owner_id = (select auth.uid()) and (select private_cv.is_admin()))',
      table_name
    );
    execute format(
      'create policy cv_admin_delete on public.%I for delete to authenticated using (owner_id = (select auth.uid()) and (select private_cv.is_admin()))',
      table_name
    );
    execute format(
      'create trigger cv_updated_at before update on public.%I for each row execute function private_cv.touch_updated_at()',
      table_name
    );
  end loop;
end;
$$;

create policy cv_cliente_cadastro_select on public.cv_clientes
  for select to authenticated
  using (auth_user_id = (select auth.uid()));

create policy cv_cliente_documento_select on public.cv_portal_documentos
  for select to authenticated
  using (
    publicado
    and exists (
      select 1 from public.cv_clientes as c
      where c.owner_id = cv_portal_documentos.owner_id
        and c.id = cv_portal_documentos.cliente_id
        and c.auth_user_id = (select auth.uid())
    )
  );

commit;
