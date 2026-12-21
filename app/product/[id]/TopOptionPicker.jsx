"use client";

import OptionList from "./OptionList";

// 모바일 상품 페이지 맨 위(가격 바로 아래)에서 옵션을 바로 골라 둘 수 있게(쿠팡식: 등급 버튼 → 무게 목록) 한다.
// 고른 옵션은 하단 바의 옵션 버튼·시트와 공유된다. PC는 오른쪽 주문 패널이 있어서 보이지 않는다.
export default function TopOptionPicker({ options }) {
  return (
    <section className="pd-mobile-only" aria-label="옵션 선택" style={{ marginTop: 14 }}>
      <OptionList options={options} />
    </section>
  );
}
