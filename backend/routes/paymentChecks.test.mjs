import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { quote, matchesPayment } from "./paymentChecks.mjs";
const products = [{ _id: "a", price: 499.99, stock: 2, sizes: ["M"], isActive: true }];
const item = { product: "a", quantity: 2, size: "M", price: 1 };
assert.equal(quote([item], products), 99998);
assert.equal(quote([item, item], products), null);
for (const quantity of [-1, 0, 1.5, "1"]) assert.equal(quote([{ ...item, quantity }], products), null);
assert.equal(quote([{ ...item, size: "S" }], products), null);
const attempt = { gatewayId: "order_a", amount: 99998 };
const signature = createHmac("sha256", "fake").update("order_a|pay_b").digest("hex");
const data = { order_id: "order_a", id: "pay_b", currency: "INR", amount: 99998, captured: true, status: "captured" };
const check = (changes, sig = signature) => matchesPayment(attempt, "pay_b", sig, { ...data, ...changes }, "fake");
assert.ok(check({}));
assert.ok(!check({}, "0".repeat(64)));
for (const changes of [{ amount: 1 }, { currency: "USD" }, { order_id: "other" },
  { id: "other" }, { captured: false }, { status: "authorized" }]) assert.ok(!check(changes));
import { signed, quantities, subtractPurchased, captured } from "./paymentChecks.mjs";
const raw = Buffer.from('{ "event": "payment.captured" }');
const sig = createHmac("sha256", "webhook").update(raw).digest("hex");
assert.ok(signed(raw, sig, "webhook"));
assert.ok(!signed(raw, sig, "wrong"));
assert.ok(!signed(Buffer.from(JSON.stringify(JSON.parse(raw))), sig, "webhook"));
assert.ok(!captured(attempt, "pay_b", { ...data, amount_refunded: 100 }));
assert.equal(quantities([item, item]).get("a"), 4);
assert.deepEqual(subtractPurchased([{ ...item, quantity: 3 }, { ...item, size: "S" }], [item]),
  [{ ...item, quantity: 1 }, { ...item, size: "S" }]);
