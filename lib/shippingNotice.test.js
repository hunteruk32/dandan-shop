import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveOrderCutoffTime,
  sameDayShippingNotice,
  DEFAULT_CUTOFF_TIME,
  SUPPLIER_CUTOFF_OVERRIDES,
} from "./shippingNotice.js";

test("product's own cutoff cell wins over everything else", () => {
  assert.equal(resolveOrderCutoffTime("14:00", "망고컴퍼니"), "14:00");
  assert.equal(resolveOrderCutoffTime("14:00", "하나로3PL"), "14:00");
});

test("falls back to the supplier default when the cell is blank", () => {
  assert.equal(resolveOrderCutoffTime("", "하나로3PL"), SUPPLIER_CUTOFF_OVERRIDES["하나로3PL"]);
  assert.equal(resolveOrderCutoffTime("   ", "하나로3PL"), "14:00");
});

test("falls back to the global default when neither the cell nor the supplier has one", () => {
  assert.equal(resolveOrderCutoffTime("", "망고컴퍼니"), DEFAULT_CUTOFF_TIME);
  assert.equal(resolveOrderCutoffTime("", ""), DEFAULT_CUTOFF_TIME);
  assert.equal(resolveOrderCutoffTime(undefined, undefined), DEFAULT_CUTOFF_TIME);
});

test("sameDayShippingNotice uses the given cutoff time", () => {
  assert.equal(sameDayShippingNotice("14:00"), "14:00까지 주문하시면 당일 발송해요.");
  assert.equal(sameDayShippingNotice(""), `${DEFAULT_CUTOFF_TIME}까지 주문하시면 당일 발송해요.`);
});
