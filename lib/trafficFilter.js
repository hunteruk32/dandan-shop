import { OWNER_COOKIE } from "./constants.js";

// 특정 IP(사장님 본인 컴퓨터 등)에서의 접속을 방문 통계에서 빼기 위한 필터.
// EXCLUDED_VISITOR_IPS 환경변수에 쉼표로 구분된 IP 목록을 넣어두면, 그 IP에서 온
// pageview/add_to_cart 기록은 조용히 건너뛴다(저장은 안 하지만 응답은 정상 처리).
function clientIp(headersList) {
  const forwarded = headersList.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0]?.trim();
  return first || headersList.get("x-real-ip") || "";
}

export function isExcludedVisitorIp(headersList, cookieStore) {
  if (cookieStore?.get(OWNER_COOKIE)?.value) return true;
  const excluded = String(process.env.EXCLUDED_VISITOR_IPS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (excluded.length === 0) return false;
  const ip = clientIp(headersList);
  return !!ip && excluded.includes(ip);
}
