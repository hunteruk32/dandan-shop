// 연말·연초 발송 휴무 안내. 끄려면 HOLIDAY_SHIPPING_NOTICE_ENABLED 를 false 로 바꾸거나
// 이 파일과 관련 UI를 나중에 통째로 지우면 된다. 이미지 파일은 public/product-images/에 남겨도 된다.

export const HOLIDAY_SHIPPING_NOTICE_ENABLED = true;

// 2027-01-01 23:59:59 KST까지 노출, 2027-01-02 00:00:00 KST부터 숨김.
export const HOLIDAY_SHIPPING_NOTICE_HIDE_AT = "2027-01-02T00:00:00+09:00";
export const HOLIDAY_SHIPPING_NOTICE_HIDE_AT_MS = Date.parse(HOLIDAY_SHIPPING_NOTICE_HIDE_AT);

export const HOLIDAY_SHIPPING_NOTICE_IMAGE = "/product-images/dandan_holiday_shipping_notice_20261223.jpg";

export const HOLIDAY_SHIPPING_NOTICE_TEXT =
  "12/24(목)~12/25(금), 12/31(목)~1/1(금) 발송 휴무(출고 없음) · 휴무 중 주문은 휴무가 끝난 뒤 순차 발송됩니다.";

export const HOLIDAY_SHIPPING_NOTICE_ALT =
  "연말·연초 배송 안내: 크리스마스 연휴 주문 마감 12/23(수), 휴무(발송 없음) 12/24(목)~12/25(금). 신정 연휴 주문 마감 12/30(수), 휴무(발송 없음) 12/31(목)~1/1(금). 휴무 중 주문은 휴무가 끝난 뒤 순차 발송돼요.";

export function isHolidayShippingNoticeActive(now = Date.now()) {
  if (!HOLIDAY_SHIPPING_NOTICE_ENABLED) return false;
  return now < HOLIDAY_SHIPPING_NOTICE_HIDE_AT_MS;
}
