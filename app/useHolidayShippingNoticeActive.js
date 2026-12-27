"use client";

import { useEffect, useState } from "react";
import { isHolidayShippingNoticeActive } from "@/lib/holidayShippingNotice";

// 서버가 넘긴 값으로 첫 렌더를 맞춰 hydration mismatch를 막고,
// 마운트 뒤에는 실제 KST 시각으로 다시 확인해 ISR/정적 페이지가 만료 뒤에도 남지 않게 한다.
export default function useHolidayShippingNoticeActive(serverActive) {
  const [active, setActive] = useState(!!serverActive);

  useEffect(() => {
    setActive(isHolidayShippingNoticeActive());
  }, []);

  return active;
}
