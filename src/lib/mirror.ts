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
  const assetNames = ["index-eGRaZPnl", "index-BrTA6lMW", "finalizar-Dj4xbdak", "finalizar-Bx89AX96", "sacola-BT06HchL", "home-refined-video-20260928"];
  let trackedHtml = html.replaceAll("1799421041386475", "29751386831181330");
  // Direct checkout entries must use the same client graph as catalog navigation.
  const checkoutGraph: Record<string, string> = {
    "index-BrTA6lMW": "index-eGRaZPnl", "finalizar-Bx89AX96": "finalizar-Dj4xbdak",
    "app-shell-DBtJhBX1": "app-shell-BRMoH_iH", "cart-store-B6fldx0U": "cart-store-ZGc_HXUj",
    "orders-store-CpYlEnbP": "orders-store-dsGp_RKg", "location-store-cRXIB2tC": "location-store-BT1AKBut",
    "arrow-left-B8EKddT6": "arrow-left-CAlNvzFJ", "map-pin-DO7Jg_zd": "map-pin-DDgBbeh6",
    "chevron-right-eT0XlBIg": "chevron-right-6zMJ1tSA", "search-C3_xMB1z": "search-CdlW-fxW",
    "chevron-down-DkkDkJZT": "chevron-down-CdFT0Heb", "ticket-wBmCRHBu": "ticket-Cq2GevZq",
    "check-B050ywtU": "check-DGL1m40u", "x-DBNtkQX6": "x-C74DebUc",
  };
  for (const [oldName, newName] of Object.entries(checkoutGraph)) trackedHtml = trackedHtml.replaceAll(`${oldName}.js`, `${newName}.js`);
  trackedHtml = trackedHtml.replaceAll("10% OFF no pedido", "R$ 10 OFF no pedido");
  for (const name of assetNames) trackedHtml = trackedHtml.replaceAll(`${name}.js`, `${name}-checkout-${name.startsWith("index-") ? "v5" : name.startsWith("finalizar-") ? "v4" : "v3"}.js`);
  // Force browsers/CDNs to fetch the checkout bundle containing the updated payment CTA.
  trackedHtml = trackedHtml.replaceAll("finalizar-Dj4xbdak-checkout-v4.js", "finalizar-Dj4xbdak-checkout-v4.js?v=20261226-finalizar-pagamento");
  // Apply to every entry into the funnel, before hydration or focus in an input.
  trackedHtml = trackedHtml.replace(/width=device-width, initial-scale=1/g, "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no");
  const checkoutStyles = '<style>html{touch-action:manipulation}input,textarea,select{font-size:16px!important}dialog::backdrop{background:rgba(0,0,0,.6)}dialog{max-width:calc(100vw - 32px)}</style>';
  // UTMify Pixel + UTM capture script: normalize to one copy on every mirrored page.
  const withoutDuplicateUtmScript = trackedHtml.replace(/<script\b(?=[^>]*src=["'][^"']*\/scripts\/utms\/latest\.js[^"']*["'])[^>]*><\/script>/gi, "");
  const utmify = '<script>window.pixelId="6b28875bb33607aea0d20381";</script><script src="https://cdn.utmify.com.br/scripts/pixel/pixel.js" async defer></script><script src="https://cdn.utmify.com.br/scripts/utms/latest.js" data-utmify-prevent-xcod-sck data-utmify-prevent-subids async defer></script>';
  const brandedHtml = withoutDuplicateUtmScript.replace("</head>", '<link rel="icon" type="image/png" href="/favicon-99food.png?v=20261222"><link rel="shortcut icon" type="image/png" href="/favicon-99food.png?v=20261222">' + checkoutStyles + utmify + '</head>');
  return new Response(brandedHtml, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" },
  });
}

const ORIGIN = "https://99food-sigma.vercel.app";

/** Forwards checkout API calls (PIX, status, Meta events) to the original backend. */
export async function proxyApi(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (["/api/cupom", "/api/criar-pix", "/api/status"].includes(url.pathname)) {
    // Existing payments remain queryable; new charges use Mangofy only.
    if (url.pathname === "/api/status" && request.method === "POST") {
      try {
        const body: unknown = await request.clone().json();
        if (body && typeof body === "object" && "gateway" in body && body.gateway === "fruitfy") {
          const { fruitfyApi } = await import("./fruitfy.server");
          return fruitfyApi(request);
        }
        if (body && typeof body === "object" && "gateway" in body && body.gateway === "invictus") {
          const { invictusApi } = await import("./invictus.server");
          return invictusApi(request);
        }
      } catch {
        return Response.json({ ok: false, error: "Dados do pedido inválidos." }, { status: 422 });
      }
    }
    const { mangofyApi } = await import("./mangofy.server");
    return mangofyApi(request);
  }
  const headers = new Headers();
  const ct = request.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  const ua = request.headers.get("user-agent");
  if (ua) headers.set("user-agent", ua);
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  if (ip) headers.set("x-forwarded-for", ip);
  try {
    // Only the original tracking functions retain their serialized RPC contract.
    let upstreamPath = url.pathname;
    if (upstreamPath.startsWith("/api/legacy-server-function/")) {
      const id = upstreamPath.split("/").pop();
      if (!["6058cac28398dbc906430e5b8d4374baf15caf3b17edee33ae1115545519a6f3", "60b45032a423729bdb8d4f639165e9473012e131f12c5814683424572ac07672"].includes(id ?? ""))
        return Response.json({ ok: false, error: "Função não permitida." }, { status: 404 });
      upstreamPath = `/_serverFn/${id}`;
    }
    const res = await fetch(ORIGIN + upstreamPath + url.search, {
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
