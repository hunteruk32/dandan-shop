import test from "node:test";
import assert from "node:assert/strict";
import { pickTrending } from "./trending.js";

const P = (id, status = "주문가능") => ({ id, status });
const products = ["a", "b", "c", "d", "e", "f", "g", "h", "i"].map((id) => P(id));

test("베스트·PICK 제외, 본 방문자 5명 미만 제외, 담기 가중치 반영", () => {
  const counts = {
    a: { viewers: 50, carters: 0 }, // 베스트로 제외
    b: { viewers: 40, carters: 0 }, // PICK으로 제외
    c: { viewers: 30, carters: 0 }, // 점수 30
    d: { viewers: 10, carters: 4 }, // 점수 30, 본 사람 적음 → c 뒤
    e: { viewers: 6, carters: 5 }, // 점수 31 → 1위
    f: { viewers: 4, carters: 9 }, // 본 사람 5명 미만 → 제외
  };
  const got = pickTrending(products, counts, ["a", "b"]).map((p) => p.id);
  assert.deepEqual(got, ["e", "c", "d"]);
});

test("품절·주문불가 제외, 최대 6개", () => {
  const ps = [...products, P("x", "품절"), P("y", "시즌종료")];
  const counts = Object.fromEntries(["a", "b", "c", "d", "e", "f", "g", "h", "i", "x", "y"].map((id, i) => [id, { viewers: 10 + i, carters: 0 }]));
  const got = pickTrending(ps, counts, []);
  assert.equal(got.length, 6);
  assert.ok(!got.some((p) => p.id === "x" || p.id === "y"));
});

test("데이터가 없으면 빈 배열", () => {
  assert.deepEqual(pickTrending(products, {}, []), []);
});

test("밀어야 하는 상품은 2번째·4번째 칸에 끼워 넣고, 중복·품절은 건너뛴다", () => {
  const ps = ["a", "b", "c", "d", "e", "f", "g", "h", "i"].map((id) => P(id));
  ps.push(P("z1"), P("z2"), P("zs", "품절"));
  const counts = Object.fromEntries(["a", "b", "c", "d", "e", "f"].map((id, i) => [id, { viewers: 20 - i, carters: 0 }]));
  const got = pickTrending(ps, counts, ["a"], ["zs", "a", "z1", "z2"], 2).map((p) => p.id);
  // 베스트(a)·품절(zs) 제외 → z1, z2 끼움. 자연 순위 b,c,d,e (6칸 중 4칸)
  assert.deepEqual(got, ["b", "z1", "c", "z2", "d", "e"]);
});
