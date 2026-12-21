// Serves the original 99Food pages exactly as published (static HTML + original bundles in /public).
const files = import.meta.glob("../mirror/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const pages: Record<string, string> = {};
for (const [path, html] of Object.entries(files)) {
  const name = path.split("/").pop()!.replace(/\.html$/, "");
  pages[name] = html;
}

/** Maps a URL pathname to the stored page name, accepting the old .htm/.html aliases. */
export function resolvePage(pathname: string): string | undefined {
  let p = pathname.replace(/^\/+|\/+$/g, "").replace(/\.html?$/, "");
  if (p === "" || p === "index" || p === "index-1") p = "index";
  return pages[p.replace(/\//g, "_")];
}

export function htmlResponse(pathname: string): Response {
  const html = resolvePage(pathname);
  if (!html) return new Response("Página não encontrada", { status: 404 });
  // Keep the Meta Pixel consistent across every mirrored route without editing
  // dozens of duplicated static HTML snapshots.
  const trackedHtml = html.replaceAll("1799421041386475", "29751386831181330");
  // UTMify Pixel: load the vendor script with the decoded pixel ID on every mirrored page.
  const utmify = '<script>window.pixelId="6b28875bb33607aea0d20381";</script><script src="https://cdn.utmify.com.br/scripts/pixel/pixel.js" async defer></script>';
  const brandedHtml = trackedHtml.replace("</head>", '<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2"><link rel="shortcut icon" href="/favicon.svg?v=2">' + utmify + '</head>');
  return new Response(brandedHtml, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" },
  });
}

const ORIGIN = "https://99food-sigma.vercel.app";

/** Forwards checkout API calls (PIX, status, Meta events) to the original backend. */
export async function proxyApi(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (["/api/cupom", "/api/criar-pix"].includes(url.pathname) || (url.pathname === "/api/status" && request.method === "POST" && (await request.clone().text()).includes('"fruitfy"'))) {
    const { fruitfyApi } = await import("./fruitfy.server");
    return fruitfyApi(request);
  }
  const headers = new Headers();
  const ct = request.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  const ua = request.headers.get("user-agent");
  if (ua) headers.set("user-agent", ua);
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  if (ip) headers.set("x-forwarded-for", ip);
  try {
    const res = await fetch(ORIGIN + url.pathname + url.search, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? null : await request.text(),
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return Response.json({ ok: false, error: "Serviço indisponível" }, { status: 502 });
  }
}
