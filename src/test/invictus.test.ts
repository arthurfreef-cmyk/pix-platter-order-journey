import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { invictusApi } from "../lib/invictus.server";
import { proxyApi } from "../lib/mirror";

const id = "01M6CBV1J097RHCZFJ0VWZH3TD";
const payload = { cart: [{ id: "rb-c1", qty: 1 }], couponApplied: true, amount: 2990,
  customer: { name: "Cliente de Teste", email: "teste@example.com", phone: "11999999999" }, document: { number: "01385508248" } };
const request = (path: string, body: unknown) => new Request(`http://localhost/api/${path}`, { method: "POST", body: JSON.stringify(body) });
const charge = () => Response.json({ success: true, data: { id, amount: 2990, status: "pending", pix: { qr_code: "pix-test" } } });
beforeEach(() => {
  vi.stubEnv("UDC_INVICTUS_PAY_API_KEY", "test-connection");
  vi.stubEnv("LOVABLE_API_KEY", "test-gateway");
  vi.stubEnv("PAYMENT_STATUS_SECRET", "test-signing");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("PIX Invictus Pay", () => {
  it("envia o total de R$ 29,90 com R$ 10 de cupom e devolve o copia e cola", async () => {
    const fetcher = vi.fn().mockResolvedValue(charge()); vi.stubGlobal("fetch", fetcher);
    const res = await invictusApi(request("criar-pix", payload));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, gateway: "invictus", transactionId: id, qrCode: "pix-test", amount: 2990, discount: 1000 });
    expect(fetcher.mock.calls[0]?.[0]).toBe("https://connector-gateway.lovable.dev/udc_invictus_pay/transactions");
    const options = fetcher.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(options.body))).toEqual({ amount: 2990, paymentMethod: "pix", customer: { ...payload.customer, document: payload.document.number }, items: [{ description: "Pedido de alimentos", quantity: 1, amount: 2990 }], pix: { expirationInSeconds: 1800 } });
  });
  it("recusa valores adulterados e CPF inválido antes de criar cobrança", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    expect((await invictusApi(request("criar-pix", { ...payload, amount: 1 }))).status).toBe(422);
    expect((await invictusApi(request("criar-pix", { ...payload, document: { number: "00000000000" } }))).status).toBe(422);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("não repete cobranças recusadas ou com retorno sem QR", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ success: false }, { status: 422 }))
      .mockResolvedValueOnce(Response.json({ success: true, data: { id, amount: 2990, status: "pending" } }));
    vi.stubGlobal("fetch", fetcher);
    expect((await invictusApi(request("criar-pix", payload))).status).toBe(502);
    expect((await invictusApi(request("criar-pix", payload))).status).toBe(502);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("recusa retorno com valor diferente do pedido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: true, data: { id, amount: 1000, status: "pending", pix: { qr_code: "pix-test" } } })));
    expect((await invictusApi(request("criar-pix", payload))).status).toBe(502);
  });
  it("recusa consulta sem autorização antes de acessar o serviço", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    expect((await invictusApi(request("status", { gateway: "invictus", externalId: id, paymentProof: "invalid" }))).status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each(["pending", "processing", "antifraud", "paid", "failed", "refused", "expired", "cancelled", "refunded", "in_dispute", "pre_chargeback", "chargeback"])("consulta ULID com autorização e trata %s", async status => {
    const fetcher = vi.fn().mockResolvedValueOnce(charge()).mockResolvedValueOnce(Response.json({ success: true, data: { id, status } }));
    vi.stubGlobal("fetch", fetcher);
    const created = await (await invictusApi(request("criar-pix", payload))).json();
    const result = await proxyApi(request("status", { gateway: "invictus", externalId: id, paymentProof: created.paymentProof }));
    expect(await result.json()).toEqual({ ok: true, status: status === "paid" ? "approved" : ["pending", "processing", "antifraud"].includes(status) ? "pending" : "expired" });
    expect(fetcher.mock.calls[1]?.[0]).toBe(`https://connector-gateway.lovable.dev/udc_invictus_pay/transactions/${id}`);
  });
  it("mantém consultas de pagamentos Fruitfy existentes", async () => {
    vi.stubEnv("FRUITFY_API_TOKEN", "test-fruitfy"); vi.stubEnv("FRUITFY_STORE_ID", "test-store"); vi.stubEnv("FRUITFY_PRODUCT_ID", "test-product");
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    const response = await proxyApi(request("status", { gateway: "fruitfy", externalId: "a382b222-32cd-4dac-8ec3-242cd7c6d357", paymentProof: "invalid" }));
    expect(response.status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });
});