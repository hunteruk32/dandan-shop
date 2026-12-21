import test from "node:test";
import assert from "node:assert/strict";
import { DETAIL_EXTRAS, getDetailExtras } from "./productDetailExtras.js";

const SHEET_DETAIL_ONLY = ["p037", "p083", "p104"];
const VIDEO_PRODUCTS = ["p114", "p121", "p127", "p145"];

function blockSig(id) {
  return DETAIL_EXTRAS[id].blocks.map((b) => {
    if (b.type === "image" || b.type === "video") return `${b.type}:${b.src}`;
    if (b.type === "intro" || b.type === "heading") return `${b.type}:${b.title}`;
    return b.type;
  });
}

test("정지 이미지 상세는 시트에만 두고 extras 항목을 없앤다", () => {
  for (const id of SHEET_DETAIL_ONLY) assert.equal(getDetailExtras(id), null, id);
  for (const [id, extra] of Object.entries(DETAIL_EXTRAS)) {
    if (id === "p169") assert.equal(extra.image, "/product-images/p169/thumb_20261222c.jpg");
    else if (id === "p172") assert.equal(extra.image, "/product-images/p172/thumb_20261222c.jpg");
    else assert.equal(extra.image, undefined, id);
    if (!extra.blocks) continue;
    // p115·p149·p169·p172만 예외. 시트 J열이 새 상세로 바뀌기 전까지 새 로컬 이미지를 보여 준다.
    if (id === "p115") {
      assert.deepEqual(extra.blocks, [{ type: "image", src: "/product-images/p115/detail_20261220b.jpg" }]);
      continue;
    }
    if (id === "p149") {
      assert.deepEqual(extra.blocks, [{ type: "image", src: "/product-images/p149/detail_20261222a.jpg" }]);
      continue;
    }
    if (id === "p169") {
      assert.deepEqual(extra.blocks, [{ type: "image", src: "/product-images/p169/detail_20261222a.jpg" }]);
      continue;
    }
    if (id === "p172") {
      assert.deepEqual(extra.blocks, [{ type: "image", src: "/product-images/p172/detail_20261222b.jpg" }]);
      continue;
    }
    assert.ok(extra.blocks.some((b) => b.type === "video"), `${id} blocks must include a video`);
  }
});

test("p024는 안내 메타데이터만 남기고 상세 이미지는 시트에 맡긴다", () => {
  const extra = DETAIL_EXTRAS.p024;
  assert.equal(extra.featured, true);
  assert.equal(extra.notice.title, "채소까지 다 들어 있어서 바로 끓여 드세요");
  assert.deepEqual(extra.steps.map(([title]) => title), ["해동", "끓이기", "주의"]);
  assert.equal(extra.info[0][1], "시래기 곱창전골");
  assert.equal(extra.blocks, undefined);
  assert.equal(extra.image, undefined);
});

test("영상이 끼는 상품의 블록 순서는 그대로다", () => {
  assert.deepEqual(VIDEO_PRODUCTS.filter((id) => DETAIL_EXTRAS[id]), VIDEO_PRODUCTS);
  assert.deepEqual(blockSig("p114"), [
    "video:/product-images/p114/01.mp4",
    "detail",
    "video:/product-images/p114/02.mp4",
    "video:/product-images/p114/03.mp4",
  ]);
  assert.deepEqual(blockSig("p121"), [
    "image:/product-images/p121/01.jpg",
    "image:/product-images/p121/07.jpg",
    "image:/product-images/p121/05.jpg",
    "video:/product-images/p121/04.mp4",
    "video:/product-images/p121/06.mp4",
    "image:/product-images/p121/08.jpg",
    "image:/product-images/p121/03.jpg",
    "video:/product-images/p121/02.mp4",
    "video:/product-images/p121/09.mp4",
    "image:/product-images/p121/10.jpg",
    "video:/product-images/p121/11.mp4",
    "image:/product-images/p121/12.jpg",
  ]);
  assert.deepEqual(blockSig("p145"), [
    "image:/product-images/p145/01.jpg",
    "video:/product-images/p145/02.mp4",
    "image:/product-images/p145/03.jpg",
    "video:/product-images/p145/04.mp4",
    "image:/product-images/p145/05.jpg",
    "video:/product-images/p145/06.mp4",
    "image:/product-images/p145/07.jpg",
    "video:/product-images/p145/08.mp4",
  ]);
  assert.deepEqual(blockSig("p127"), [
    "intro:배는 고픈데\n밥 해먹긴 귀찮고\n배달 기다리긴 지치는 날",
    "video:/product-images/p127/06.mp4",
    "image:/product-images/p127/02a.jpg",
    "video:/product-images/p127/02.mp4",
    "image:/product-images/p127/03.jpg",
    "video:/product-images/p127/04.mp4",
    "image:/product-images/p127/05.jpg",
    "image:/product-images/p127/07.jpg",
    "video:/product-images/p127/08.mp4",
    "image:/product-images/p127/09.jpg",
    "heading:추어탕",
    "video:/product-images/p127/02.mp4",
    "image:/product-images/p127/eo1.jpg",
    "image:/product-images/p127/eo2.jpg",
    "image:/product-images/p127/eo3.jpg",
    "image:/product-images/p127/eo4.jpg",
    "heading:닭개장",
    "video:/product-images/p127/04.mp4",
    "image:/product-images/p127/dg1.jpg",
    "image:/product-images/p127/dg2.jpg",
    "image:/product-images/p127/dg3.jpg",
    "image:/product-images/p127/dg4.jpg",
    "heading:육개장",
    "video:/product-images/p127/g-yk.mp4",
    "image:/product-images/p127/yk1.jpg",
    "image:/product-images/p127/yk2.jpg",
    "image:/product-images/p127/yk3.jpg",
    "image:/product-images/p127/yk4.jpg",
    "heading:닭다리삼계탕",
    "video:/product-images/p127/g-sg.mp4",
    "image:/product-images/p127/sg1.jpg",
    "image:/product-images/p127/sg2.jpg",
    "image:/product-images/p127/sg3.jpg",
    "image:/product-images/p127/sg4.jpg",
    "heading:우거지갈비탕",
    "video:/product-images/p127/08.mp4",
    "image:/product-images/p127/gb1.jpg",
    "image:/product-images/p127/gb2.jpg",
    "image:/product-images/p127/gb3.jpg",
    "image:/product-images/p127/gb4.jpg",
    "heading:소내장탕",
    "video:/product-images/p127/g-sn.mp4",
    "image:/product-images/p127/sn1.jpg",
    "image:/product-images/p127/sn2.jpg",
    "image:/product-images/p127/sn3.jpg",
    "image:/product-images/p127/sn4.jpg",
    "image:/product-images/p127/10.jpg",
    "image:/product-images/p127/11.jpg",
  ]);
  assert.equal(DETAIL_EXTRAS.p127.multiSelect, true);
  assert.equal(DETAIL_EXTRAS.p127.featured, true);
  assert.ok(DETAIL_EXTRAS.p127.infoGroups.length >= 6);
  assert.ok(DETAIL_EXTRAS.p121.info.length);
  assert.equal(DETAIL_EXTRAS.p145.notice.title, "야채 없이, 닭과 양념으로만 1kg");
});
