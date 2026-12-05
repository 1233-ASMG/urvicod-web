-- Portal de licencias: soporte para SmartParking además de DalmatianCount MYR.
--
-- Cómo aplicar: SQL Editor del proyecto → pega este archivo y ejecuta
-- (después de 20261202_licencias.sql y 20261204_licencias_vendedores.sql).
--
-- Cambios:
--   - producto: 'dalmata' (por defecto, filas existentes) o 'smartparking'.
--   - equipo_id puede ir vacío: una licencia SmartParking puede no atarse a un PC.
--   - actualizaciones_hasta solo aplica a Dalmata; SmartParking usa version_max
--     y una fecha de vencimiento opcional (vence_el).

alter table public.licencias
  add column if not exists producto text not null default 'dalmata';

alter table public.licencias
  drop constraint if exists licencias_producto_check;
alter table public.licencias
  add constraint licencias_producto_check check (producto in ('dalmata', 'smartparking'));

alter table public.licencias add column if not exists version_max integer;
alter table public.licencias add column if not exists vence_el date;
alter table public.licencias add column if not exists email_cliente text;

alter table public.licencias alter column equipo_id drop not null;
alter table public.licencias alter column actualizaciones_hasta drop not null;

-- Cada producto exige sus propios campos.
alter table public.licencias
  drop constraint if exists licencias_campos_por_producto;
alter table public.licencias
  add constraint licencias_campos_por_producto check (
    (producto = 'dalmata' and equipo_id is not null and actualizaciones_hasta is not null)
    or (producto = 'smartparking' and version_max is not null and version_max >= 1)
  );

create index if not exists licencias_producto_idx on public.licencias (producto);
