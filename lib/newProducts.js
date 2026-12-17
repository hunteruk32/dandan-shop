// "신상" 고르는 기준 — 마스터시트 date 칸(등록일, YYYYMMDD)이 최근 14일 안인 상품.
//  - 주문가능 상품만, 가장 최근에 등록한 순서, 최대 6개
//  - 이번 주 베스트·단단 PICK·지금 많이 찾아요에 이미 나오는 상품은 뺀다(중복 방지)
//  - 2개 미만이면 섹션을 숨긴다
export const NEW_DAYS = 14;
export const NEW_MAX = 6;
export const NEW_MIN_SHOWN = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

// "20261217" → 그날 0시(KST)의 시각. 형식이 다르면 NaN.
export function registeredAt(date) {
  const m = String(date || "").match(/^(\d{4})(\d{2})(\d{2})$/);
  return m ? new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00+09:00`).getTime() : NaN;
}

export function pickNew(products, excludeIds = [], now = Date.now(), days = NEW_DAYS) {
  const excluded = new Set(excludeIds);
  return products
    .filter((p) => p.status === "주문가능" && !excluded.has(p.id))
    .map((p) => ({ p, at: registeredAt(p.date) }))
    .filter((x) => Number.isFinite(x.at) && x.at <= now + DAY_MS && now - x.at < days * DAY_MS)
    .sort((a, b) => b.at - a.at)
    .slice(0, NEW_MAX)
    .map((x) => x.p);
}
