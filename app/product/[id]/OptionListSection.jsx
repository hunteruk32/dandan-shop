"use client";

import { usePurchase } from "./PurchaseProvider";
import OptionList from "./OptionList";

// 모바일은 하단 고정 바에 같은 옵션 선택이 있으므로 중간의 버튼형 옵션 목록은 숨긴다.
// 여러 품목을 한 번에 담는 상품(multi)은 하단 바에서 고를 수 없어서 그대로 보여준다. PC는 항상 보인다.
export default function OptionListSection({ options }) {
  const { multi } = usePurchase();
  return (
    <div className={multi ? undefined : "pd-hide-mobile"}>
      <OptionList options={options} />
    </div>
  );
}
