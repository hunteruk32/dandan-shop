// "이번 주 베스트" 고르는 기준 — 코드가 매번 최근 판매로 다시 계산한다 (손으로 바꿀 필요 없음).
//
// 점수 = 최근 3일 판매 × 3 + 최근 7일 판매 × 2 + 최근 14일 판매 × 1
//   → 최근에 팔린 상품이 위로 올라오고, 며칠 안 팔리면 자연스럽게 내려간다.
// 동점이면: 누적 판매 → 누적 클릭 순 (시트 순서로 정해지지 않게).
// 판매가 있는 상품이 4개 미만이면 모자란 칸은 "30일 → 누적 판매 → 클릭" 순으로 채운다.
export const BEST_COUNT = 4;
export const BEST_WEIGHTS = { d3: 3, d7: 2, d14: 1 };

export function pickBest(products, s, n = BEST_COUNT) {
  const get = (m, p) => (m && m[p.name]) || 0;
  const rows = products
    .filter((p) => p.status !== "품절")
    .map((p) => ({
      p,
      score: BEST_WEIGHTS.d3 * get(s.d3, p) + BEST_WEIGHTS.d7 * get(s.d7, p) + BEST_WEIGHTS.d14 * get(s.d14, p),
      d30: get(s.d30, p),
      all: get(s.all, p),
      clicks: (s.clicks && s.clicks[p.id]) || 0,
    }));
  const tie = (a, b) => b.all - a.all || b.clicks - a.clicks;
  const top = rows.filter((r) => r.score > 0).sort((a, b) => b.score - a.score || tie(a, b));
  const picked = top.slice(0, n);
  if (picked.length < n) {
    const used = new Set(picked.map((r) => r.p.id));
    const rest = rows
      .filter((r) => !used.has(r.p.id))
      .sort((a, b) => b.d30 - a.d30 || tie(a, b));
    picked.push(...rest.slice(0, n - picked.length));
  }
  return picked.map((r) => r.p);
}
