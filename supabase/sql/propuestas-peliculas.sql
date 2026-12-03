create table public.propuestas_peliculas (
  id uuid primary key default gen_random_uuid(),
  id_cliente uuid not null references public.clientes(id) on delete cascade,
  titulo text not null,
  descripcion text not null,
  motivo text not null,
  estado text not null default 'PENDIENTE' check (estado in ('PENDIENTE', 'ACEPTADA', 'RECHAZADA')),
  created_at timestamptz not null default now()
);

create unique index una_propuesta_pendiente_por_cliente
on public.propuestas_peliculas (id_cliente)
where estado = 'PENDIENTE';

alter table public.propuestas_peliculas enable row level security;

grant select, insert on public.propuestas_peliculas to authenticated;
grant update (estado) on public.propuestas_peliculas to authenticated;
grant all on public.propuestas_peliculas to service_role;

create policy "cliente ve sus propuestas"
on public.propuestas_peliculas for select
to authenticated
using (id_cliente = auth.uid());

create policy "cliente propone"
on public.propuestas_peliculas for insert
to authenticated
with check (id_cliente = auth.uid() and estado = 'PENDIENTE');

create policy "admin ve todas las propuestas"
on public.propuestas_peliculas for select
to authenticated
using (rol_actual() = 'ADMINISTRADOR');

create policy "admin resuelve propuestas"
on public.propuestas_peliculas for update
to authenticated
using (rol_actual() = 'ADMINISTRADOR' and estado = 'PENDIENTE')
with check (rol_actual() = 'ADMINISTRADOR' and estado in ('ACEPTADA', 'RECHAZADA'));
