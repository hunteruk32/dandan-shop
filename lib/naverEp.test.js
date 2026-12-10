import test from "node:test";
import assert from "node:assert/strict";
import { absoluteEncodedUrl, buildNaverEpRows, cleanTitle, normalizeSearchTag, pickEpImage, rowsToTsv, EP_COLUMNS } from "./naverEp.js";

function product(extra = {}) {
  return {
    id: "p900",
    name: "테스트 상품 1kg",
    category: "수산",
    status: "주문가능",
    price: 10000,
    shippingFee: 0,
    image: "https://example.com/a.jpg",
    options: [{ name: "1kg", price: 10000, weightG: 1000 }],
    ...extra,
  };
}

test("한글 경로·상대 경로 이미지는 절대 주소 + 퍼센트 인코딩", () => {
  assert.equal(
    absoluteEncodedUrl("https://gi.esmplus.com/hunteruk32/단단상회/a b.jpg"),
    "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/a%20b.jpg"
  );
  assert.equal(absoluteEncodedUrl("/product-images/p127/thumb.jpg"), "https://www.dandan-shop.co.kr/product-images/p127/thumb.jpg");
  // 이미 인코딩된 주소는 이중 인코딩하지 않는다.
  assert.equal(absoluteEncodedUrl("https://x.kr/%EB%8B%A8/a.jpg"), "https://x.kr/%EB%8B%A8/a.jpg");
  assert.equal(absoluteEncodedUrl("not-a-url"), "");
});

test("주문가능만 포함, 품절·시즌종료·가격 0·이미지 없음은 제외", () => {
  const { rows, skipped } = buildNaverEpRows([
    product(),
    product({ id: "p901", status: "품절" }),
    product({ id: "p902", status: "시즌종료" }),
    product({ id: "p903", price: 0, options: [] }),
    product({ id: "p904", image: "" }),
  ]);
  assert.deepEqual(rows.map((r) => r.id), ["p900"]);
  assert.deepEqual(skipped.map((s) => s.id), ["p901", "p902", "p903", "p904"]);
});

test("TSV: 모든 줄의 컬럼 수가 헤더와 같고 BOM·탭 오염이 없다", () => {
  const { rows } = buildNaverEpRows([product({ name: "탭\t줄바꿈\n포함 [BEST] 상품" })]);
  const tsv = rowsToTsv(rows);
  assert.ok(!tsv.startsWith("\ufeff"));
  const lines = tsv.replace(/\n$/, "").split("\n");
  assert.equal(lines.length, 2);
  assert.equal(lines[0].split("\t").length, EP_COLUMNS.length);
  assert.equal(lines[1].split("\t").length, EP_COLUMNS.length);
  assert.equal(rows[0].price_pc, 10000);
  assert.equal(rows[0].shipping, 0);
});

test("배송비는 시트 값, 상품명 머리말 홍보 문구 제거, 공급처 필드 없음", () => {
  const { rows } = buildNaverEpRows([product({ name: "[BEST] 해풍 과메기", shippingFee: 4000, supplier: "망고컴퍼니" })]);
  assert.equal(rows[0].title, "해풍 과메기");
  assert.equal(rows[0].shipping, 4000);
  assert.equal(rows[0].brand, "단단상회");
  assert.equal(rows[0].maker, "단단상회");
  assert.ok(!JSON.stringify(rows[0]).includes("망고컴퍼니"));
  assert.equal(cleanTitle("가".repeat(150)).length, 100);
  assert.equal(cleanTitle("[주문폭주] 만두"), "만두");
  assert.equal(cleanTitle("[BEST] [주문폭주] 만두"), "만두");
});

test("price_pc는 상세 페이지에 보이는 최저가이고 전체 EP에 normal_price·class·update_time이 없다", () => {
  const { rows } = buildNaverEpRows([
    product({
      price: 5000,
      listPrice: 20000,
      options: [
        { name: "찌개용 500g", price: 5000, weightG: 500 },
        { name: "구이용 500g", price: 12000, weightG: 500 },
      ],
    }),
  ]);
  assert.equal(rows[0].price_pc, 5000);
  assert.deepEqual(EP_COLUMNS, [
    "id",
    "title",
    "price_pc",
    "link",
    "mobile_link",
    "image_link",
    "category_name1",
    "category_name2",
    "shipping",
    "brand",
    "maker",
    "origin",
    "search_tag",
  ]);
  const header = rowsToTsv(rows).split("\n")[0];
  assert.equal(header.includes("normal_price"), false);
  assert.equal(header.includes("update_time"), false);
  assert.equal(header.split("\t").includes("class"), false);
});

test("젓갈 배송비는 체크아웃과 같이 최저가 옵션 무게로 합배송비를 매긴다", () => {
  const light = buildNaverEpRows([
    product({
      category: "젓갈",
      shippingFee: 9000,
      price: 8000,
      options: [{ name: "1kg", price: 8000, weightG: 1000 }],
    }),
  ]);
  assert.equal(light.rows[0].shipping, 3000);

  const heavy = buildNaverEpRows([
    product({
      id: "p901",
      category: "젓갈",
      shippingFee: 9000,
      price: 20000,
      options: [{ name: "6kg", price: 20000, weightG: 6000 }],
    }),
  ]);
  assert.equal(heavy.rows[0].shipping, 5000);
});

test("글자 없는 1000 이미지가 있으면 그걸 쓰고, 없으면 메타 이미지를 쓴다", () => {
  const preferred = buildNaverEpRows(
    [product({ id: "p102", image: "https://cdn.example/p102_main_notext_1000.jpg" })],
    { p102: { image: "https://cdn.example/old_ep_1000.jpg" } }
  );
  assert.equal(preferred.rows[0].image_link, "https://cdn.example/p102_main_notext_1000.jpg");

  const curated = buildNaverEpRows(
    [product({ id: "p127", image: "/product-images/p127/thumb.jpg" })],
    { p127: { image: "https://cdn.example/네이버EP/p127_ep_1000.jpg" } }
  );
  assert.equal(
    curated.rows[0].image_link,
    "https://cdn.example/%EB%84%A4%EC%9D%B4%EB%B2%84EP/p127_ep_1000.jpg"
  );
  assert.equal(
    pickEpImage("/product-images/p127/thumb.jpg", "https://cdn.example/p127_ep_1000.jpg"),
    "https://cdn.example/p127_ep_1000.jpg"
  );
});

test("255자를 넘는 이미지 주소는 버리고, 대체 주소가 없으면 행을 뺀다", () => {
  const long = `https://cdn.example/${"a".repeat(300)}.jpg`;
  const replaced = buildNaverEpRows([product({ image: long })], { p900: { image: "https://cdn.example/ok.jpg" } });
  assert.equal(replaced.rows[0].image_link, "https://cdn.example/ok.jpg");

  const dropped = buildNaverEpRows([product({ id: "p901", image: long })]);
  assert.deepEqual(dropped.rows, []);
  assert.equal(dropped.skipped[0].reason, "no-image");
});

test("공급가·매입처명이 행에 들어가면 빼고, 제외 사유에는 그 문구를 남기지 않는다", () => {
  const { rows, skipped } = buildNaverEpRows(
    [
      product({ id: "p910", name: "공급가 5000 김치" }),
      product({ id: "p911", name: "망고컴퍼니 굴비" }),
      product(),
    ],
    {},
    ["망고컴퍼니"]
  );
  assert.deepEqual(rows.map((r) => r.id), ["p900"]);
  assert.deepEqual(
    skipped.map((s) => s.reason),
    ["internal-text", "internal-text"]
  );
  const report = JSON.stringify(skipped);
  assert.equal(report.includes("공급가"), false);
  assert.equal(report.includes("망고"), false);
});

test("검색태그: 10개·100자·공백 없음·중복 제거", () => {
  assert.equal(normalizeSearchTag("a b|a|c| |d"), "ab|a|c|d");
  assert.equal(normalizeSearchTag(Array.from({ length: 15 }, (_, i) => `t${i}`).join("|")).split("|").length, 10);
  assert.ok(Array.from(normalizeSearchTag(Array.from({ length: 10 }, () => "가".repeat(20)).map((s, i) => s + i).join("|"))).length <= 100);
});
