create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.lanzar_avisos_de_venta()
returns void
language plpgsql
as $$
begin
  if exists (select 1 from public.peliculas_a_notificar()) then
    perform net.http_post(
      url := 'https://njgenhcenubavbexgyip.supabase.co/functions/v1/avisar-peliculas-a-la-venta',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := jsonb_build_object('idsPeliculas', (select jsonb_agg(p.id) from public.peliculas_a_notificar() as p(id))),
      timeout_milliseconds := 30000
    );
  end if;
end;
$$;

revoke execute on function public.lanzar_avisos_de_venta() from public, anon, authenticated;

select cron.schedule(
  'avisar-peliculas-a-la-venta',
  '*/10 * * * *',
  $$ select public.lanzar_avisos_de_venta(); $$
);
