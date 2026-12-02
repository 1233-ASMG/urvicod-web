-- Portal de licencias DalmatianCount MYR (Supabase compartido con el proyecto Dalmata).
-- Cómo aplicar:
--   1. Abre el SQL Editor del proyecto https://wvxzlmnnmqboavxhppml.supabase.co
--   2. Pega este archivo completo y ejecuta.
--   3. En Authentication → Users, invita/crea las cuentas de vendedores (email + contraseña).
--   4. No habilites registro público si el portal es solo interno.
--
-- RLS: usuarios autenticados pueden leer todas las filas (equipo vendedor pequeño)
-- e insertar/actualizar solo las propias (creado_por = auth.uid()).
-- Para un rol admin más fino, añade una tabla `vendedores` o claims JWT más adelante.

create extension if not exists "pgcrypto";

create table if not exists public.licencias (
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  nit text not null,
  razon_social text not null,
  equipo_id text not null,
  cupo_usuarios integer not null check (cupo_usuarios >= 1),
  actualizaciones_hasta date not null,
  contenido_lic text not null,
  estado text not null default 'activa' check (estado in ('activa', 'revocada')),
  creado_por uuid not null references auth.users (id) on delete restrict
);

create index if not exists licencias_creado_en_idx on public.licencias (creado_en desc);
create index if not exists licencias_nit_idx on public.licencias (nit);
create index if not exists licencias_equipo_id_idx on public.licencias (equipo_id);
create index if not exists licencias_razon_social_idx on public.licencias (razon_social);

alter table public.licencias enable row level security;

-- Lectura: cualquier vendedor autenticado ve el historial completo del equipo.
drop policy if exists "licencias_select_autenticados" on public.licencias;
create policy "licencias_select_autenticados"
  on public.licencias
  for select
  to authenticated
  using (true);

-- Alta: solo con su propio uid.
drop policy if exists "licencias_insert_propias" on public.licencias;
create policy "licencias_insert_propias"
  on public.licencias
  for insert
  to authenticated
  with check (creado_por = auth.uid());

-- Actualización (p. ej. marcar revocada): solo el emisor de la fila.
drop policy if exists "licencias_update_propias" on public.licencias;
create policy "licencias_update_propias"
  on public.licencias
  for update
  to authenticated
  using (creado_por = auth.uid())
  with check (creado_por = auth.uid());

-- Sin DELETE desde el cliente: el historial se conserva.
-- El service role (solo servidor) puede operar sin RLS si hace falta soporte.

comment on table public.licencias is
  'Licencias .lic emitidas por el portal URVICOD. La verificación offline del escritorio no consulta esta tabla.';
