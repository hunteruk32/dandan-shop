// 방문자를 구분하기 위한 익명 세션 쿠키 이름. middleware.js와 트래킹 API가 공유한다.
export const VISITOR_COOKIE = "dandan_sid";

// 첫 유입 시의 utm_source를 저장하는 쿠키. middleware.js가 최초 1회만 기록하고,
// 이후 주문 접수(app/api/order)에서 읽어서 주문과 함께 남긴다.
export const UTM_SOURCE_COOKIE = "dandan_utm_source";

// 사장님(관리자) 브라우저 표시용 쿠키. 관리자 로그인 세션이 있는 브라우저에 middleware.js가 붙이고,
// 이 쿠키가 있으면 방문 통계(pageview/add_to_cart)와 GA 수집에서 제외한다 — IP가 바뀌어도 동작한다.
export const OWNER_COOKIE = "dandan_owner";
