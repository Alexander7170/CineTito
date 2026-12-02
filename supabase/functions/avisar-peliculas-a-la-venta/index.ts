import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const responder = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    webpush.setVapidDetails(
      Deno.env.get("VAPID_SUBJECT")!,
      Deno.env.get("VAPID_PUBLIC_KEY")!,
      Deno.env.get("VAPID_PRIVATE_KEY")!,
    );
    return await avisarPeliculasALaVenta();
  } catch (error) {
    console.error(error);
    return responder({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});

async function avisarPeliculasALaVenta(): Promise<Response> {

  const { data: idsPeliculas, error: errorIds } = await supabase.rpc("peliculas_a_notificar");
  if (errorIds) return responder({ error: errorIds.message }, 500);
  if (!idsPeliculas || idsPeliculas.length === 0) return responder({ peliculas: 0, enviados: 0, fallidos: 0 });

  const { data: peliculas, error: errorPeliculas } = await supabase
    .from("peliculas").select("id, nombre").in("id", idsPeliculas);
  if (errorPeliculas) return responder({ error: errorPeliculas.message }, 500);

  const { data: suscripciones, error: errorSuscripciones } = await supabase
    .from("suscripcion_peliculas").select("id_pelicula, id_cliente").in("id_pelicula", idsPeliculas);
  if (errorSuscripciones) return responder({ error: errorSuscripciones.message }, 500);

  const idsClientes = [...new Set(suscripciones.map((s) => s.id_cliente))];
  const { data: dispositivos, error: errorDispositivos } = await supabase
    .from("suscripciones_push").select("id, id_cliente, endpoint, p256dh, auth").in("id_cliente", idsClientes);
  if (errorDispositivos) return responder({ error: errorDispositivos.message }, 500);

  let enviados = 0;
  let fallidos = 0;
  const idsDispositivosVencidos = new Set<string>();

  for (const suscripcion of suscripciones) {

    const pelicula = peliculas.find((p) => p.id === suscripcion.id_pelicula)!;
    const notificacion = JSON.stringify({
      notification: {
        title: "¡Ya están a la venta!",
        body: `Las entradas para ${pelicula.nombre} ya se pueden comprar`,
        icon: "/icons/icon-192x192.png",
        data: {
          onActionClick: {
            default: { operation: "navigateLastFocusedOrOpen", url: `/cliente/pelicula/${pelicula.id}` },
          },
        },
      },
    });

    for (const dispositivo of dispositivos.filter((d) => d.id_cliente === suscripcion.id_cliente)) {
      try {
        await webpush.sendNotification(
          { endpoint: dispositivo.endpoint, keys: { p256dh: dispositivo.p256dh, auth: dispositivo.auth } },
          notificacion,
        );
        enviados++;
      } catch (error) {
        fallidos++;
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) idsDispositivosVencidos.add(dispositivo.id);
      }
    }
  }

  if (idsDispositivosVencidos.size > 0) {
    await supabase.from("suscripciones_push").delete().in("id", [...idsDispositivosVencidos]);
  }

  await supabase.from("suscripcion_peliculas").delete().in("id_pelicula", idsPeliculas);

  return responder({ peliculas: idsPeliculas.length, enviados, fallidos });
}
