import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

// Execute the real compiled click handler, not a duplicate of its logic.
for (const name of ["finalizar-Dj4xbdak", "finalizar-Bx89AX96"]) {
  const source = readFileSync(`public/assets/${name}-checkout-v4.js`, "utf8");
  const end = source.indexOf('children: "Salvar endereço"');
  const start = source.lastIndexOf("onClick: () => {", end);
  const handler = source.slice(start + "onClick: ".length, source.indexOf("},\n                className:", start) + 1);
  const createHandler = new Function("J", "h", "d", "f", "m", "deliveryCity", "deliveryState", "D", "V", "N", "he", "Qe", "S", "H", `return (${handler});`) as (...args: unknown[]) => () => void;
  describe(`Endereço de entrega: ${name}`, () => {
    it("abre quem receberá diretamente após salvar endereço válido", () => {
      const save = vi.fn(), closeAddress = vi.fn(), openRecipient = vi.fn();
      createHandler("01001000", "ok", "Praça da Sé", "123", "Sé", "São Paulo", "SP", null, "", "01001-000", vi.fn(), save, closeAddress, openRecipient)();
      expect(save).toHaveBeenCalledWith("Praça da Sé, 123 - Sé - CEP 01001-000");
      expect(closeAddress).toHaveBeenCalledWith(false);
      expect(openRecipient).toHaveBeenCalledWith(true);
    });
    it("não avança sem CEP válido", () => {
      const openRecipient = vi.fn(), save = vi.fn();
      createHandler("", "idle", "", "", "", "", "", null, "", "", vi.fn(), save, vi.fn(), openRecipient)();
      expect(save).not.toHaveBeenCalled();
      expect(openRecipient).not.toHaveBeenCalled();
    });
  });
}
