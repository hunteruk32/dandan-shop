// 밀어서 팔아야 하는 상품 — "지금 많이 찾아요"에 의무적으로 1~2개 끼워 넣는다.
// 새로 밀 상품이 생기면 { id, until: "YYYY-MM-DD" } 한 줄 추가 (until 날짜 끝(KST)까지 노출, 생략하면 계속).
// 이미 이번 주 베스트·단단 PICK에 나오는 상품은 중복이라 자동으로 건너뛴다. 최대 2개.
export const PUSH_MAX = 2;
export const PUSH_PICKS = [
  // { id: "p000", until: "2026-12-31" }, // 예시
];

export function activePushIds(now = Date.now(), picks = PUSH_PICKS) {
  return picks
    .filter((p) => {
      if (!p.until) return true;
      const end = new Date(`${p.until}T23:59:59+09:00`).getTime();
      return Number.isFinite(end) && now <= end;
    })
    .map((p) => p.id);
}
