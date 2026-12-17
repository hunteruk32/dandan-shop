import test from "node:test";
import assert from "node:assert/strict";
import { pickNew, registeredAt } from "./newProducts.js";

const now = new Date("2026-12-18T12:00:00+09:00").getTime();
const P = (id, date, status = "주문가능") => ({ id, date, status });

test("최근 14일 등록·주문가능만, 최신순, 제외 목록 뺌", () => {
  const ps = [P("a", "20261217"), P("b", "20261205"), P("c", "20261204"), P("d", "20261210", "품절"), P("e", "20261212"), P("f", ""), P("g", "abc")];
  assert.deepEqual(pickNew(ps, ["e"], now).map((p) => p.id), ["a", "b"]);
  // 12/4 등록은 14일(12/4 0시 기준 14일 8.5일차?) → 12/18 정오 기준 14.5일 지남 → 제외
  assert.ok(!pickNew(ps, [], now).some((p) => p.id === "c"));
});

test("날짜 형식 확인", () => {
  assert.ok(Number.isNaN(registeredAt("2026-12-17")));
  assert.ok(Number.isFinite(registeredAt("20261217")));
});
