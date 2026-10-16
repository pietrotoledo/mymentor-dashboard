create or replace function public.is_cv_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = 'admin')
$$;
revoke all on function public.is_cv_admin(uuid) from public, anon;
grant execute on function public.is_cv_admin(uuid) to authenticated;

create table public.disc_convites (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  owner_id uuid not null default auth.uid(),
  cliente_id text not null,
  cliente_nome text not null,
  status text not null default 'pendente' check (status in ('pendente','respondido')),
  respostas jsonb,
  perfil_natural jsonb,
  perfil_adaptado jsonb,
  created_at timestamptz not null default now(),
  respondido_em timestamptz
);
grant select, insert, update, delete on public.disc_convites to authenticated;
grant all on public.disc_convites to service_role;
alter table public.disc_convites enable row level security;
create policy "Admin gerencia convites" on public.disc_convites for all to authenticated
  using (public.is_cv_admin(auth.uid())) with check (public.is_cv_admin(auth.uid()));