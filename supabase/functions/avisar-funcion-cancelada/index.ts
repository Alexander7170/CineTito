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
    const { idFuncion, idsClientes } = await req.json();
    return await avisarFuncionCancelada(idFuncion, idsClientes);
  } catch (error) {
    console.error(error);
    return responder({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});

async function avisarFuncionCancelada(idFuncion: string, idsClientes: string[]): Promise<Response> {

  if (!idFuncion || !Array.isArray(idsClientes) || idsClientes.length === 0) {
    return responder({ enviados: 0, fallidos: 0 });
  }

  const { data: funcion, error: errorFuncion } = await supabase
    .from("funciones").select("id, fecha_inicio, cancelada, pelicula:peliculas(nombre)")
    .eq("id", idFuncion).maybeSingle();
  if (errorFuncion) return responder({ error: errorFuncion.message }, 500);
  if (!funcion || !funcion.cancelada) return responder({ error: "La función no está cancelada" }, 400);

  const { data: compras, error: errorCompras } = await supabase
    .from("compras").select("id_cliente, entradas!inner(id_funcion)")
    .eq("entradas.id_funcion", idFuncion).in("id_cliente", idsClientes);
  if (errorCompras) return responder({ error: errorCompras.message }, 500);

  const idsClientesAfectados = [...new Set(compras.map((c) => c.id_cliente))];
  if (idsClientesAfectados.length === 0) return responder({ enviados: 0, fallidos: 0 });

  const { data: dispositivos, error: errorDispositivos } = await supabase
    .from("suscripciones_push").select("id, endpoint, p256dh, auth").in("id_cliente", idsClientesAfectados);
  if (errorDispositivos) return responder({ error: errorDispositivos.message }, 500);

  const pelicula = funcion.pelicula as unknown as { nombre: string };
  const fecha = new Date(funcion.fecha_inicio).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });

  const notificacion = JSON.stringify({
    notification: {
      title: "Se canceló tu función",
      body: `La función de ${pelicula.nombre} del ${fecha} fue cancelada. Te acreditamos el total para que elijas otra función.`,
      icon: "/icons/icon-192x192.png",
      data: {
        onActionClick: {
          default: { operation: "navigateLastFocusedOrOpen", url: "/cliente/mis-compras" },
        },
      },
    },
  });

  let enviados = 0;
  let fallidos = 0;
  const idsDispositivosVencidos: string[] = [];

  for (const dispositivo of dispositivos) {
    try {
      await webpush.sendNotification(
        { endpoint: dispositivo.endpoint, keys: { p256dh: dispositivo.p256dh, auth: dispositivo.auth } },
        notificacion,
      );
      enviados++;
    } catch (error) {
      fallidos++;
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) idsDispositivosVencidos.push(dispositivo.id);
    }
  }

  if (idsDispositivosVencidos.length > 0) {
    await supabase.from("suscripciones_push").delete().in("id", idsDispositivosVencidos);
  }

  return responder({ enviados, fallidos });
}
