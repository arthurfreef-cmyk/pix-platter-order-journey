import { z } from "zod";
import { checkoutQuote, quoteSchema } from "./checkout";

const transactionId = z.string().regex(/^[0-9A-HJKMNP-TV-Z]{26}$/);
const paymentSchema = quoteSchema.extend({
  amount: z.number().int().positive(),
  customer: z.object({ name: z.string().trim().min(3).max(150), email: z.string().email().max(254), phone: z.string().regex(/^(55)?\d{10,11}$/) }),
  document: z.object({ number: z.string().regex(/^\d{11}$/) }),
});
const statusSchema = z.object({ gateway: z.literal("invictus"), externalId: transactionId, paymentProof: z.string().max(300) });
// Fields verified against the Seller API's existing transaction detail.
const transactionResponse = z.object({ success: z.literal(true), data: z.object({
  id: transactionId, amount: z.number().int().positive(), status: z.string(),
  pix: z.object({ qr_code: z.string().trim().min(1) }),
}) });
const orderResponse = z.object({ success: z.literal(true), data: z.object({ id: transactionId, status: z.string() }) });
const gatewayUrl = "https://connector-gateway.lovable.dev/udc_invictus_pay";

function config() {
  const connectionKey = process.env["UDC_INVICTUS_PAY_API_KEY"];
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  const signingKey = process.env["PAYMENT_STATUS_SECRET"];
  if (!connectionKey || !gatewayKey || !signingKey) throw new Error("Pagamento indisponível. Tente novamente mais tarde.");
  return { signingKey, headers: { Authorization: `Bearer ${gatewayKey}`, "X-Connection-Api-Key": connectionKey, "Content-Type": "application/json", Accept: "application/json" } };
}

async function signature(id: string, expires: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(`invictus-status:${id}:${expires}`));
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
export async function invictusApi(request: Request): Promise<Response> {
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
      // No offer is required: the documented description item supports dynamic carts.
      // Never retry a charge automatically; the provider may already have created it.
      const res = await fetch(`${gatewayUrl}/transactions`, {
        method: "POST", headers: cfg.headers, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ amount: quote.amount, paymentMethod: "pix",
          customer: { ...data.customer, document: data.document.number },
          items: [{ description: "Pedido de alimentos", quantity: 1, amount: quote.amount }],
          pix: { expirationInSeconds: 1800 },
        }),
      });
      if (!res.ok) return reply({ ok: false, error: res.status === 429 ? "A Invictus Pay está recebendo muitas solicitações. Aguarde antes de tentar novamente." : "A Invictus Pay não conseguiu gerar o PIX. Confira os dados e a cobrança antes de tentar novamente." }, 502);
      const parsed = transactionResponse.safeParse(await res.json());
      if (!parsed.success) return reply({ ok: false, error: "A Invictus Pay não retornou um código PIX válido. Confira a cobrança antes de tentar novamente." }, 502);
      const result = parsed.data.data;
      if (result.amount !== quote.amount) return reply({ ok: false, error: "O pagamento retornou um valor diferente do pedido. Não efetue o pagamento." }, 502);
      const expires = String(Date.now() + 48 * 60 * 60 * 1000);
      return reply({ ok: true, gateway: "invictus", transactionId: result.id,
        qrCode: result.pix.qr_code, expirationDate: null,
        paymentProof: `${expires}.${await signature(result.id, expires, cfg.signingKey)}`,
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
    const res = await fetch(`${gatewayUrl}/transactions/${data.externalId}`, { headers: cfg.headers, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return reply({ ok: false, error: "Não foi possível consultar o pagamento na Invictus Pay." }, 502);
    const parsed = orderResponse.safeParse(await res.json());
    if (!parsed.success || parsed.data.data.id !== data.externalId) return reply({ ok: false, error: "A Invictus Pay retornou uma consulta inválida." }, 502);
    const result = parsed.data.data;
    const status = result.status === "paid" ? "approved" : ["failed", "refused", "expired", "cancelled", "refunded", "in_dispute", "pre_chargeback", "chargeback"].includes(result.status) ? "expired" : "pending";
    return reply({ ok: true, status });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError)
      return reply({ ok: false, error: "Dados do pedido inválidos. Confira a sacola e os dados do comprador." }, 422);
    return reply({ ok: false, error: "Não foi possível concluir a solicitação. Confira a cobrança na Invictus Pay antes de tentar novamente." }, 502);
  }
}