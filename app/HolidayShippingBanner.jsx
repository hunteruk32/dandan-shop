"use client";

import {
  HOLIDAY_SHIPPING_NOTICE_ALT,
  HOLIDAY_SHIPPING_NOTICE_IMAGE,
} from "@/lib/holidayShippingNotice";
import useHolidayShippingNoticeActive from "./useHolidayShippingNoticeActive";

export default function HolidayShippingBanner({ active: serverActive }) {
  const active = useHolidayShippingNoticeActive(serverActive);
  if (!active) return null;

  return (
    <figure className="holiday-shipping-banner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={HOLIDAY_SHIPPING_NOTICE_IMAGE}
        alt={HOLIDAY_SHIPPING_NOTICE_ALT}
        width={860}
        height={996}
      />
    </figure>
  );
}
