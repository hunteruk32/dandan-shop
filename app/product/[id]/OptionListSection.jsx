"use client";

import { usePurchase } from "./PurchaseProvider";
import OptionList from "./OptionList";

// 옵션이 여러 개인 일반 상품은 모바일에서 하단 바의 "구매하기" 시트에서 옵션을 고르므로 중간 목록은 숨긴다.
// 여러 품목을 한 번에 담는 상품(multi)·옵션이 1개 이하인 상품은 그대로 보여준다. PC는 항상 보인다.
export default function OptionListSection({ options }) {
  const { multi } = usePurchase();
  const sheetMode = !multi && options.length > 1;
  return (
    <div className={sheetMode ? "pd-hide-mobile" : undefined}>
      <OptionList options={options} />
    </div>
  );
}
