create or replace function public.peliculas_a_notificar()
returns setof uuid
language sql
stable
as $$
  select distinct p.id
  from public.suscripcion_peliculas sp
  join public.peliculas p on p.id = sp.id_pelicula
  where p.activo
    and (case
           when exists (select 1 from public.pelicula_formatos pf
                        where pf.id_pelicula = p.id and pf.precio_preventa is not null)
           then p.fecha_estreno - interval '7 days'
           else p.fecha_estreno
         end) <= now();
$$;
