-- Endurece el portal de licencias (auditoría 2026-12).
--
-- Problema: las políticas de 20261202_licencias.sql daban acceso a CUALQUIER usuario
-- autenticado. Si el registro público de Supabase Auth está activo (viene activo por
-- defecto), cualquiera podía crear una cuenta y, con la anon key (que es pública),
-- leer todas las licencias emitidas (NIT, razón social y el .lic firmado) o insertar filas.
--
-- Solución: solo los usuarios que estén en public.vendedores pueden leer/insertar/actualizar.
--
-- Cómo aplicar:
--   1. SQL Editor del proyecto → pega este archivo y ejecuta.
--   2. Agrega a cada vendedor:  insert into public.vendedores (user_id) values ('<uuid de auth.users>');
--   3. Authentication → Providers → Email: desactiva "Allow new users to sign up".

create table if not exists public.vendedores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  creado_en timestamptz not null default now()
);

alter table public.vendedores enable row level security;

-- Cada vendedor solo puede ver su propia fila (para saber si es vendedor). Nadie la edita
-- desde el cliente: las altas se hacen desde el SQL Editor o con service role.
drop policy if exists "vendedores_select_propio" on public.vendedores;
create policy "vendedores_select_propio"
  on public.vendedores
  for select
  to authenticated
  using (user_id = auth.uid());

create or replace function public.es_vendedor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.vendedores where user_id = auth.uid());
$$;

revoke all on function public.es_vendedor() from public;
grant execute on function public.es_vendedor() to authenticated;

drop policy if exists "licencias_select_autenticados" on public.licencias;
drop policy if exists "licencias_select_vendedores" on public.licencias;
create policy "licencias_select_vendedores"
  on public.licencias
  for select
  to authenticated
  using (public.es_vendedor());

drop policy if exists "licencias_insert_propias" on public.licencias;
create policy "licencias_insert_propias"
  on public.licencias
  for insert
  to authenticated
  with check (public.es_vendedor() and creado_por = auth.uid());

drop policy if exists "licencias_update_propias" on public.licencias;
create policy "licencias_update_propias"
  on public.licencias
  for update
  to authenticated
  using (public.es_vendedor() and creado_por = auth.uid())
  with check (public.es_vendedor() and creado_por = auth.uid());
