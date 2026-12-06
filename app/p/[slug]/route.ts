import { SITES } from "../../data";
import { destination } from "../destination";

export const dynamic = "force-dynamic";
const hosts = new Set([...SITES.map(site => site.domain), "www.ine.es"]);
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

function failure(status: 404 | 503) {
  const message = status === 404 ? "Este enlace no existe." : "No podemos abrir el enlace ahora. Vuelve a intentarlo en unos minutos.";
  return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cifras de España</title><main><h1>' + message + '</h1><a href="/">Ir a Cifras de España</a></main></html>', {
    status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8", ...(status === 503 ? { "Retry-After": "60" } : {}) },
  });
}

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (slug.length > 160 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return failure(404);
  const base = process.env.CIFRAS_SUPABASE_URL;
  const key = process.env.CIFRAS_SUPABASE_ANON_KEY;
  if (!base || !key) return failure(503);
  try {
    const response = await fetch(base + "/rest/v1/rpc/cifrasde_resolve_link", {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ link_slug: slug }),
    });
    if (!response.ok) return failure(503);
    const rows = await response.json();
    if (!Array.isArray(rows)) return failure(503);
    if (!rows.length) return failure(404);
    const url = destination(rows[0], slug, request, hosts);
    if (!url) return failure(503);
    return new Response(null, { status: 302, headers: { ...headers, Location: url.href } });
  } catch {
    return failure(503);
  }
}

export const HEAD = GET;
