// Cart-only UI state: no credentials, buyer data or persistent storage.
let applied = false;
const listeners = new Set();
export const couponState = {
  get: () => applied,
  subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
  set: value => { applied = typeof value === 'function' ? value(applied) : Boolean(value); listeners.forEach(listener => listener()); },
};
export function openCoupons(cart) {
  if (document.getElementById('checkout-coupon-dialog')) return;
  const previousFocus = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'checkout-coupon-dialog';
  dialog.className = 'rounded-2xl border border-border bg-background text-foreground p-4 w-full max-w-md shadow-xl';
  dialog.setAttribute('aria-labelledby', 'checkout-coupon-title');
  dialog.innerHTML = '<div class="flex items-center justify-between gap-3"><h2 id="checkout-coupon-title" class="text-lg font-extrabold">Cupons de desconto</h2><button type="button" aria-label="Fechar cupons" class="rounded-full px-3 py-2">✕</button></div><div class="mt-3 rounded-xl border border-border p-4"><p class="text-base font-extrabold">R$ 10 OFF no pedido</p><p class="mt-1 text-sm text-muted-foreground">Válido para todos os produtos em pedidos acima de R$ 30.</p><p role="status" class="mt-2 text-sm"></p><button type="button" data-apply class="mt-3 rounded-full bg-primary text-secondary px-4 py-3 font-bold">Conferindo cupom…</button></div>';
  const closeButton = dialog.querySelector('[aria-label="Fechar cupons"]');
  const button = dialog.querySelector('[data-apply]');
  const status = dialog.querySelector('[role="status"]');
  const close = () => { dialog.close(); dialog.remove(); if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true }); };
  closeButton.onclick = close;
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close(); } });
  document.body.append(dialog);
  dialog.showModal();
  button.disabled = true;
  if (!cart.length) { status.textContent = 'Adicione produtos à sacola para aplicar o cupom.'; button.textContent = 'Adicionar produtos primeiro'; return; }
  if (applied) { status.textContent = 'Cupom de R$ 10 aplicado.'; button.textContent = 'Remover cupom'; button.disabled = false; button.onclick = () => { couponState.set(false); close(); }; return; }
  fetch('/api/cupom', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cart: cart.map(item => ({ id: String(item.id), qty: Number(item.qty) })), couponApplied: true }) })
    .then(async response => { const quote = await response.json(); if (!response.ok || !quote.ok) throw new Error(quote.error || 'Não foi possível conferir o cupom.'); return quote; })
    .then(quote => { if (!dialog.isConnected) return; status.textContent = `Com o cupom, seu pedido fica em ${(quote.amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`; button.textContent = 'Aplicar cupom de R$ 10'; button.disabled = false; button.onclick = () => { couponState.set(true); close(); }; })
    .catch(error => { if (!dialog.isConnected) return; status.textContent = error.message || 'Não foi possível conferir o cupom.'; button.textContent = 'Cupom indisponível'; });
}
