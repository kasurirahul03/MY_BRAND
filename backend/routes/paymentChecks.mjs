import { createHmac, timingSafeEqual } from "node:crypto";

export function quote(items, products) {
  const remaining = new Map(products.map(p => [String(p._id), p.stock]));
  let amount = 0;
  for (const { product, size, quantity } of items) {
    const p = products.find(row => String(row._id) === product);
    if (!p?.isActive || !Number.isSafeInteger(quantity) || quantity < 1 ||
        !(remaining.get(product) >= quantity) ||
        (p.sizes?.length && !p.sizes.includes(size))) return null;
    remaining.set(product, remaining.get(product) - quantity);
    amount += Math.round(p.price * 100) * quantity;
  }
  return Number.isSafeInteger(amount) && amount >= 100 ? amount : null;
}

export function signed(bytes, signature, secret) {
  if (!secret || typeof signature !== "string" || !/^[a-f0-9]{64}$/.test(signature)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(bytes).digest(), Buffer.from(signature, "hex"));
}

export function captured(attempt, payment, data) {
  return data.id === payment && data.order_id === attempt.gatewayId &&
    data.amount === attempt.amount && data.currency === "INR" &&
    data.status === "captured" && data.captured === true && !data.amount_refunded;
}

export function matchesPayment(attempt, payment, signature, data, secret) {
  return signed(attempt.gatewayId + "|" + payment, signature, secret) && captured(attempt, payment, data);
}

export function quantities(items) {
  const totals = new Map();
  for (const item of items) {
    const id = String(item.product);
    totals.set(id, (totals.get(id) || 0) + item.quantity);
  }
  return totals;
}

export function subtractPurchased(cart, purchased) {
  const key = i => JSON.stringify([String(i.product), i.size || ""]);
  const remaining = new Map();
  for (const i of purchased) remaining.set(key(i), (remaining.get(key(i)) || 0) + i.quantity);
  return cart.map(i => {
    const n = Math.min(i.quantity, remaining.get(key(i)) || 0);
    remaining.set(key(i), (remaining.get(key(i)) || 0) - n);
    return { ...i, quantity: i.quantity - n };
  }).filter(i => i.quantity > 0);
}
