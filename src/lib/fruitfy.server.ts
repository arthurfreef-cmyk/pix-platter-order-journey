import { z } from "zod";
import { checkoutQuote, quoteSchema } from "./checkout";

const paymentSchema = quoteSchema.extend({
  amount: z.number().int().positive(),
  customer: z.object({ name: z.string().trim().min(3).max(150), email: z.string().email().max(254), phone: z.string().regex(/^(55)?\d{10,11}$/) }),
  document: z.object({ number: z.string().regex(/^\d{11}$/) }),
});
const statusSchema = z.object({ externalId: z.string().uuid(), paymentProof: z.string().max(300) });
const chargeResponse = z.object({ success: z.literal(true), data: z.object({
  order_id: z.string().uuid(), amount: z.union([z.number().int(), z.string().regex(/^\d+$/).transform(Number)]),
  pix: z.object({ code: z.string().trim().min(1), expires_at: z.string().nullish() }),
}) });
const orderResponse = z.object({ success: z.literal(true), data: z.object({ status: z.string() }) });

function config() {
  const token = process.env["FRUITFY_API_TOKEN"];
  const store = process.env["FRUITFY_STORE_ID"];
  const product = process.env["FRUITFY_PRODUCT_ID"];
  if (!token || !store || !product) throw new Error("Pagamento indisponível. Tente novamente mais tarde.");
  return { token, product, headers: { Authorization: `Bearer ${token}`, "Store-Id": store, "Content-Type": "application/json", Accept: "application/json" } };
}

async function signature(id: string, expires: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode("fruitfy-status:" + id + ":" + expires));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

function cpfValid(cpf: string) {
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  for (let size = 9; size <= 10; size++) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
    if ((sum * 10) % 11 % 10 !== Number(cpf[size])) return false;
  }
  return true;
}

/** Public checkout: validate the catalog and return only this caller's PIX. */
export async function fruitfyApi(request: Request): Promise<Response> {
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
      const res = await fetch("https://api.fruitfy.io/api/pix/charge", {
        method: "POST", headers: cfg.headers, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ name: data.customer.name, email: data.customer.email,
          phone: data.customer.phone.length <= 11 ? `55${data.customer.phone}` : data.customer.phone, cpf: data.document.number,
          items: [{ id: cfg.product, value: quote.amount, quantity: 1 }],
        }),
      });
      if (!res.ok) return reply({ ok: false, error: "A Fruitfy não conseguiu gerar o PIX. Confira os dados e tente novamente." }, 502);
      // A successful charge must not be mistaken for invalid buyer input.
      // The expiration is optional: the copyable code remains usable without it.
      const parsed = chargeResponse.safeParse(await res.json());
      if (!parsed.success) return reply({ ok: false, error: "A Fruitfy não retornou um código PIX válido. Confira a cobrança antes de tentar novamente." }, 502);
      const result = parsed.data.data;
      if (result.amount !== quote.amount) return reply({ ok: false, error: "O pagamento retornou um valor diferente do pedido. Não efetue o pagamento." }, 502);
      const expires = String(Date.now() + 48 * 60 * 60 * 1000);
      return reply({ ok: true, gateway: "fruitfy", transactionId: result.order_id,
        qrCode: result.pix.code, expirationDate: result.pix.expires_at ?? null,
        paymentProof: `${expires}.${await signature(result.order_id, expires, cfg.token)}`,
        amount: quote.amount, discount: quote.discount,
      });
    }
    const data = statusSchema.parse(raw);
    const cfg = config();
    const [expires, proof] = data.paymentProof.split(".");
    if (!expires || !proof || !/^\d+$/.test(expires) || Number(expires) < Date.now() || !/^[a-f0-9]{64}$/.test(proof)
      || !constantTimeEqual(proof, await signature(data.externalId, expires, cfg.token)))
      return reply({ ok: false, error: "Consulta de pagamento não autorizada." }, 403);
    const res = await fetch(`https://api.fruitfy.io/api/order/${data.externalId}`, { headers: cfg.headers, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return reply({ ok: false, error: "Não foi possível consultar o pagamento." }, 502);
    const result = orderResponse.parse(await res.json()).data;
    const status = result.status === "paid" ? "approved" : ["canceled", "failed", "refused", "refunded", "chargeback"].includes(result.status) ? "expired" : "pending";
    return reply({ ok: true, status });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError)
      return reply({ ok: false, error: "Dados do pedido inválidos. Confira a sacola e os dados do comprador." }, 422);
    return reply({ ok: false, error: error instanceof Error && !error.name.includes("Timeout") ? error.message : "O pagamento demorou para responder. Tente novamente." }, 422);
  }
}