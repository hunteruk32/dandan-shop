// 네이버 가격비교 상품 DB(EP 3.0 전체 EP) 생성기. 순수 함수만 둔다(시트·네트워크 접근 없음).
// 규격: 네이버 쇼핑파트너센터 "네이버 가격비교 EP(Engine Page) 3.0 제작 가이드"
//  - TSV(탭 구분), UTF-8(BOM 없음), 첫 줄 헤더, 모든 줄의 탭 수 = 헤더의 탭 수
//  - 필수: id, title, price_pc, link, image_link, category_name1, shipping
//  - 전체 EP는 "지금 구매 가능한 상품만" 담는다(class·update_time은 요약 EP 전용이라 넣지 않는다).
// 공급가·매입처·내부 메모는 어떤 필드에도 쓰지 않는다.
import { resolveShippingFees } from "./shipping.js";
import { NAVER_EP_META } from "./naverEpMeta.js";

export const SITE_URL = "https://www.dandan-shop.co.kr";
export const BRAND = "단단상회";

export const EP_COLUMNS = [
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
];

// 탭·줄바꿈 등 제어문자는 줄 전체를 무효로 만든다 → 공백 한 칸으로 치환.
export function tsvField(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f\u200b-\u200d\ufeff]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// 글자 수(코드포인트) 기준으로 자른다. 바이트로 자르면 한글이 깨진다.
function clip(value, max) {
  return Array.from(String(value)).slice(0, max).join("").trim();
}

// 상대 경로는 사이트 주소를 붙이고, 한글·공백 등은 퍼센트 인코딩한다(이미 인코딩된 %XX는 유지).
export function absoluteEncodedUrl(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const absolute = value.startsWith("//")
    ? `https:${value}`
    : value.startsWith("/")
      ? `${SITE_URL}${value}`
      : value;
  if (!/^https?:\/\//i.test(absolute)) return "";
  try {
    const url = new URL(absolute);
    // URL 생성자가 비ASCII 경로를 이미 인코딩해 주지만, 공백·특수문자도 확실히 맞춘다.
    const path = url.pathname
      .split("/")
      .map((seg) => encodeURIComponent(safeDecode(seg)))
      .join("/");
    return `${url.origin}${path}${url.search}`;
  } catch {
    return "";
  }
}

function safeDecode(seg) {
  try {
    return decodeURIComponent(seg);
  } catch {
    return seg;
  }
}

const PROMO_PREFIX_RE = /^\s*(\[[^\]]{1,12}\]|【[^】]{1,12}】)\s*/;

// 홍보 문구(대괄호 머리말, ★, 이모지 등)는 상품명에서 빼라는 규정(가이드 title 주의사항).
export function cleanTitle(name) {
  let cleaned = String(name || "");
  for (let i = 0; i < 3; i += 1) {
    const next = cleaned.replace(PROMO_PREFIX_RE, "");
    if (next === cleaned) break;
    cleaned = next;
  }
  cleaned = cleaned
    .replace(/[★☆♥♡❤️🔥✨]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return clip(tsvField(cleaned), 100);
}

// 검색태그: '|' 구분, 10개, 전체 100자 이내. 공백 없이.
export function normalizeSearchTag(raw) {
  const seen = new Set();
  const tags = [];
  for (const part of String(raw || "").split("|")) {
    const tag = tsvField(part).replace(/\s+/g, "");
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
    if (tags.length === 10) break;
  }
  let out = "";
  const kept = [];
  for (const tag of tags) {
    const next = kept.length ? `${out}|${tag}` : tag;
    if (Array.from(next).length > 100) break;
    out = next;
    kept.push(tag);
  }
  return out;
}

// 가이드 image_link: 255자, 파일은 4MB 미만. 글자 없는 1000 정방형은 파일명으로 구분한다.
const IMAGE_URL_MAX = 255;
const NO_TEXT_SQUARE_RE = /notext|clean_1000|ep_1000/i;
const INTERNAL_TEXT_RE = /공급가|내부\s*메모/;

// 상품 페이지 이미지가 이미 글자 없는 1000이면 그걸 쓴다(메타 표보다 시트 쪽이 새로울 수 있다).
// 아니면 메타의 대체 이미지(글자·띠가 있거나 너무 큰 썸네일용). 둘 다 없거나 255자를 넘으면 빈 문자열.
export function pickEpImage(sheetImage, metaImage) {
  const sheet = absoluteEncodedUrl(sheetImage);
  const curated = absoluteEncodedUrl(metaImage);
  const sheetOk = sheet.length > 0 && sheet.length <= IMAGE_URL_MAX;
  const curatedOk = curated.length > 0 && curated.length <= IMAGE_URL_MAX;
  if (sheetOk && NO_TEXT_SQUARE_RE.test(`${sheetImage || ""}\n${sheet}`)) return sheet;
  if (curatedOk) return curated;
  if (sheetOk) return sheet;
  return "";
}

function rowLeaksInternal(row, blockedTerms) {
  const needles = (blockedTerms || [])
    .map((term) => String(term || "").trim())
    .filter((term) => term.length >= 2);
  return EP_COLUMNS.some((col) => {
    const value = String(row[col] ?? "");
    if (INTERNAL_TEXT_RE.test(value)) return true;
    return needles.some((needle) => value.includes(needle));
  });
}

function shippingFeeFor(product) {
  const minOption = (product.options || []).find((o) => o.price === product.price);
  // 체크아웃에서 실제로 청구하는 배송비 계산을 그대로 재사용한다(수량 1, 최저가 옵션 기준).
  const [resolved] = resolveShippingFees([
    {
      productId: product.id,
      category: product.category,
      qty: 1,
      shippingFee: product.shippingFee,
      weightG: minOption?.weightG || 0,
      combinedShippingQty: product.combinedShippingQty,
    },
  ]);
  return Math.max(0, Math.round(Number(resolved.resolvedShippingFee) || 0));
}

// products: lib/sheet.js getProducts() 결과(손님용 — 매입처 필드 없음).
// blockedTerms: 매입처명. 상품명·태그에 섞여 있으면 그 행은 빼고, 사유에는 문구를 남기지 않는다.
// price_pc는 상세 페이지 상단 "N원부터"와 같은 product.price(전 옵션 최저가)다.
// 반환: { rows: [{...EP_COLUMNS}], skipped: [{ id, reason }] }
export function buildNaverEpRows(products, meta = NAVER_EP_META, blockedTerms = []) {
  const rows = [];
  const skipped = [];
  const seen = new Set();

  for (const p of products) {
    const id = tsvField(p.id);
    if (p.status !== "주문가능") {
      skipped.push({ id, reason: `status=${p.status}` });
      continue;
    }
    if (!/^[A-Za-z0-9_\- ]{1,50}$/.test(id) || seen.has(id)) {
      skipped.push({ id, reason: "invalid-or-duplicate-id" });
      continue;
    }
    const price = Math.round(Number(p.price) || 0);
    if (price < 1) {
      skipped.push({ id, reason: "no-price" });
      continue;
    }
    const title = cleanTitle(p.name);
    if (!title) {
      skipped.push({ id, reason: "no-title" });
      continue;
    }
    const extra = meta[id] || {};
    const image = pickEpImage(p.image, extra.image);
    if (!image) {
      skipped.push({ id, reason: "no-image" });
      continue;
    }

    const link = `${SITE_URL}/product/${encodeURIComponent(id)}`;
    const row = {
      id,
      title,
      price_pc: price,
      link,
      mobile_link: link,
      image_link: image,
      category_name1: "식품",
      category_name2: clip(tsvField(p.category), 50),
      shipping: shippingFeeFor(p),
      brand: BRAND,
      maker: BRAND,
      origin: clip(tsvField(extra.origin), 30),
      search_tag: normalizeSearchTag(extra.tags),
    };
    // id는 써먹은 것으로 보고, 같은 id가 뒤에 다시 나와도 넣지 않는다.
    seen.add(id);
    if (rowLeaksInternal(row, blockedTerms)) {
      skipped.push({ id, reason: "internal-text" });
      continue;
    }
    rows.push(row);
  }
  return { rows, skipped };
}

export function rowsToTsv(rows) {
  const lines = [EP_COLUMNS.join("\t")];
  for (const row of rows) {
    lines.push(EP_COLUMNS.map((col) => tsvField(row[col])).join("\t"));
  }
  // 마지막 줄 끝에도 개행 하나. BOM은 붙이지 않는다(가이드: BOM 없는 UTF-8).
  return `${lines.join("\n")}\n`;
}
