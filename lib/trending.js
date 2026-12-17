// "지금 많이 찾아요" 고르는 기준 — 이번 주 베스트·단단 PICK과 겹치지 않게, 최근 7일 반응으로 뽑는다.
//
// 1) 후보에서 뺀다: 이번 주 베스트 노출 상품, 단단 PICK 전체(카드뉴스·md_pick), 품절·주문불가 상품
// 2) 점수 = 최근 7일 상세페이지 본 방문자 수 + 담기한 방문자 수 × 5  (같은 방문자는 1번만 센다)
//    - 새로고침을 반복해도 점수가 안 오르고, 담기까지 간 상품이 위로 올라온다
// 3) 최소 기준: 본 방문자 5명 이상 (우연한 몇 번의 클릭으로는 못 올라오게)
// 4) 최대 6개, 3개가 안 되면 섹션을 숨긴다 (빈약해 보이지 않게)
export const TRENDING_DAYS = 7;
export const TRENDING_MIN_VIEWERS = 5;
export const TRENDING_CART_WEIGHT = 5;
export const TRENDING_MAX = 6;
export const TRENDING_MIN_SHOWN = 3;

// pushIds: 꼭 밀어야 하는 상품 — 최대 PUSH_MAX개를 2번째·4번째 칸에 끼워 넣는다(주문가능일 때만, 베스트·PICK과 중복이면 제외).
export function pickTrending(products, counts, excludeIds = [], pushIds = [], pushMax = 2) {
  const excluded = new Set(excludeIds);
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const pushed = [];
  for (const id of pushIds) {
    const p = byId[id];
    if (p && p.status === "주문가능" && !excluded.has(id) && !pushed.includes(p)) pushed.push(p);
    if (pushed.length >= pushMax) break;
  }
  const pushedIds = new Set(pushed.map((p) => p.id));
  const natural = products
    .filter((p) => p.status === "주문가능" && !excluded.has(p.id) && !pushedIds.has(p.id))
    .map((p) => {
      const c = counts[p.id] || { viewers: 0, carters: 0 };
      return { p, viewers: c.viewers, score: c.viewers + TRENDING_CART_WEIGHT * c.carters };
    })
    .filter((x) => x.viewers >= TRENDING_MIN_VIEWERS)
    .sort((a, b) => b.score - a.score || b.viewers - a.viewers)
    .slice(0, TRENDING_MAX - pushed.length)
    .map((x) => x.p);
  const out = natural.slice();
  pushed.forEach((p, i) => out.splice(Math.min(1 + 2 * i, out.length), 0, p));
  return out;
}
