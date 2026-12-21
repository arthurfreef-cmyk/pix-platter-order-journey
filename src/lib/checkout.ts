import { z } from "zod";
import prices from "./catalog-prices.json";

export const couponSchema = z.enum(["BEMVINDO10"]);
export const quoteSchema = z.object({
  cart: z.array(z.object({ id: z.string().min(1), qty: z.number().int().min(1).max(100) })).min(1).max(100),
  couponApplied: z.boolean().optional(),
  couponCode: couponSchema.nullish(),
});

/** Use catalog cents, never a price or discount supplied by the browser. */
export function checkoutQuote(input: unknown) {
  const data = quoteSchema.parse(input);
  let count = 0;
  const subtotal = data.cart.reduce((sum, item) => {
    const price = (prices as Record<string, number>)[item.id];
    if (!price) throw new Error("Produto não encontrado no catálogo.");
    count += item.qty;
    return sum + price * item.qty;
  }, 0);
  if (count > 500) throw new Error("Quantidade de itens inválida.");
  const coupon = data.couponCode ?? (data.couponApplied ? "BEMVINDO10" : null);
  // The existing BEMVINDO10 card now gives a fixed R$ 20 off orders strictly above R$ 30.
  if (coupon && subtotal <= 3000)
    throw new Error("O cupom de R$ 20 exige um pedido acima de R$ 30.");
  const amount = coupon ? subtotal - 2000 : subtotal;
  return { subtotal, discount: subtotal - amount, amount, coupon };
}