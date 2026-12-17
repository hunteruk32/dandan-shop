import test from "node:test";
import assert from "node:assert/strict";
import { pickBest } from "./best.js";

const mk = (id, status = "주문가능") => ({ id, name: `상품${id}`, status });
const ps = ["a", "b", "c", "d", "e", "f"].map((i) => mk(i));
const m = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`상품${k}`, v]));

test("최근 3일 판매가 많은 상품이 7일 판매만 많은 상품보다 위", () => {
  const s = { d3: m({ b: 2 }), d7: m({ a: 5, b: 2 }), d14: m({ a: 5, b: 2 }), d30: {}, all: {}, clicks: {} };
  // a: 0*3+5*2+5=15, b: 2*3+2*2+2=12 → a가 위, 다음 b
  assert.deepEqual(pickBest(ps, s, 2).map((p) => p.id), ["a", "b"]);
  const s2 = { ...s, d3: m({ b: 5 }), d7: m({ a: 5, b: 5 }), d14: m({ a: 5, b: 5 }) };
  assert.equal(pickBest(ps, s2, 2)[0].id, "b");
});

test("동점이면 누적 판매 → 클릭 순 (시트 순서 아님)", () => {
  const s = { d3: {}, d7: m({ a: 1, b: 1, c: 1 }), d14: m({ a: 1, b: 1, c: 1 }), d30: {}, all: m({ a: 1, b: 9, c: 5 }), clicks: {} };
  assert.deepEqual(pickBest(ps, s, 3).map((p) => p.id), ["b", "c", "a"]);
});

test("판매가 모자라면 30일→누적→클릭으로 채우고 품절은 뺀다", () => {
  const list = [...ps, mk("x", "품절")];
  const s = { d3: {}, d7: m({ a: 1 }), d14: m({ a: 1 }), d30: m({ d: 3 }), all: m({ e: 4, x: 99 }), clicks: { f: 50 } };
  assert.deepEqual(pickBest(list, s, 4).map((p) => p.id), ["a", "d", "e", "f"]);
});
