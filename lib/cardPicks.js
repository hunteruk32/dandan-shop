// 오픈톡 "오늘의 한 상품" 카드뉴스로 올린 상품은 올린 날부터 10일 동안 메인 "이번주 단단 PICK"에 자동으로 걸린다.
// 새 카드를 올릴 때마다 맨 위에 { id, from: "YYYY-MM-DD" } 한 줄만 추가하면 된다(10일이 지나면 저절로 빠진다).
export const CARD_PICK_DAYS = 10;

export const CARD_PICKS = [
  { id: "p169", from: "2026-12-22" }, // 제주 은갈치
  { id: "p172", from: "2026-12-22" }, // 제주 월동무
  { id: "p149", from: "2026-12-22" }, // 제주 조생감귤
  { id: "p001", from: "2026-12-21" }, // 소곱창모둠세트 610g
  { id: "p131", from: "2026-12-21" }, // 여수 자연산 새조개 (생물·급냉)
  { id: "p115", from: "2026-12-16" }, // 벌교 새꼬막 1kg
  { id: "p104", from: "2026-12-16" }, // 대방어 필렛
  { id: "p083", from: "2026-12-18" }, // 자포니카 민물장어 손질 1kg
  { id: "p037", from: "2026-12-18" }, // 강경젓갈 16종 골라담기
];

const DAY_MS = 24 * 60 * 60 * 1000;

// 한국 시간 기준 날짜(YYYY-MM-DD) → 그날 0시(KST)의 시각
function kstStart(dateStr) {
  return new Date(`${dateStr}T00:00:00+09:00`).getTime();
}

// 지금 걸려 있는 카드 PICK의 상품 id를 최신 카드 순으로 돌려준다.
export function activeCardPickIds(now = Date.now(), picks = CARD_PICKS, days = CARD_PICK_DAYS) {
  return picks
    .filter((p) => {
      const start = kstStart(p.from);
      return Number.isFinite(start) && now >= start && now < start + days * DAY_MS;
    })
    .sort((a, b) => kstStart(b.from) - kstStart(a.from))
    .map((p) => p.id);
}
