import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

// Load the actual static browser helper; these files are served verbatim.
const source = readFileSync("public/assets/payment-status-v4.js", "utf8").replace("export async function", "async function");
const paymentStatus = new Function(`${source}; return paymentStatus;`)() as (input: { data: Record<string, unknown> }) => Promise<unknown>;
afterEach(() => vi.unstubAllGlobals());
describe("Consulta automática de PIX", () => {
  it("consulta a API local com a autorização do pagamento", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ ok: true, status: "pending" }));
    vi.stubGlobal("fetch", fetcher);
    await expect(paymentStatus({ data: { id: "order", gateway: "fruitfy", paymentProof: "proof" } })).resolves.toEqual({ ok: true, status: "pending" });
    expect(fetcher.mock.calls[0]?.[0]).toBe("/api/status");
    expect(JSON.parse(fetcher.mock.calls[0]?.[1].body)).toMatchObject({ externalId: "order", paymentProof: "proof", gateway: "fruitfy" });
  });
  it("não consulta nem aprova um PIX Fruitfy sem autorização", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    await expect(paymentStatus({ data: { id: "order", gateway: "fruitfy" } })).resolves.toMatchObject({ ok: false });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("consulta um PIX Invictus com ULID e autorização", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ ok: true, status: "approved" }));
    vi.stubGlobal("fetch", fetcher);
    await expect(paymentStatus({ data: { id: "01M6CBV1J097RHCZFJ0VWZH3TD", gateway: "invictus", paymentProof: "proof" } })).resolves.toEqual({ ok: true, status: "approved" });
    expect(JSON.parse(fetcher.mock.calls[0]?.[1].body)).toMatchObject({ externalId: "01M6CBV1J097RHCZFJ0VWZH3TD", gateway: "invictus", paymentProof: "proof" });
  });
  it("não consulta um PIX Invictus sem autorização", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    await expect(paymentStatus({ data: { id: "01M6CBV1J097RHCZFJ0VWZH3TD", gateway: "invictus" } })).resolves.toMatchObject({ ok: false });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
