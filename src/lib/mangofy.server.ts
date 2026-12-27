import { z } from "zod";
import { checkoutQuote, quoteSchema } from "./checkout";

const transactionId = z.string().regex(/^[A-Za-z0-9_-]{1,150}$/);
const paymentSchema = quoteSchema.extend({
  amount: z.number().int().positive(),
  customer: z.object({ name: z.string().trim().min(3).max(150), email: z.string().email().max(254), phone: z.string().regex(/^(55)?\d{10,11}$/) }),
  document: z.object({ number: z.string().regex(/^\d{11}$/) }),
});
const statusSchema = z.object({ gateway: z.literal("mangofy"), externalId: transactionId, paymentProof: z.string().max(300) });
const transactionResponse = z.object({
  payment_code: transactionId, payment_amount: z.number().int().positive(), payment_status: z.string(),
  pix: z.object({ pix_qrcode_text: z.string().trim().min(1), pix_qrcode_image: z.string().optional(), pix_expires_at: z.string().nullish() }),
});
const orderDetails = z.object({ payment_code: transactionId, payment_status: z.string() });
const orderResponse = z.union([orderDetails, z.object({ data: orderDetails }).transform(result => result.data)]);
const gatewayUrl = "https://checkout.mangofy.com.br/api/v1/payment";

function config() {
  const token = process.env["MANGOFY_API_KEY"];
  const store = process.env["MANGOFY_STORE_CODE"];
  const signingKey = process.env["PAYMENT_STATUS_SECRET"];
  if (!token || !store || !signingKey) throw new Error("Pagamento indisponível. Tente novamente mais tarde.");
  return { signingKey, headers: { Authorization: token, "Store-Code": store, "Content-Type": "application/json", Accept: "application/json" } };
}

async function signature(id: string, expires: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(`mangofy-status:${id}:${expires}`));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

function cpfValid(cpf: string): boolean {
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  for (let size = 9; size <= 10; size++) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
    if ((sum * 10) % 11 % 10 !== Number(cpf[size])) return false;
  }
  return true;
}

/** Keep the browser's PIX contract; charge only the server-calculated catalog total. */
export async function mangofyApi(request: Request): Promise<Response> {
  const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
  try {
    if (request.method !== "POST") return reply({ ok: false, error: "Método não permitido." }, 405);
    const raw: unknown = await request.json();
    const path = new URL(request.url).pathname;
    if (path === "/api/cupom") return reply({ ok: true, ...checkoutQuote(raw) });
    if (path === "/api/criar-pix") {
      const data = paymentSchema.parse(raw);
      const quote = checkoutQuote(data);
      if (data.amount !== quote.amount) return reply({ ok: false, error: "O valor do pedido mudou. Confira o cupom e tente novamente." }, 422);
      if (!cpfValid(data.document.number)) return reply({ ok: false, error: "Informe um CPF válido." }, 422);
      const cfg = config();
      if (quote.amount < 500 || quote.amount > 200000) return reply({ ok: false, error: "A Mangofy aceita pedidos entre R$ 5 e R$ 2.000." }, 422);
      const externalCode = crypto.randomUUID();
      const callbackToken = await signature("postback", "0", cfg.signingKey);
      // Never retry a charge automatically: the provider may already have created it.
      const res = await fetch(gatewayUrl, {
        method: "POST", headers: cfg.headers, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ external_code: externalCode, payment_method: "pix", payment_format: "regular", installments: 1,
          payment_amount: quote.amount, shipping_amount: 0,
          postback_url: `https://project--91eff7f5-ab46-435f-b2d9-36130613cb3a.lovable.app/api/public/mangofy?token=${callbackToken}`,
          customer: { ...data.customer, document: data.document.number,
            ip: z.string().ip().safeParse(request.headers.get("cf-connecting-ip")).success
              ? request.headers.get("cf-connecting-ip") : "127.0.0.1",
            phone: data.customer.phone.length <= 11 ? `55${data.customer.phone}` : data.customer.phone },
          items: [{ code: externalCode, name: "Pedido de alimentos", quantity: 1, price: quote.amount }],
          pix: { expires_in_days: 10 / 1440 },
        }),
      });
      if (!res.ok) {
        // Do not expose the upstream body: it may contain buyer details.
        const failure: unknown = await res.json().catch(() => null);
        const validation = z.object({ errors: z.record(z.array(z.string())) }).safeParse(failure);
        const fields = validation.success ? Object.keys(validation.data.errors).filter(field => /^[a-z_.]+$/.test(field)) : [];
        console.error("Mangofy creation failed", res.status, fields);
        return reply({ ok: false, error: res.status === 401 || res.status === 403
          ? "A Mangofy recusou as credenciais. Confira a API Key e o Store Code."
          : fields.length ? `A Mangofy recusou os dados: ${fields.join(", ")}. Confira antes de tentar novamente.`
          : "A Mangofy não conseguiu gerar o PIX. Confira a cobrança antes de tentar novamente.", providerStatus: res.status }, 502);
      }
      const parsed = transactionResponse.safeParse(await res.json());
      if (!parsed.success) return reply({ ok: false, error: "A Mangofy não retornou um código PIX válido. Confira a cobrança antes de tentar novamente." }, 502);
      const result = parsed.data;
      if (result.payment_amount !== quote.amount) return reply({ ok: false, error: "O pagamento retornou um valor diferente do pedido. Não efetue o pagamento." }, 502);
      if (!["pending", "in_process", "approved"].includes(result.payment_status)) return reply({ ok: false, error: "A Mangofy não liberou este pagamento. Confira a cobrança antes de tentar novamente." }, 502);
      const expires = String(Date.now() + 48 * 60 * 60 * 1000);
      return reply({ ok: true, gateway: "mangofy", transactionId: result.payment_code,
        qrCode: result.pix.pix_qrcode_text, qrCodeBase64: result.pix.pix_qrcode_image ?? null, expirationDate: result.pix.pix_expires_at ?? null,
        paymentProof: `${expires}.${await signature(result.payment_code, expires, cfg.signingKey)}`,
        amount: quote.amount, discount: quote.discount,
      });
    }
    if (path !== "/api/status") return reply({ ok: false, error: "Página não encontrada." }, 404);
    const data = statusSchema.parse(raw);
    const cfg = config();
    const [expires, proof] = data.paymentProof.split(".");
    if (!expires || !proof || !/^\d+$/.test(expires) || Number(expires) < Date.now() || !/^[a-f0-9]{64}$/.test(proof)
      || !constantTimeEqual(proof, await signature(data.externalId, expires, cfg.signingKey)))
      return reply({ ok: false, error: "Consulta de pagamento não autorizada." }, 403);
    const res = await fetch(`${gatewayUrl}/${encodeURIComponent(data.externalId)}`, { headers: cfg.headers, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return reply({ ok: false, error: "Não foi possível consultar o pagamento na Mangofy." }, 502);
    const parsed = orderResponse.safeParse(await res.json());
    if (!parsed.success || parsed.data.payment_code !== data.externalId) return reply({ ok: false, error: "A Mangofy retornou uma consulta inválida." }, 502);
    const result = parsed.data;
    const status = result.payment_status === "approved" ? "approved" : ["refused", "expired", "canceled", "canceled_antifraud", "refunded", "partial_refunded", "charge_back"].includes(result.payment_status) ? "expired" : "pending";
    return reply({ ok: true, status });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError)
      return reply({ ok: false, error: "Dados do pedido inválidos. Confira a sacola e os dados do comprador." }, 422);
    return reply({ ok: false, error: "Não foi possível concluir a solicitação. Confira a cobrança na Mangofy antes de tentar novamente." }, 502);
  }
}
/** Authenticate delivery, but never trust webhook contents to mark orders paid.
 * Browser status polling always rechecks the payment directly with Mangofy. */
export async function mangofyPostback(request: Request): Promise<Response> {
  const secret = process.env["PAYMENT_STATUS_SECRET"];
  if (!secret) return new Response(null, { status: 503 });
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!constantTimeEqual(token, await signature("postback", "0", secret))) return new Response(null, { status: 403 });
  return new Response(null, { status: 204 });
}
