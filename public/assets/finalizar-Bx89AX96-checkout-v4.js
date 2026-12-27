import { couponState, openCoupons } from "./checkout-coupons-v3.js";
import {
  u as ot,
  d as ne,
  e as lt,
  s as it,
  a,
  r as dt,
  p as oe,
  g as le,
  j as e,
  L as mt,
} from "./index-BrTA6lMW-checkout-v5.js";
import { A as xt } from "./app-shell-DBtJhBX1.js";
import { u as ut, c as Le, f as j } from "./cart-store-B6fldx0U.js";
import { o as ft, C as ze } from "./orders-store-CpYlEnbP.js";
import { u as pt, g as ht } from "./location-store-cRXIB2tC.js";
import { A as gt } from "./arrow-left-B8EKddT6.js";
import { M as ce } from "./map-pin-DO7Jg_zd.js";
import { C as Me } from "./chevron-right-eT0XlBIg.js";
import { c as de } from "./search-C3_xMB1z.js";
import { C as bt } from "./chevron-down-DkkDkJZT.js";
import { T as At } from "./ticket-wBmCRHBu.js";
import { C as c } from "./check-B050ywtU.js";
import { X as vt } from "./x-DBNtkQX6.js";
import { pixQrDataUrl } from "./pix-qr-v2.js";

function validCpf(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  for (let size = 9; size <= 10; size++) {
    let sum = 0;
    for (let index = 0; index < size; index++) sum += Number(digits[index]) * (size + 1 - index);
    const check = (sum * 10) % 11 % 10;
    if (check !== Number(digits[size])) return false;
  }
  return true;
}

function formatCpf(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 11);
  return digits.replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function paymentItems(cart, amount) {
  const units = [];
  for (const item of cart) {
    const quantity = Number(item.qty);
    const price = Math.round(Number(item.price) * 100);
    const title = String(item.name || "").trim();
    if (!title || !Number.isInteger(quantity) || quantity < 1 || quantity > 100 || !Number.isInteger(price) || price < 1) return [];
    for (let index = 0; index < quantity; index++) units.push({ title, price });
  }
  if (!units.length || units.length > 500) return [];
  const subtotal = units.reduce((sum, item) => sum + item.price, 0);
  if (!Number.isInteger(amount) || amount < 1 || amount > subtotal) return [];
  const scaled = units.map((item) => ({
    ...item,
    unitPrice: Math.floor(item.price * amount / subtotal),
    remainder: item.price * amount % subtotal,
  }));
  let centsLeft = amount - scaled.reduce((sum, item) => sum + item.unitPrice, 0);
  scaled.sort((left, right) => right.remainder - left.remainder);
  for (let index = 0; index < centsLeft; index++) scaled[index].unitPrice++;
  const grouped = new Map();
  for (const item of scaled) {
    if (item.unitPrice < 1) return [];
    const key = `${item.title}\u0000${item.unitPrice}`;
    const previous = grouped.get(key);
    if (previous) previous.quantity++;
    else grouped.set(key, { title: item.title, description: item.title, unitPrice: item.unitPrice, quantity: 1, tangible: true });
  }
  return grouped.size <= 100 ? [...grouped.values()] : [];
}

const wt = [
  [
    "rect",
    {
      width: "14",
      height: "14",
      x: "8",
      y: "8",
      rx: "2",
      ry: "2",
      key: "17jyea",
    },
  ],
  [
    "path",
    {
      d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      key: "zix9uf",
    },
  ],
],
  jt = de("copy", wt);
const Nt = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 16v-4", key: "1dtifu" }],
  ["path", { d: "M12 8h.01", key: "e9boi3" }],
],
  yt = de("info", Nt);
const Ct = [
  ["path", { d: "M5.8 11.3 2 22l10.7-3.79", key: "gwxi1d" }],
  ["path", { d: "M4 3h.01", key: "1vcuye" }],
  ["path", { d: "M22 8h.01", key: "1mrtc2" }],
  ["path", { d: "M15 2h.01", key: "1cjtqr" }],
  ["path", { d: "M22 20h.01", key: "1mrys2" }],
  [
    "path",
    {
      d: "m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10",
      key: "hbicv8",
    },
  ],
  [
    "path",
    {
      d: "m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17",
      key: "1i94pl",
    },
  ],
  [
    "path",
    {
      d: "m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7",
      key: "1cofks",
    },
  ],
  [
    "path",
    {
      d: "M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z",
      key: "4kbmks",
    },
  ],
],
  He = de("party-popper", Ct),
  ie =
    "data:image/png;base64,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";
function Tt() {
  const n = ut(),
    B = ot(),
    Ee = ne(lt),
    O = ne(it),
    D = pt(),
    me = a.useRef(null),
    [F, Qe] = a.useState(""),
    [qe, S] = a.useState(!1),
    [N, xe] = a.useState(""),
    [deliveryCity, setDeliveryCity] = a.useState(""),
    [deliveryState, setDeliveryState] = a.useState(""),
    [d, ue] = a.useState(""),
    [f, Re] = a.useState(""),
    [m, fe] = a.useState(""),
    [V, Oe] = a.useState(""),
    [pe, he] = a.useState(""),
    [h, g] = a.useState("idle"),
    J = N.replace(/\D/g, "");
  a.useEffect(() => {
    if (J.length !== 8) {
      h !== "idle" && g("idle");
      return;
    }
    let t = !1;
    return (
      g("loading"),
      fetch(`https://viacep.com.br/ws/${J}/json/`)
        .then((s) => s.json())
        .then((s) => {
          if (!t) {
            if (s?.erro) {
              g("fail");
              return;
            }
            (g("ok"),
              setDeliveryCity(s.localidade || ""),
              setDeliveryState(s.uf || ""),
              s.logradouro && ue((r) => r || s.logradouro),
              s.bairro && fe((r) => r || s.bairro));
          }
        })
        .catch(() => {
          t || g("fail");
        }),
      () => {
        t = !0;
      }
    );
  }, [J]);
  const G = a.useMemo(() => {
    const t = D?.address ?? "Brasil";
    return d.trim() && m.trim()
      ? `${d.trim()}${f.trim() ? ", " + f.trim() : ""}, ${m.trim()}, ${t}`
      : t;
  }, [d, f, m, D]),
    Z = d.trim() && m.trim(),
    Ve = Z ? 16 : 12,
    y = `https://maps.google.com/maps?q=${encodeURIComponent(G)}&t=&z=${Ve}&ie=UTF8&iwloc=&output=embed`,
    [Je, X] = a.useState(y);
  a.useEffect(() => {
    const t = setTimeout(() => {
      Z
        ? ht({ data: { query: G } })
          .then((s) => {
            X(
              s
                ? `https://maps.google.com/maps?q=${s.lat},${s.lon}&t=&z=17&ie=UTF8&iwloc=&output=embed`
                : y,
            );
          })
          .catch(() => X(y))
        : X(y);
    }, 600);
    return () => clearTimeout(t);
  }, [y, G, Z]);
  const subtotalCents = n.reduce((total, item) => total + Math.round(item.price * 100) * item.qty, 0),
    I = subtotalCents / 100,
    L = n[0]?.restaurantName ?? "Pedido",
    Ae = n[0]?.restaurantId,
    z = dt.find((t) => t.id === Ae),
    Ge = z?.menu.flatMap((t) => t.items) ?? [],
    ve = n.reduce((t, s) => {
      const r = Ge.find((o) => o.id === s.id);
      return r?.oldPrice ? t + (r.oldPrice - r.price) * s.qty : t;
    }, 0),
    p = n.reduce((t, s) => t + s.qty, 0),
    [M, Ze] = [a.useSyncExternalStore(couponState.subscribe, couponState.get, couponState.get), couponState.set],
    couponOn = M && subtotalCents > 3000,
    chargedCents = couponOn ? subtotalCents - 1000 : subtotalCents,
    C = (subtotalCents - chargedCents) / 100,
    l = chargedCents / 100,
    Ue = () => {
      if (!F) {
        S(!0);
        return;
      }
      H(!0);
    },
    [Ye, H] = a.useState(!1),
    [U, Y] = a.useState(!1),
    [W, we] = a.useState(0),
    [P, $] = a.useState(!1),
    [je, Ne] = a.useState(null),
    [pixExpiresAt, setPixExpiresAt] = a.useState(null),
    [ye, Ce] = a.useState(!1),
    [K, _] = a.useState(!1),
    [We, Pe] = a.useState(5),
    [x, $e] = a.useState(""),
    [k, Ke] = a.useState(""),
    [email, setEmail] = a.useState(""),
    [cpf, setCpf] = a.useState(""),
    [E, b] = a.useState(""),
    _e = (t) => {
      const s = t.replace(/\D/g, "").slice(0, 11);
      return s.length <= 2
        ? s.length
          ? `(${s}`
          : ""
        : s.length <= 6
          ? `(${s.slice(0, 2)}) ${s.slice(2)}`
          : s.length <= 10
            ? `(${s.slice(0, 2)}) ${s.slice(2, 6)}-${s.slice(6)}`
            : `(${s.slice(0, 2)}) ${s.slice(2, 7)}-${s.slice(7)}`;
    },
    ee = (t) => {
      const s = t.replace(/\D/g, "");
      if (s.length !== 10 && s.length !== 11) return !1;
      const r = parseInt(s.slice(0, 2), 10);
      return !(r < 11 || r > 99 || (s.length === 11 && s[2] !== "9"));
    },
    A = k.replace(/\D/g, ""),
    ke = A.length > 0,
    te = ee(k),
    [T, Be] = a.useState(""),
    [De, Fe] = a.useState(void 0),
    [i, Se] = a.useState(null),
    [gatewayId, setGatewayId] = a.useState(null),
    [paymentProof, setPaymentProof] = a.useState(null),
    [Q, et] = a.useState(void 0),
    [q, se] = a.useState("pending"),
    [R, Xe] = a.useState(!1),
    [ae, re] = a.useState("");
  (a.useEffect(() => {
    if (U) we(0);
  }, [U]),
    a.useEffect(() => {
      // Prevent mobile browsers from zooming into checkout fields; restore on leaving checkout.
      const meta = document.querySelector('meta[name="viewport"]');
      if (!meta) return;
      const previous = meta.getAttribute("content");
      meta.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no");
      return () => { if (previous) meta.setAttribute("content", previous); };
    }, []),
    a.useEffect(() => {
      if (!P || !pixExpiresAt) {
        Ne(null);
        return;
      }
      const remaining = () => Ne(Math.max(0, Math.ceil((Date.parse(pixExpiresAt) - Date.now()) / 1000)));
      remaining();
      const t = setInterval(() => {
        remaining();
      }, 1e3);
      return () => clearInterval(t);
    }, [P, pixExpiresAt]));
  const tt = Math.floor((je || 0) / 60)
    .toString()
    .padStart(2, "0"),
    st = ((je || 0) % 60).toString().padStart(2, "0"),
    Ie = async () => {
      if (!T) return;
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(T);
          copied = true;
        }
      } catch { }
      if (!copied) {
        try {
          const field = document.createElement("textarea");
          field.value = T;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          copied = document.execCommand("copy");
          field.remove();
        } catch { }
      }
      if (copied) {
        Ce(true);
        setTimeout(() => Ce(false), 2500);
      } else {
        window.prompt("Copie manualmente o código Pix:", T);
      }
    },
    at = async () => {
      if ((b(""), x.trim().length < 3))
        return b("Informe o nome completo de quem vai receber.");
      if (!ee(k))
        return b("Telefone inválido. Use DDD + número (ex: (11) 99999-9999).");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        return b("Informe um e-mail válido para o pagamento.");
      if (!validCpf(cpf))
        return b("Informe um CPF válido para o pagamento.");
      if (J.length !== 8 || h !== "ok" || !d.trim() || !f.trim() || !m.trim() || !(deliveryCity || D?.city) || !/^[A-Za-z]{2}$/.test(deliveryState || D?.state || ""))
        return b("Complete o endereço de entrega com CEP válido.");
      let amountInCents = chargedCents;
      try {
        const response = await fetch("/api/cupom", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart: n.map(item => ({ id: String(item.id), qty: Number(item.qty) })), couponApplied: couponOn }) });
        const quote = await response.json();
        if (!response.ok || !quote.ok) return b(quote.error || "Não foi possível conferir o pedido.");
        if (quote.amount !== chargedCents) return b("Atualize a sacola para conferir o preço dos produtos.");
        amountInCents = quote.amount;
      } catch { return b("Não foi possível conferir o pedido. Tente novamente."); }
      const saleItems = paymentItems(n, amountInCents);
      if (!saleItems.length)
        return b("Não foi possível calcular os itens do pedido. Confira a sacola.");
      (Xe(!0),
        re(""),
        Be(""),
        Fe(void 0),
        Se(null),
        setGatewayId(null),
        setPaymentProof(null),
        setPixExpiresAt(null),
        se("pending"),
        Y(!1),
        H(!1),
        $(!0));
      try {
        const t = `ORDER-${Date.now()}`;
        const metaContents = n.map((item) => ({
          id: String(item.id),
          quantity: Number(item.qty) || 1,
          item_price: Number(item.price) || 0,
        }));
        const metaContentIds = metaContents.map((item) => item.id);
        const orderDescription = n.map((item) => item.name).filter(Boolean).join(", ") || "Pedido de comida";
        try {
          window.fbq?.(
            "track",
            "InitiateCheckout",
            {
              value: l,
              currency: "BRL",
              content_name: orderDescription,
              content_ids: metaContentIds,
              contents: metaContents,
              num_items: p,
            },
            { eventID: `initiate_${t}` },
          );
        } catch { }
        const r = await (async (req) => {
          try {
            const res = await fetch("/api/criar-pix", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(req.data)
            });
            return await res.json();
          } catch (e) {
            return { ok: false, error: "Falha de conexão" };
          }
        })({
          data: {
            ...((window.__tracking?.get?.()) || {}),
            amount: amountInCents,
            description: orderDescription,
            reference: t,
            customer: { name: x.trim(), phone: A, email: email.trim() },
            document: { number: cpf.replace(/\D/g, ""), type: "cpf" },
            shipping: { address: {
              street: d.trim(), streetNumber: f.trim(), zipCode: J,
              neighborhood: m.trim(), city: deliveryCity || D?.city,
              state: deliveryState || D?.state, country: "BR",
              ...(V.trim() ? { complement: V.trim() } : {}),
            } },
            cart: n.map((item) => ({ id: String(item.id), qty: Number(item.qty) })),
            couponApplied: couponOn,
            items: saleItems,
            // --- Tracking data ---
            source_url: window.location.href,
          },
        });
        if (!r.ok) re(r.error || "Não foi possível gerar o Pix.");
        else {
          const o = r.transactionId ?? r.externalId ?? null;
          (Be(r.qrCode || ""), Fe(r.qrCodeBase64 || pixQrDataUrl(r.qrCode)), Se(o), setGatewayId(r.gatewayTransactionId ?? null), setPaymentProof(r.paymentProof || null), setPixExpiresAt(r.expirationDate || null), et(r.gateway));
          // --- Venda Pendente: PIX generated ---
          try {
            const _tr = window.__tracking?.get?.() || {};
            const _eventIdPend = `vendapendente_${t}`;
            window.fbq?.("trackCustom", "Venda Pendente", {
              value: l, currency: "BRL",
              content_name: orderDescription, num_items: p,
              content_ids: metaContentIds, contents: metaContents,
            }, { eventID: _eventIdPend });

            // Server-side CAPI for Venda Pendente
            fetch("/api/meta-event", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                event_name: "Venda Pendente",
                event_id: _eventIdPend,
                source_url: window.location.href,
                fbp: _tr.fbp,
                fbc: _tr.fbc,
                value: l,
                currency: "BRL",
                content_ids: metaContentIds,
                contents: metaContents,
                customer: { phone: A, firstName: x.trim().split(" ")[0], lastName: x.trim().split(" ").slice(1).join(" ") || undefined },
              }),
            }).catch(() => { });
          } catch { }
          try {
            o != null &&
              oe.add({
                orderId: t,
                transactionId: o,
                gatewayTransactionId: r.gatewayTransactionId,
                paymentProof: r.paymentProof,
                gateway: r.gateway,
                customerName: x.trim(),
                customerPhone: A,
                items: n.map((u) => ({
                  id: u.id,
                  name: u.name,
                  qty: u.qty,
                  price: u.price,
                })),
                total: l,
                tracking: le(),
                createdAt: new Date().toISOString(),
              });
          } catch { }
          try {
            const u = new Date();
            await O({
              data: {
                orderId: t,
                gateway: r.gateway,
                gatewayTransactionId: r.gatewayTransactionId == null ? null : String(r.gatewayTransactionId),
                status: "waiting_payment",
                createdAt: u.toISOString(),
                customerName: x.trim(),
                customerPhone: A,
                items: n.map((v) => ({
                  id: v.id,
                  name: v.name,
                  qty: v.qty,
                  price: v.price,
                })),
                total: l,
                tracking: le(),
              },
            });
          } catch { }
        }
      } catch (t) {
        re(t?.message ?? "Erro ao gerar Pix.");
      } finally {
        Xe(!1);
      }
    };
  return (
    a.useEffect(() => {
      if (!P || !i || q === "approved" || q === "expired" || (Q === "pagsense" && (!gatewayId || !paymentProof))) return;
      // Avoid piling up status checks when the payment service answers slowly.
      let checking = !1;
      const t = setInterval(async () => {
        if (checking) return;
        checking = !0;
        try {
          const response = await fetch("/api/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gateway: Q, gatewayTransactionId: gatewayId, externalId: i, paymentProof }),
          });
          const s = await response.json();
          if (s.ok && s.qrCode && !T) {
            Be(s.qrCode);
            Fe(pixQrDataUrl(s.qrCode));
          }
          if (s.ok && s.expirationDate) setPixExpiresAt(s.expirationDate);
          if (s.ok && s.status === "approved") {
              se("approved");
              try {
                ft.add({
                  restaurantId: Ae,
                  restaurantName: L,
                  restaurantImage: z?.logo ?? n[0]?.image,
                  items: [...n],
                  subtotal: I,
                  discount: C,
                  total: l,
                  address: F,
                  payment: "pix",
                  pixGateway: Q,
                  pixTxId: i,
                  etaMin: 35,
                  etaMax: 50,
                });
              } catch { }
              try {
                const o = oe
                  .list()
                  .find((w) => String(w.transactionId) === String(i)),
                  u = o?.orderId ?? String(i ?? `ORDER-${Date.now()}`),
                  v = o?.createdAt ?? new Date().toISOString(),
                  rt = o?.tracking ?? le(),
                  nt = await O({
                    data: {
                      orderId: u,
                      gateway: Q,
                      gatewayTransactionId: gatewayId == null ? null : String(gatewayId),
                      status: "paid",
                      createdAt: v,
                      approvedDate: new Date().toISOString(),
                      customerName: x.trim(),
                      customerPhone: A,
                      items: n.map((w) => ({
                        id: w.id,
                        name: w.name,
                        qty: w.qty,
                        price: w.price,
                      })),
                      total: l,
                      tracking: rt,
                    },
                  });
                o && nt?.ok && oe.markPaid(o.orderId);
                // --- PURCHASE: fire only once per order (idempotency guard) ---
                const _purchaseKey = `purchase_sent_${u}`;
                if (!sessionStorage.getItem(_purchaseKey)) {
                  sessionStorage.setItem(_purchaseKey, "1");
                  const _eventReference = Q === "pagsense" ? gatewayId : u;
                  const _approvedEventId = `approved_${_eventReference}`;
                  const _purchaseEventId = `purchase_${_eventReference}`;
                  const _trackData = window.__tracking?.get?.() || {};
                  const _metaContents = n.map((item) => ({
                    id: String(item.id),
                    quantity: Number(item.qty) || 1,
                    item_price: Number(item.price) || 0,
                  }));
                  const _metaPayload = {
                      transactionId: String(i),
                      gateway: Q,
                      gatewayTransactionId: gatewayId,
                      paymentProof,
                      source_url: window.location.href,
                      fbp: _trackData.fbp,
                      fbc: _trackData.fbc,
                      value: l,
                      currency: "BRL",
                      content_ids: _metaContents.map((item) => item.id),
                      contents: _metaContents,
                      customer: { phone: A, firstName: x.trim().split(" ")[0], lastName: x.trim().split(" ").slice(1).join(" ") || undefined },
                  };
                  for (const [event_name, event_id] of [
                    ["Venda Aprovada", _approvedEventId],
                    ["Purchase", _purchaseEventId],
                  ]) {
                    fetch("/api/meta-event", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      keepalive: true,
                      body: JSON.stringify({ ..._metaPayload, event_name, event_id }),
                    }).catch(() => { });
                  }
                }
              } catch { }
              ($(!1), _(!0));
            } else if (s.ok && (s.status === "failed" || s.status === "expired")) {
              se("expired");
              re("Este Pix não está mais disponível. Gere um novo pedido.");
            }
        } catch { } finally { checking = !1; }
      }, 4e3);
      return () => clearInterval(t);
    }, [P, i, gatewayId, paymentProof, q, Q, T, B, l, L, p, O, x, A, n]),
    a.useEffect(() => {
      if (!K) return;
      const t = oe.list().find((order) => String(order.transactionId) === String(i))?.orderId ?? String(i ?? `ORDER-${Date.now()}`);
      const _eventReference = Q === "pagsense" ? gatewayId : t;
      const _purchaseKey = `purchase_pixel_sent_${_eventReference}`;
      if (me.current !== t && !sessionStorage.getItem(_purchaseKey)) {
        me.current = t;
        sessionStorage.setItem(_purchaseKey, "1");
        try {
          const _metaContents = n.map((item) => ({
            id: String(item.id),
            quantity: Number(item.qty) || 1,
            item_price: Number(item.price) || 0,
          }));
          const _metaContentIds = _metaContents.map((item) => item.id);
          const _metaData = {
            value: l,
            currency: "BRL",
            content_ids: _metaContentIds,
            content_type: "product",
            contents: _metaContents,
            content_name: n.map((item) => item.name).filter(Boolean).join(", ") || "Pedido de comida",
            num_items: p,
          };
          // Keep the existing custom event for campaigns already using it.
          window.fbq?.(
            "trackCustom",
            "Venda Aprovada",
            _metaData,
            { eventID: `approved_${_eventReference}` },
          );
          window.fbq?.("track", "Purchase", _metaData, { eventID: `purchase_${_eventReference}` });
        } catch { }
      }
      Pe(5);
      const s = setInterval(() => {
        Pe((r) =>
          r <= 1
            ? (clearInterval(s), Le.clear(), _(!1), B({ to: "/pedidos" }), 0)
            : r - 1,
        );
      }, 1e3);
      return () => clearInterval(s);
    }, [K, B]),
    e.jsxs(xt, {
      children: [
        e.jsxs("header", {
          className: "sticky top-0 z-30 flex items-center gap-3 border-b border-border/70 bg-background/95 px-4 py-4 shadow-sm backdrop-blur",
          children: [
            e.jsx(mt, {
              to: "/sacola",
              className: "-ml-1",
              children: e.jsx(gt, { className: "h-5 w-5" }),
            }),
            e.jsx("h1", {
              className: "text-lg font-extrabold",
              children: "Finalizar compra",
            }),
          ],
        }),
        e.jsxs("div", {
          className: "space-y-3 bg-muted/40 px-3 pb-40 pt-3",
          children: [
            e.jsxs("section", {
              className: "rounded-2xl border border-border/70 bg-background p-4 shadow-sm",
              children: [
                e.jsx("h2", {
                  className: "text-base font-extrabold",
                  children: "Informações da entrega",
                }),
                e.jsxs("button", {
                  onClick: () => S(!0),
                  className: "mt-3 flex w-full items-center gap-3 text-left",
                  children: [
                    e.jsx("span", {
                      className:
                        "flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background",
                      children: e.jsx(ce, { className: "h-4 w-4" }),
                    }),
                    e.jsx("span", {
                      className: "flex-1 truncate text-sm font-medium",
                      children: F || "Endereço de entrega",
                    }),
                    e.jsx(Me, { className: "h-4 w-4 text-foreground/60" }),
                  ],
                }),
                e.jsxs("div", {
                  className: "mt-3 flex items-center gap-3",
                  children: [
                    e.jsx("span", {
                      className:
                        "flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background",
                      children: e.jsx(ze, { className: "h-4 w-4" }),
                    }),
                    e.jsx("span", {
                      className: "text-sm font-medium",
                      children: "35 - 50 min",
                    }),
                    e.jsx("span", {
                      className: "text-xs text-muted-foreground",
                      children: "Entrega da loja",
                    }),
                    e.jsx(yt, {
                      className: "h-3.5 w-3.5 text-muted-foreground",
                    }),
                  ],
                }),
              ],
            }),
            e.jsxs("section", {
              className: "rounded-2xl border border-border/70 bg-background p-4 shadow-sm",
              children: [
                e.jsxs("div", {
                  className: "flex items-center justify-between",
                  children: [
                    e.jsx("h2", {
                      className: "text-base font-extrabold",
                      children: "Pagamento",
                    }),
                    e.jsxs("span", {
                      className:
                        "flex items-center gap-1 text-sm font-medium text-foreground/70",
                      children: [
                        "Ver tudo ",
                        e.jsx(Me, { className: "h-4 w-4" }),
                      ],
                    }),
                  ],
                }),
                e.jsxs("div", {
                  className: "mt-3 flex items-center gap-3",
                  children: [
                    e.jsx("img", {
                      src: ie,
                      alt: "Pix",
                      className: "h-7 w-7 object-contain",
                    }),
                    e.jsx("span", {
                      className: "flex-1 text-sm font-bold",
                      children: "Pix",
                    }),
                    e.jsx("span", {
                      className:
                        "flex h-5 w-5 items-center justify-center rounded-full bg-foreground",
                      children: e.jsx("span", {
                        className: "h-2 w-2 rounded-full bg-background",
                      }),
                    }),
                  ],
                }),
              ],
            }),
            e.jsxs("section", {
              className: "rounded-2xl border border-border/70 bg-background p-4 shadow-sm",
              children: [
                e.jsx("h2", {
                  className: "text-base font-extrabold",
                  children: "Resumo do pedido",
                }),
                e.jsxs("div", {
                  className: "mt-3 flex items-center gap-3",
                  children: [
                    n[0] &&
                    e.jsx("img", {
                      src: n[0].image,
                      alt: "",
                      className: "h-10 w-10 rounded-md object-cover",
                    }),
                    e.jsxs("div", {
                      className: "flex-1",
                      children: [
                        e.jsx("div", {
                          className: "text-sm font-bold",
                          children: L,
                        }),
                        e.jsxs("div", {
                          className: "text-xs text-muted-foreground",
                          children: [p, " ", p === 1 ? "item" : "itens"],
                        }),
                      ],
                    }),
                    e.jsx(bt, { className: "h-4 w-4 text-foreground/60" }),
                  ],
                }),
              ],
            }),
            e.jsxs("section", {
              className: "rounded-2xl border border-border/70 bg-background p-4 shadow-sm",
              children: [
                e.jsx("h2", {
                  className: "text-base font-extrabold",
                  children: "Economize hoje",
                }),
                e.jsxs("button", {
                  onClick: () => openCoupons(n),
                  className: `mt-3 flex w-full items-center gap-3 rounded-xl border-2 px-3 py-3 text-left transition-colors ${couponOn ? "border-[var(--success)] bg-[oklch(0.95_0.08_145)]" : "border-dashed border-border bg-background hover:bg-accent"}`,
                  children: [
                    e.jsx("span", {
                      className:
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--success)] text-background",
                      children: e.jsx(At, { className: "h-5 w-5" }),
                    }),
                    e.jsxs("span", {
                      className: "flex-1",
                      children: [
                        e.jsx("span", {
                          className: "block text-sm font-extrabold",
                          children: "R$ 10 OFF no pedido",
                        }),
                        e.jsxs("span", {
                          className: "block text-xs text-muted-foreground",
                          children: [
                            "Cupom ",
                            e.jsx("span", {
                              className: "font-bold tracking-wide",
                              children: "BEMVINDO10",
                            }),
                            " · válido hoje",
                          ],
                        }),
                      ],
                    }),
                    couponOn
                      ? e.jsx("span", {
                        className:
                          "flex h-6 w-6 items-center justify-center rounded-full bg-[var(--success)] text-background",
                        children: e.jsx(c, { className: "h-4 w-4" }),
                      })
                      : e.jsx("span", {
                        className:
                          "rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-secondary",
                        children: "Aplicar",
                      }),
                  ],
                }),
                couponOn &&
                I > 0 &&
                e.jsxs("p", {
                  className:
                    "mt-2 text-xs font-semibold text-[var(--success)]",
                  children: [
                    "Você está economizando ",
                    j(C),
                    " com este cupom.",
                  ],
                }),
              ],
            }),
          ],
        }),
        e.jsx("div", {
          className:
            "fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md border-t border-border bg-background/95 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur",
          children: e.jsxs("div", {
            className: "flex items-center justify-between gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
            children: [
              e.jsxs("div", {
                className: "flex flex-col leading-tight",
                children: [
                  e.jsx("span", {
                    className: "text-lg font-extrabold",
                    children: j(l),
                  }),
                  (ve > 0 || C > 0) &&
                  e.jsxs("span", {
                    className: "text-xs font-semibold text-[var(--success)]",
                    children: ["Economizou ", j(ve + C)],
                  }),
                ],
              }),
              e.jsx("button", {
                onClick: Ue,
                className:
                  "rounded-2xl bg-primary px-10 py-3.5 text-base font-extrabold text-secondary shadow-md active:scale-[0.99]",
                children: "Pagar",
              }),
            ],
          }),
        }),
        qe &&
        e.jsx("div", {
          className: "fixed inset-0 z-[70] flex items-end bg-black/50",
          onClick: () => S(!1),
          children: e.jsxs("div", {
            className:
              "mx-auto max-h-[min(90dvh,720px)] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl",
            onClick: (t) => t.stopPropagation(),
            children: [
              e.jsx("div", {
                className: "mx-auto mb-3 h-1 w-10 rounded-full bg-border",
              }),
              e.jsx("h3", {
                className: "text-base font-extrabold",
                children: "Endereço de entrega",
              }),
              e.jsxs("div", {
                className:
                  "relative mt-3 h-40 overflow-hidden rounded-2xl border border-border bg-muted",
                children: [
                  e.jsx("iframe", {
                    title: "Mapa de entrega",
                    src: Je,
                    className: "absolute inset-0 h-full w-full",
                    loading: "lazy",
                    referrerPolicy: "no-referrer-when-downgrade",
                  }),
                  e.jsx("div", {
                    className:
                      "pointer-events-none absolute inset-0 flex items-center justify-center",
                    children: e.jsx("span", {
                      className:
                        "flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-xl ring-4 ring-primary/40",
                      children: e.jsx(ce, {
                        className: "h-5 w-5 text-secondary",
                      }),
                    }),
                  }),
                  e.jsxs("div", {
                    className:
                      "pointer-events-none absolute left-2 top-2 flex max-w-[80%] items-center gap-1 truncate rounded-full bg-background/95 px-2.5 py-1 text-[11px] font-bold shadow",
                    children: [
                      e.jsx(ce, { className: "h-3 w-3 text-primary" }),
                      e.jsx("span", {
                        className: "truncate",
                        children: D?.address ?? "Sua cidade",
                      }),
                    ],
                  }),
                ],
              }),
              e.jsx("div", {
                className: "mt-3 flex items-center justify-between gap-2",
                children: [
                  { label: "CEP", done: N.replace(/\D/g, "").length >= 8 },
                  { label: "Rua", done: !!d.trim() },
                  { label: "Nº", done: !!f.trim() },
                  { label: "Bairro", done: !!m.trim() },
                ].map((t, s) =>
                  e.jsxs(
                    "div",
                    {
                      className: "flex flex-1 items-center gap-1",
                      children: [
                        e.jsx("span", {
                          className: `flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${t.done ? "bg-[var(--success)] text-background" : "bg-muted text-muted-foreground"}`,
                          children: t.done
                            ? e.jsx(c, { className: "h-3 w-3" })
                            : s + 1,
                        }),
                        e.jsx("span", {
                          className: `text-[11px] font-semibold ${t.done ? "text-foreground" : "text-muted-foreground"}`,
                          children: t.label,
                        }),
                      ],
                    },
                    s,
                  ),
                ),
              }),
              e.jsxs("div", {
                className: "mt-4 space-y-3",
                children: [
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className:
                          "text-xs font-semibold text-muted-foreground",
                        children: "CEP",
                      }),
                      e.jsxs("div", {
                        className: "relative mt-1",
                        children: [
                          e.jsx("input", {
                            inputMode: "numeric",
                            maxLength: 9,
                            value: N,
                            onChange: (t) => {
                              const s = t.target.value
                                .replace(/\D/g, "")
                                .slice(0, 8);
                              setDeliveryCity("");
                              setDeliveryState("");
                              xe(
                                s.length > 5
                                  ? `${s.slice(0, 5)}-${s.slice(5)}`
                                  : s,
                              );
                            },
                            placeholder: "00000-000",
                        "aria-label": "CEP",
                            className: `w-full rounded-xl border bg-background px-3 py-3 pr-10 text-sm outline-none focus:border-primary ${h === "fail" ? "border-destructive" : "border-border"}`,
                          }),
                          e.jsxs("span", {
                            className:
                              "absolute right-3 top-1/2 -translate-y-1/2",
                            children: [
                              h === "loading" &&
                              e.jsx("span", {
                                className:
                                  "h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-primary block",
                              }),
                              h === "ok" &&
                              e.jsx(c, {
                                className:
                                  "h-4 w-4 text-[var(--success)]",
                              }),
                            ],
                          }),
                        ],
                      }),
                      h === "fail" &&
                      e.jsx("p", {
                        className:
                          "mt-1 text-[11px] font-medium text-destructive",
                        children: "CEP não encontrado",
                      }),
                      h === "ok" &&
                      e.jsx("p", {
                        className:
                          "mt-1 text-[11px] font-medium text-[var(--success)]",
                        children: "CEP encontrado — endereço preenchido",
                      }),
                    ],
                  }),
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className:
                          "text-xs font-semibold text-muted-foreground",
                        children: "Rua",
                      }),
                      e.jsx("input", {
                        value: d,
                        maxLength: 120,
                        onChange: (t) => ue(t.target.value),
                        placeholder: "Nome da rua",
                        "aria-label": "Rua",
                        className:
                          "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                      }),
                    ],
                  }),
                  e.jsxs("div", {
                    className: "grid grid-cols-2 gap-3",
                    children: [
                      e.jsxs("div", {
                        children: [
                          e.jsx("label", {
                            className:
                              "text-xs font-semibold text-muted-foreground",
                            children: "Número",
                          }),
                          e.jsx("input", {
                            inputMode: "numeric",
                            maxLength: 10,
                            value: f,
                            onChange: (t) => Re(t.target.value),
                            placeholder: "123",
                        "aria-label": "Número",
                            className:
                              "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                          }),
                        ],
                      }),
                      e.jsxs("div", {
                        children: [
                          e.jsx("label", {
                            className:
                              "text-xs font-semibold text-muted-foreground",
                            children: "Bairro",
                          }),
                          e.jsx("input", {
                            value: m,
                            maxLength: 80,
                            onChange: (t) => fe(t.target.value),
                            placeholder: "Bairro",
                        "aria-label": "Bairro",
                            className:
                              "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                          }),
                        ],
                      }),
                    ],
                  }),
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className:
                          "text-xs font-semibold text-muted-foreground",
                        children: "Complemento (opcional)",
                      }),
                      e.jsx("input", {
                        value: V,
                        maxLength: 80,
                        onChange: (t) => Oe(t.target.value),
                        placeholder: "Apto, bloco, referência",
                        "aria-label": "Complemento",
                        className:
                          "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                      }),
                    ],
                  }),
                ],
              }),
              pe &&
              e.jsx("p", {
                className: "mt-3 text-xs font-medium text-destructive",
                children: pe,
              }),
              e.jsx("button", {
                onClick: () => {
                  if (J.length !== 8 || h !== "ok") {
                    he("Informe um CEP válido para a entrega.");
                    return;
                  }
                  if (!d.trim() || !f.trim() || !m.trim()) {
                    he("Preencha rua, número e bairro.");
                    return;
                  }
                  if (!(deliveryCity || D?.city) || !/^[A-Za-z]{2}$/.test(deliveryState || D?.state || "")) {
                    he("Selecione a cidade e o estado da entrega.");
                    return;
                  }
                  const t = [
                    `${d.trim()}, ${f.trim()}`,
                    m.trim(),
                    V.trim() && `(${V.trim()})`,
                    N.trim() && `CEP ${N.trim()}`,
                  ].filter(Boolean);
                  (Qe(t.join(" - ")), he(""), S(!1), H(!0));
                },
                className:
                  "mt-4 w-full rounded-2xl bg-primary py-3.5 text-sm font-extrabold text-secondary",
                children: "Salvar endereço",
              }),
            ],
          }),
        }),
        U &&
        e.jsx("div", {
          className:
            "fixed inset-0 z-[80] flex items-end justify-center bg-black/70 px-0 backdrop-blur-sm sm:items-center sm:px-4",
          children: e.jsxs("div", {
            className:
              "mx-auto max-h-[95vh] w-full max-w-md animate-fade-in overflow-y-auto rounded-t-3xl bg-background p-6 sm:rounded-3xl",
            children: [
              e.jsx("h2", {
                className: "text-3xl font-extrabold leading-tight",
                children: "Enviando pedido",
              }),
              e.jsxs("ul", {
                className: "mt-6 space-y-5 text-base",
                children: [
                  e.jsxs("li", {
                    className:
                      "flex items-start justify-between gap-3 animate-fade-in",
                    style: {
                      animationDelay: "0ms",
                      animationFillMode: "backwards",
                    },
                    children: [
                      e.jsx("span", {
                        className: "flex-1 font-medium",
                        children: F,
                      }),
                      e.jsx(c, {
                        className:
                          "mt-1 h-5 w-5 shrink-0 text-[var(--success)] animate-scale-in",
                        style: {
                          animationDelay: "300ms",
                          animationFillMode: "backwards",
                        },
                      }),
                    ],
                  }),
                  e.jsxs("li", {
                    className:
                      "flex items-start justify-between gap-3 animate-fade-in",
                    style: {
                      animationDelay: "200ms",
                      animationFillMode: "backwards",
                    },
                    children: [
                      e.jsx("span", {
                        className: "flex-1 font-medium",
                        children: "Previsão de entrega: 35 - 50 min",
                      }),
                      e.jsx(c, {
                        className:
                          "mt-1 h-5 w-5 shrink-0 text-[var(--success)] animate-scale-in",
                        style: {
                          animationDelay: "500ms",
                          animationFillMode: "backwards",
                        },
                      }),
                    ],
                  }),
                  e.jsxs("li", {
                    className:
                      "flex items-center justify-between gap-3 animate-fade-in",
                    style: {
                      animationDelay: "400ms",
                      animationFillMode: "backwards",
                    },
                    children: [
                      e.jsxs("span", {
                        className:
                          "flex flex-1 items-center gap-2 font-medium",
                        children: [
                          e.jsx("img", {
                            src: ie,
                            alt: "Pix",
                            className: "h-6 w-6 object-contain",
                          }),
                          "Pix · ",
                          j(l),
                        ],
                      }),
                      e.jsx(c, {
                        className:
                          "h-5 w-5 shrink-0 text-[var(--success)] animate-scale-in",
                        style: {
                          animationDelay: "700ms",
                          animationFillMode: "backwards",
                        },
                      }),
                    ],
                  }),
                  e.jsxs("li", {
                    className: "animate-fade-in",
                    style: {
                      animationDelay: "600ms",
                      animationFillMode: "backwards",
                    },
                    children: [
                      e.jsxs("div", {
                        className: "flex items-center justify-between gap-3",
                        children: [
                          e.jsx("span", {
                            className: "font-medium",
                            children: "Informações do pedido",
                          }),
                          e.jsx(c, {
                            className:
                              "h-5 w-5 shrink-0 text-[var(--success)] animate-scale-in",
                            style: {
                              animationDelay: "900ms",
                              animationFillMode: "backwards",
                            },
                          }),
                        ],
                      }),
                      e.jsx("ul", {
                        className: "mt-3 space-y-2",
                        children: n.map((t, s) =>
                          e.jsxs(
                            "li",
                            {
                              className:
                                "flex items-start gap-3 animate-fade-in",
                              style: {
                                animationDelay: `${800 + s * 120}ms`,
                                animationFillMode: "backwards",
                              },
                              children: [
                                e.jsxs("span", {
                                  className:
                                    "mt-0.5 inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-muted px-1.5 text-xs font-bold",
                                  children: ["x", t.qty],
                                }),
                                e.jsx("span", {
                                  className:
                                    "flex-1 text-sm font-semibold leading-snug",
                                  children: t.name,
                                }),
                              ],
                            },
                            t.id,
                          ),
                        ),
                      }),
                    ],
                  }),
                ],
              }),
              E &&
              e.jsx("p", {
                className: "mt-4 text-xs font-semibold text-destructive",
                children: E,
              }),
              e.jsxs("div", {
                className: "mt-8 space-y-3",
                children: [
                  e.jsx("button", {
                    disabled: W > 0 || R,
                    onClick: at,
                    className:
                      "w-full rounded-2xl bg-primary py-4 text-base font-extrabold text-secondary transition-opacity disabled:opacity-60",
                    children: R
                      ? "Preparando pagamento..."
                      : W > 0
                        ? `Finalizar pagamento (${W}s)`
                        : "Finalizar pagamento",
                  }),
                  e.jsx("button", {
                    onClick: () => Y(!1),
                    className:
                      "w-full rounded-2xl bg-muted py-4 text-base font-extrabold text-foreground",
                    children: "Modificar",
                  }),
                ],
              }),
            ],
          }),
        }),
        Ye &&
        e.jsx("div", {
          className:
            "fixed inset-0 z-[80] flex items-end justify-center bg-black/70 px-0 backdrop-blur-sm sm:items-center sm:px-4",
          children: e.jsxs("div", {
            className:
              "mx-auto max-h-[min(90dvh,720px)] w-full max-w-md animate-fade-in overflow-y-auto overscroll-contain rounded-t-3xl bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6",
            children: [
              e.jsx("h2", {
                className: "text-2xl font-extrabold leading-tight",
                children: "Quem vai receber?",
              }),
              e.jsx("p", {
                className: "mt-1 text-sm text-muted-foreground",
                children: "Dados para a entrega e a emissão do Pix.",
              }),
              e.jsxs("div", {
                className: "mt-5 space-y-3",
                children: [
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className:
                          "text-xs font-semibold text-muted-foreground",
                        children: "Nome",
                      }),
                      e.jsx("input", {
                        value: x,
                        onChange: (t) => $e(t.target.value),
                        placeholder: "Nome de quem vai receber",
                        "aria-label": "Nome",
                        className:
                          "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                      }),
                    ],
                  }),
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className:
                          "text-xs font-semibold text-muted-foreground",
                        children: "Telefone / WhatsApp",
                      }),
                      e.jsxs("div", {
                        className: "relative mt-1",
                        children: [
                          e.jsx("input", {
                            value: k,
                            onChange: (t) => Ke(_e(t.target.value)),
                            placeholder: "(11) 99999-9999",
                        "aria-label": "Telefone / WhatsApp",
                            inputMode: "tel",
                            maxLength: 16,
                            className: `w-full rounded-xl border bg-background px-3 py-3 pr-10 text-sm outline-none focus:border-primary ${ke && !te ? "border-destructive" : "border-border"}`,
                          }),
                          e.jsx("span", {
                            className:
                              "absolute right-3 top-1/2 -translate-y-1/2",
                            children:
                              te &&
                              e.jsx(c, {
                                className: "h-4 w-4 text-[var(--success)]",
                              }),
                          }),
                        ],
                      }),
                      ke &&
                      !te &&
                      e.jsx("p", {
                        className:
                          "mt-1 text-[11px] font-medium text-destructive",
                        children:
                          "Telefone inválido. Use DDD + número, ex: (11) 99999-9999.",
                      }),
                    ],
                  }),
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className: "text-xs font-semibold text-muted-foreground",
                        children: "E-mail",
                      }),
                      e.jsx("input", {
                        type: "email",
                        autoComplete: "email",
                        value: email,
                        onChange: (t) => setEmail(t.target.value),
                        placeholder: "seu@email.com",
                        "aria-label": "E-mail",
                        className: "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                      }),
                    ],
                  }),
                  e.jsxs("div", {
                    children: [
                      e.jsx("label", {
                        className: "text-xs font-semibold text-muted-foreground",
                        children: "CPF",
                      }),
                      e.jsx("input", {
                        inputMode: "numeric",
                        autoComplete: "off",
                        maxLength: 14,
                        value: cpf,
                        onChange: (t) => setCpf(formatCpf(t.target.value)),
                        placeholder: "000.000.000-00",
                        "aria-label": "CPF",
                        className: "mt-1 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary",
                      }),
                    ],
                  }),
                  E &&
                  e.jsx("p", {
                    className: "text-xs font-semibold text-destructive",
                    children: E,
                  }),
                ],
              }),
              e.jsxs("div", {
                className: "mt-6 space-y-3",
                children: [
                  e.jsx("button", {
                    onClick: () => {
                      if ((b(""), x.trim().length < 3))
                        return b("Informe o nome completo de quem vai receber.");
                      if (!ee(k))
                        return b("Telefone inválido. Use DDD + número.");
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
                        return b("Informe um e-mail válido para o Pix.");
                      if (!validCpf(cpf))
                        return b("Informe um CPF válido para o Pix.");
                      (H(!1), Y(!0));
                    },
                    className:
                      "w-full rounded-2xl bg-primary py-4 text-base font-extrabold text-secondary",
                    children: "Continuar",
                  }),
                  e.jsx("button", {
                    onClick: () => H(!1),
                    className:
                      "w-full rounded-2xl bg-muted py-4 text-base font-extrabold text-foreground",
                    children: "Cancelar",
                  }),
                ],
              }),
            ],
          }),
        }),
        P &&
        e.jsx("div", {
          className:
            "fixed inset-0 z-[80] flex items-end justify-center bg-black/70 px-0 backdrop-blur-sm sm:items-center sm:px-4",
          children: e.jsxs("div", {
            className:
              "mx-auto flex max-h-[min(92dvh,760px)] w-full max-w-md animate-fade-in flex-col overflow-y-auto overscroll-contain rounded-t-[2rem] border border-border/70 bg-background p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-7",
            children: [
              e.jsx("button", {
                onClick: () => $(!1),
                "aria-label": "Fechar",
                className:
                  "self-end rounded-full bg-muted p-2 text-foreground/70 transition-colors hover:bg-accent",
                children: e.jsx(vt, { className: "h-6 w-6" }),
              }),
              e.jsxs("div", {
                className: "mb-5 w-full text-center",
                children: [
                  e.jsx("span", {
                    className: "mb-2 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-extrabold tracking-widest text-primary",
                    children: "PAGAMENTO VIA PIX",
                  }),
                  e.jsx("h2", {
                    className: "text-2xl font-extrabold tracking-tight",
                    children: "Finalize seu pagamento",
                  }),
                  e.jsx("p", {
                    className: "mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground",
                    children: "Escaneie o QR Code com o app do seu banco ou copie o código Pix para concluir seu pedido.",
                  }),
                ],
              }),
              e.jsxs("div", {
                className: "mt-1 flex flex-col items-center text-center",
                children: [
                  e.jsxs("div", {
                    className: "relative",
                    children: [
                      q === "approved"
                        ? e.jsx("span", {
                          className:
                            "absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--success)] text-background shadow",
                          children: e.jsx(c, { className: "h-4 w-4" }),
                        })
                        : e.jsx("span", {
                          className:
                            "absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-orange-400 text-white shadow",
                          children: e.jsx(ze, { className: "h-4 w-4" }),
                        }),
                      e.jsx("div", {
                        className:
                          "flex h-60 w-60 max-w-[min(72vw,15rem)] items-center justify-center rounded-[1.75rem] border-4 border-white bg-white p-3 shadow-xl ring-1 ring-border",
                        children: De
                          ? e.jsx("img", {
                            src: De,
                            alt: "QR Code Pix",
                            className:
                              "h-full w-full rounded-xl object-contain",
                          })
                          : e.jsx("img", {
                            src: ie,
                            alt: "Pix",
                            className:
                              "h-14 w-14 object-contain animate-scale-in",
                          }),
                      }),
                    ],
                  }),
                  e.jsx("p", {
                    className: "mt-4 text-base font-extrabold",
                    children: R
                      ? "Gerando código Pix..."
                      : q === "approved"
                        ? "Pagamento aprovado!"
                        : ae
                          ? "Falha ao gerar Pix"
                          : T ? "Aguardando pagamento" : "Gerando código Pix...",
                  }),
                  e.jsx("p", {
                    className: "mt-1 text-3xl font-extrabold",
                    children: j(l),
                  }),
                  ae &&
                  e.jsx("p", {
                    className: "mt-2 text-xs font-medium text-destructive",
                    children: ae,
                  }),
                ],
              }),
              T &&
              e.jsxs("div", {
                className: "mt-6 rounded-2xl border border-border bg-muted/70 p-4 text-left",
                children: [
                  e.jsx("h4", {
                    className: "text-base font-extrabold",
                    children: "Código Pix",
                  }),
                  e.jsx("p", {
                    className: "mt-2 text-sm leading-relaxed text-muted-foreground",
                    children:
                      "Abra o aplicativo do seu banco, escolha Pix e use o QR Code ou copie o código abaixo para pagar.",
                  }),
                  e.jsxs("div", {
                    className:
                      "mt-3 flex items-center gap-2 rounded-xl bg-background px-3 py-3",
                    children: [
                      e.jsx("span", {
                        className: "max-h-24 min-w-0 flex-1 select-all overflow-y-auto break-all text-left font-mono text-xs leading-relaxed text-foreground",
                        children: T,
                      }),
                      e.jsx("button", {
                        onClick: Ie,
                        "aria-label": "Copiar",
                        className: "shrink-0 text-foreground/70",
                        children: ye
                          ? e.jsx(c, {
                            className: "h-5 w-5 text-[var(--success)]",
                          })
                          : e.jsx(jt, { className: "h-5 w-5" }),
                      }),
                    ],
                  }),
                ],
              }),
              pixExpiresAt && Number.isFinite(Date.parse(pixExpiresAt)) && e.jsxs("div", {
                className: "mt-4",
                children: [
                  e.jsx("p", {
                    className: "text-xs text-muted-foreground",
                    children: "O tempo para você pagar acaba em:",
                  }),
                  e.jsxs("p", {
                    className:
                      "mt-1 flex items-center gap-2 text-xl font-extrabold",
                    children: [
                      e.jsx("span", {
                        className:
                          "inline-block h-3 w-3 rounded-full border-2 border-primary",
                      }),
                      tt,
                      ":",
                      st,
                    ],
                  }),
                ],
              }),
              e.jsx("div", {
                className: "mt-6 space-y-3",
                children: T
                  ? e.jsx("button", {
                    onClick: Ie,
                    className:
                      "w-full rounded-2xl bg-primary py-4 text-base font-extrabold text-secondary shadow-lg shadow-primary/20 transition-transform active:scale-[0.99]",
                    children: ye ? "Código Pix copiado!" : "Copiar código Pix",
                  })
                  : e.jsx("button", {
                    disabled: !0,
                    className:
                      "w-full rounded-2xl bg-muted py-4 text-base font-extrabold text-muted-foreground cursor-not-allowed",
                    children: R
                      ? "Gerando código Pix..."
                      : "Aguarde o código Pix",
                  }),
              }),
            ],
          }),
        }),
        K &&
        e.jsx("div", {
          className:
            "fixed inset-0 z-[90] flex items-center justify-center bg-background animate-fade-in",
          children: e.jsxs("div", {
            className:
              "mx-auto flex w-full max-w-md flex-col items-center px-6 text-center",
            children: [
              e.jsxs("div", {
                className: "relative",
                children: [
                  e.jsx("span", {
                    className:
                      "absolute inset-0 -z-10 animate-ping rounded-full bg-[var(--success)]/30",
                  }),
                  e.jsx("span", {
                    className:
                      "flex h-28 w-28 items-center justify-center rounded-full bg-[var(--success)] text-background shadow-xl animate-scale-in",
                    children: e.jsx(c, {
                      className: "h-14 w-14",
                      strokeWidth: 3,
                    }),
                  }),
                ],
              }),
              e.jsxs("div", {
                className: "mt-6 flex items-center gap-2",
                children: [
                  e.jsx(He, { className: "h-5 w-5 text-primary" }),
                  e.jsx("span", {
                    className:
                      "text-xs font-extrabold uppercase tracking-widest text-primary",
                    children: "Pagamento confirmado",
                  }),
                  e.jsx(He, { className: "h-5 w-5 text-primary" }),
                ],
              }),
              e.jsx("h2", {
                className: "mt-3 text-3xl font-extrabold leading-tight",
                children: "Pedido recebido com sucesso!",
              }),
              e.jsxs("p", {
                className: "mt-2 text-sm text-muted-foreground",
                children: [
                  "Recebemos seu pagamento de ",
                  e.jsx("span", {
                    className: "font-bold text-foreground",
                    children: j(l),
                  }),
                  " e já avisamos a loja.",
                ],
              }),
              e.jsx("div", {
                className: "mt-6 w-full rounded-2xl bg-muted p-4 text-left",
                children: e.jsxs("div", {
                  className: "flex items-center gap-3",
                  children: [
                    (z?.logo ?? n[0]?.image) &&
                    e.jsx("img", {
                      src: z?.logo ?? n[0]?.image,
                      alt: "",
                      className: "h-10 w-10 rounded-lg object-cover",
                    }),
                    e.jsxs("div", {
                      className: "flex-1",
                      children: [
                        e.jsx("div", {
                          className: "text-sm font-extrabold",
                          children: L,
                        }),
                        e.jsxs("div", {
                          className: "text-xs text-muted-foreground",
                          children: [
                            p,
                            " ",
                            p === 1 ? "item" : "itens",
                            " · entrega em 35 - 50 min",
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              }),
              e.jsx("button", {
                onClick: () => {
                  (Le.clear(), _(!1), B({ to: "/pedidos" }));
                },
                className:
                  "mt-8 w-full rounded-2xl bg-primary py-4 text-base font-extrabold text-secondary shadow-md active:scale-[0.99]",
                children: "Acompanhar pedido",
              }),
              e.jsxs("p", {
                className: "mt-3 text-xs text-muted-foreground",
                children: ["Redirecionando em ", We, "s..."],
              }),
            ],
          }),
        }),
      ],
    })
  );
}
export { Tt as component };
