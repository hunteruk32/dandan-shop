// 손님에게 보여주는 발송 안내.
// 기본 마감은 오전 8시 30분이지만, 상품마스터 시트의 마감 열(CUTOFF_COLUMN_KEYS)에
// 값을 채운 상품은 그 시각을 따른다. 매입처가 집하 시간이 늦어 매번 열을 채우기
// 번거로운 경우(예: 하나로3PL)를 위해 매입처 기본값(SUPPLIER_CUTOFF_OVERRIDES)도 둔다.
// 우선순위: 상품 자체의 마감 열 값 > 매입처 기본값 > 전체 기본값(DEFAULT_CUTOFF_TIME).

export const DEFAULT_CUTOFF_TIME = "08:30";

// 사장님 확인: 홍게(p105)는 마감 열에 "14:00"을 직접 넣어서 개별 적용 — 매입처가
// 이레수산이라 전체를 14시로 늦추면 안 되므로 상품 단위 예외로 둔다.
// 하나로3PL은 매입처 전체가 집하 시간이 늦어 기본값 자체를 14:00으로 둔다.
export const SUPPLIER_CUTOFF_OVERRIDES = {
  "하나로3PL": "14:00",
};

export const ISLAND_SHIPPING_NOTICE = "제주·도서산간 지역은 배송이 불가해요.";

export const CUTOFF_COLUMN_KEYS = [
  "shipping_cutoff",
  "cutoff",
  "order_deadline",
  "발송마감",
  "마감시간",
  "배송마감",
  "배송마감시간",
];

export function readShippingCutoffCell(row) {
  if (!row) return "";
  for (const key of CUTOFF_COLUMN_KEYS) {
    const value = String(row[key] ?? "").trim();
    if (value) return value;
  }
  return "";
}

// 상품의 최종 마감 시각을 정한다. cutoffCellValue는 readShippingCutoffCell()의 결과.
export function resolveOrderCutoffTime(cutoffCellValue, supplier) {
  const cell = String(cutoffCellValue || "").trim();
  if (cell) return cell;
  const supplierDefault = SUPPLIER_CUTOFF_OVERRIDES[String(supplier || "").trim()];
  return supplierDefault || DEFAULT_CUTOFF_TIME;
}

export function sameDayShippingNotice(cutoffTime) {
  return `${cutoffTime || DEFAULT_CUTOFF_TIME}까지 주문하시면 당일 발송해요.`;
}

// 사이트 전체(헤더·안내 배지 등)에서 쓰는 기본 문구. 상품 상세처럼 실제 상품의
// 마감 시각을 아는 곳에서는 이 상수 대신 sameDayShippingNotice(product.shippingCutoff)를 쓴다.
export const SAME_DAY_SHIPPING_NOTICE = sameDayShippingNotice(DEFAULT_CUTOFF_TIME);
