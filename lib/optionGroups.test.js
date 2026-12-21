import test from "node:test";
import assert from "node:assert/strict";
import { groupKindCapacity, locate, indexForKind } from "./optionGroups.js";

const mk = (names) => names.map((name, i) => ({ name, price: 1000 * (i + 1) }));

test("크기 + 일반/선물용 옵션은 [크기 → 구분] 2단으로 묶는다", () => {
  const g = groupKindCapacity(
    mk(["한 마리 300g 일반", "한 마리 300g 선물용", "한 마리 400g 일반", "한 마리 400g 선물용", "한 마리 500g 일반", "한 마리 500g 선물용"])
  );
  assert.deepEqual(g.map((x) => x.kind), ["한 마리 300g", "한 마리 400g", "한 마리 500g"]);
  assert.deepEqual(g[0].items.map((x) => x.cap), ["일반", "선물용"]);
  assert.deepEqual(locate(g, 3), { kind: "한 마리 400g", cap: "선물용" });
  assert.equal(indexForKind(g, "한 마리 500g", "선물용"), 5);
});

test("구분이 크기마다 다르거나 긴 설명형 옵션명은 묶지 않는다", () => {
  assert.equal(groupKindCapacity(mk(["300g 일반", "300g 선물용", "400g 일반", "400g 가정용"])), null);
  assert.equal(
    groupKindCapacity(mk(["은갈치 300g짜리 2마리 (8팩으로 나눠 포장)", "은갈치 300g짜리 2마리 선물가방 포함", "은갈치 400g짜리 2마리 (8팩으로 나눠 포장)", "은갈치 400g짜리 2마리 선물가방 포함"])),
    null
  );
});

test("기존 '종류 + 용량' 묶기는 그대로", () => {
  const g = groupKindCapacity(mk(["꼴뚜기젓 250g", "꼴뚜기젓 500g", "명란젓 250g", "명란젓 500g", "오징어젓 250g", "오징어젓 500g", "낙지젓 250g", "낙지젓 500g"]));
  assert.equal(g.length, 4);
  assert.equal(g[0].items[1].cap, "500g");
});

test("구분이 앞에 오는 '일반 · 한 마리 300g × 2' 형식도 2단으로 묶는다", () => {
  const g = groupKindCapacity(
    mk(["일반 · 한 마리 300g × 2", "일반 · 한 마리 400g × 2", "일반 · 한 마리 500g × 2", "일반 · 한 마리 600g × 2", "선물용 · 한 마리 300g × 2", "선물용 · 한 마리 400g × 2", "선물용 · 한 마리 500g × 2", "선물용 · 한 마리 600g × 2"])
  );
  assert.deepEqual(g.map((x) => x.kind), ["한 마리 300g × 2", "한 마리 400g × 2", "한 마리 500g × 2", "한 마리 600g × 2"]);
  assert.deepEqual(g[0].items.map((x) => [x.cap, x.index]), [["일반", 0], ["선물용", 4]]);
  assert.deepEqual(locate(g, 6), { kind: "한 마리 500g × 2", cap: "선물용" });
});

test("크기+구분 묶기에는 화면 문구용 meta가 붙고, 종류+용량 묶기에는 없다", () => {
  const sv = groupKindCapacity(mk(["일반 · 300g × 2마리", "선물용 · 300g × 2마리", "일반 · 400g × 2마리", "선물용 · 400g × 2마리"]));
  assert.deepEqual(sv.meta, { kindTitle: "크기", capTitle: "구분", capOnly: true });
  const kc = groupKindCapacity(mk(["꼴뚜기젓 250g", "꼴뚜기젓 500g", "명란젓 250g", "명란젓 500g", "오징어젓 250g", "오징어젓 500g", "낙지젓 250g", "낙지젓 500g"]));
  assert.equal(kc.meta, undefined);
});
