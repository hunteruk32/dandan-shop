"use client";

import { HOLIDAY_SHIPPING_NOTICE_TEXT } from "@/lib/holidayShippingNotice";
import useHolidayShippingNoticeActive from "./useHolidayShippingNoticeActive";

export default function HolidayShippingNoticeLine({ active: serverActive, style }) {
  const active = useHolidayShippingNoticeActive(serverActive);
  if (!active) return null;

  return (
    <p className="holiday-shipping-notice-line" role="note" style={style}>
      {HOLIDAY_SHIPPING_NOTICE_TEXT}
    </p>
  );
}
