import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { proxyApi } from "../lib/mirror";
import { mangofyPostback } from "../lib/mangofy.server";

const payload = { cart: [{ id: "rb-c1", qty: 1 }], couponApplied: true, amount: 2990,
  customer: { name: "Cliente de Teste", email: "teste@example.com", phone: "11999999999" }, document: { number: "01385508248" } };
const request = (path: string, body: unknown) => new Request(`http://localhost/api/${path}`, { method: "POST", body: JSON.stringify(body) });
const charge = (amount = 2990) => Response.json({ payment_code: "pay-test-1", payment_amount: amount, payment_status: "pending", pix: { pix_qrcode_text: "pix-test" } });
beforeEach(() => {
  vi.stubEnv("MANGOFY_API_KEY", "test-key"); vi.stubEnv("MANGOFY_STORE_CODE", "test-store"); vi.stubEnv("PAYMENT_STATUS_SECRET", "test-signing");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
describe("PIX Mangofy principal", () => {
  it("envia R$ 29,90 com desconto de R$ 10 e retorna código copiável", async () => {
    const fetcher = vi.fn().mockResolvedValue(charge()); vi.stubGlobal("fetch", fetcher);
    const res = await proxyApi(request("criar-pix", payload));
    expect(await res.json()).toMatchObject({ ok: true, gateway: "mangofy", qrCode: "pix-test", transactionId: "pay-test-1", amount: 2990, discount: 1000 });
    expect(fetcher.mock.calls[0]?.[0]).toBe("https://checkout.mangofy.com.br/api/v1/payment");
    const options = fetcher.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(options.body))).toMatchObject({ payment_method: "pix", payment_amount: 2990, items: [{ price: 2990 }], customer: { ip: "127.0.0.1" } });
    expect(options.headers).toMatchObject({ Authorization: "test-key", "Store-Code": "test-store" });
  });
  it("bloqueia valor adulterado e CPF inválido antes de cobrar", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    expect((await proxyApi(request("criar-pix", { ...payload, amount: 1 }))).status).toBe(422);
    expect((await proxyApi(request("criar-pix", { ...payload, document: { number: "00000000000" } }))).status).toBe(422);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("não retorna PIX de valor divergente nem repete cobrança", async () => {
    const fetcher = vi.fn().mockResolvedValue(charge(500)); vi.stubGlobal("fetch", fetcher);
    expect((await proxyApi(request("criar-pix", payload))).status).toBe(502);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("consulta pagamento com autorização e recusa prova falsificada", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(charge()).mockResolvedValueOnce(Response.json({ data: { payment_code: "pay-test-1", payment_status: "approved" } }));
    vi.stubGlobal("fetch", fetcher);
    const created = await (await proxyApi(request("criar-pix", payload))).json();
    const body = { gateway: "mangofy", externalId: created.transactionId, paymentProof: created.paymentProof };
    expect(await (await proxyApi(request("status", body))).json()).toEqual({ ok: true, status: "approved" });
    expect((await proxyApi(request("status", { ...body, paymentProof: "invalid" }))).status).toBe(403);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("recusa postback sem autenticação", async () => {
    expect((await mangofyPostback(new Request("http://localhost/api/public/mangofy", { method: "POST" }))).status).toBe(403);
  });
});