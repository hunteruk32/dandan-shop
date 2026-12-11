import test from "node:test";
import assert from "node:assert/strict";
import { buildLineItems } from "./orderLineItems.js";
import { applyAllBenefits, resolveWelcomeUse } from "./welcomeBenefits.js";

const state = { points: 3000, coupons: [{ id: "1" }, { id: "2" }] };
const order = (extra = []) =>
  buildLineItems([
    { productId: "p100", productName: "사과", qty: 1, price: 9000, resolvedShippingFee: 3000, category: "과일" },
    ...extra,
  ]);

test("coupon waives shipping and welcome points need 10,000+ eligible order", () => {
  const built = order();
  const use = resolveWelcomeUse(state, { couponId: "1", points: 3000 }, built);
  assert.equal(use.couponId, "1");
  assert.equal(use.points, 3000);
  const r = applyAllBenefits(built, { couponApplied: true, welcomePoints: use.points, usedPoints: 0 });
  assert.equal(r.shippingWaived, 3000);
  assert.equal(r.welcomePoints, 3000);
  assert.equal(r.totalAmount, 9000 + 3000 - 3000 - 3000);
  assert.equal(r.lineItems[0].shippingFee, 0);
});

test("welcome points are not usable below 10,000", () => {
  const built = buildLineItems([
    { productId: "p100", productName: "사과", qty: 1, price: 6000, resolvedShippingFee: 3000 },
  ]);
  assert.equal(resolveWelcomeUse(state, { points: 3000 }, built).points, 0);
});

test("coupon is not consumed when there is no shipping fee, and unknown coupons are ignored", () => {
  const free = buildLineItems([{ productId: "p100", productName: "사과", qty: 1, price: 12000, resolvedShippingFee: 0 }]);
  assert.equal(resolveWelcomeUse(state, { couponId: "1" }, free).couponId, null);
  assert.equal(resolveWelcomeUse(state, { couponId: "99" }, order()).couponId, null);
});

test("excluded bait products get neither coupon nor points", () => {
  const built = buildLineItems([
    { productId: "p079", productName: "마카다미아", qty: 1, price: 12000, resolvedShippingFee: 3000 },
  ]);
  const use = resolveWelcomeUse(state, { couponId: "1", points: 3000 }, built);
  assert.equal(use.couponId, null);
  assert.equal(use.points, 0);
  const r = applyAllBenefits(built, { couponApplied: true, welcomePoints: 3000, usedPoints: 0 });
  assert.equal(r.totalAmount, 15000);
});

test("points cannot exceed balance or payable amount", () => {
  const built = order();
  assert.equal(resolveWelcomeUse({ points: 1000, coupons: [] }, { points: 3000 }, built).points, 1000);
});
