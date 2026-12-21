import { afterEach, describe, expect, it, vi } from "vitest";
import { checkoutQuote } from "../lib/checkout";
import { fruitfyApi } from "../lib/fruitfy.server";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("Cupom de R$ 20", () => {
  it("desconta R$ 20 de um pedido de R$ 39,90", () => {
    expect(checkoutQuote({ cart: [{ id: "rb-c1", qty: 1 }], couponApplied: true })).toMatchObject({ amount: 1990, discount: 2000 });
  });
  it("recusa pedidos de até R$ 30", () => {
    expect(() => checkoutQuote({ cart: [{ id: "rb-c2", qty: 1 }], couponApplied: true })).toThrow("acima de R$ 30");
  });
  it("vale para qualquer produto acima de R$ 30, somando a sacola", () => {
    expect(checkoutQuote({ cart: [{ id: "rb-c2", qty: 2 }], couponApplied: true }).amount).toBe(3980);
  });
  it("confere também os produtos das lojas adicionais exibidas na página", () => {
    expect(checkoutQuote({ cart: [{ id: "burgao-da-vila--rb-c1", qty: 1 }], couponApplied: true })).toMatchObject({ subtotal: 3990, amount: 1990, discount: 2000 });
    expect(checkoutQuote({ cart: [{ id: "cortes-da-casa--pc-b1", qty: 1 }], couponApplied: true }).amount).toBe(1690);
  });
  it("remover o cupom restaura o preço integral e não acumula descontos", () => {
    expect(checkoutQuote({ cart: [{ id: "rb-c1", qty: 1 }], couponApplied: false }).amount).toBe(3990);
    expect(checkoutQuote({ cart: [{ id: "rb-c1", qty: 1 }], couponApplied: true, couponCode: "BEMVINDO10" }).discount).toBe(2000);
  });
  it("ignora preços enviados pelo navegador e recusa produtos desconhecidos", () => {
    expect(checkoutQuote({ cart: [{ id: "rb-c1", qty: 2, price: 1 }], couponApplied: true }).amount).toBe(5980);
    expect(() => checkoutQuote({ cart: [{ id: "inventado", qty: 1 }] })).toThrow();
  });
});

describe("Pagamento Fruitfy", () => {
  const payload = { cart: [{ id: "rb-c1", qty: 1 }], couponApplied: true, amount: 1990,
    customer: { name: "Cliente de Teste", email: "teste@example.com", phone: "11999999999" }, document: { number: "01385508248" } };
  const request = (body: unknown) => new Request("http://localhost/api/criar-pix", { method: "POST", body: JSON.stringify(body) });

  it("bloqueia valor adulterado antes de acessar a processadora", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    expect((await fruitfyApi(request({ ...payload, amount: 1 }))).status).toBe(422);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("envia R$ 19,90 com o único ID de produto configurado", async () => {
    vi.stubEnv("FRUITFY_API_TOKEN", "test-secret"); vi.stubEnv("FRUITFY_STORE_ID", "store-test"); vi.stubEnv("FRUITFY_PRODUCT_ID", "product-test");
    const fetcher = vi.fn().mockResolvedValue(Response.json({ success: true, data: { order_id: "a382b222-32cd-4dac-8ec3-242cd7c6d357", amount: 1990, pix: { code: "pix-test", expires_at: "2026-12-22T12:00:00Z" } } }));
    vi.stubGlobal("fetch", fetcher);
    const res = await fruitfyApi(request(payload));
    expect(res.status).toBe(200);
    const body = JSON.parse(String((fetcher.mock.calls[0]?.[1] as RequestInit).body));
    expect(body.items).toEqual([{ id: "product-test", value: 1990, quantity: 1 }]);
    expect(body.phone).toBe("5511999999999");
  });
});
