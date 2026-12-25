import test from "node:test";
import assert from "node:assert/strict";
import {
  HOLIDAY_SHIPPING_NOTICE_HIDE_AT_MS,
  HOLIDAY_SHIPPING_NOTICE_TEXT,
  isHolidayShippingNoticeActive,
} from "./holidayShippingNotice.js";

test("holiday notice stays visible through 2027-01-01 23:59:59 KST", () => {
  assert.equal(isHolidayShippingNoticeActive(Date.parse("2026-12-23T10:00:00+09:00")), true);
  assert.equal(isHolidayShippingNoticeActive(Date.parse("2027-01-01T23:59:59+09:00")), true);
  assert.equal(isHolidayShippingNoticeActive(HOLIDAY_SHIPPING_NOTICE_HIDE_AT_MS - 1), true);
});

test("holiday notice hides starting 2027-01-02 00:00:00 KST", () => {
  assert.equal(isHolidayShippingNoticeActive(Date.parse("2027-01-02T00:00:00+09:00")), false);
  assert.equal(isHolidayShippingNoticeActive(HOLIDAY_SHIPPING_NOTICE_HIDE_AT_MS), false);
  assert.equal(isHolidayShippingNoticeActive(Date.parse("2027-01-02T00:00:01+09:00")), false);
});

test("holiday notice copy uses only the stated holiday dates", () => {
  assert.equal(
    HOLIDAY_SHIPPING_NOTICE_TEXT,
    "12/24(목)~12/25(금), 12/31(목)~1/1(금) 발송 휴무(출고 없음) · 휴무 중 주문은 휴무가 끝난 뒤 순차 발송됩니다."
  );
  assert.equal(HOLIDAY_SHIPPING_NOTICE_TEXT.includes("13:30"), false);
  assert.equal(HOLIDAY_SHIPPING_NOTICE_TEXT.includes("오후 2시"), false);
});
