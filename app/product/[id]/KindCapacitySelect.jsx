"use client";

import { usePurchase } from "./PurchaseProvider";
import OptionSelect from "./OptionSelect";
import { indexForKind, locate } from "@/lib/optionGroups";

// 주문 패널·하단 바용: "종류" 와 "용량" 두 칸으로 나눈 옵션 선택. 선택은 옵션 목록과 공유된다.
export default function KindCapacitySelect({ groups, buttonStyle, gap = 8, showPrice = true }) {
  const { optionIndex, setOptionIndex } = usePurchase();
  const { kind, cap } = locate(groups, optionIndex);
  const active = groups.find((g) => g.kind === kind) || groups[0];
  return (
    <div style={{ display: "flex", gap, minWidth: 0 }}>
      <div style={{ flex: showPrice ? "1 1 0" : "3 1 0", minWidth: 0 }}>
        <OptionSelect
          ariaLabel={`${groups.meta?.kindTitle || "종류"} 선택`}
          items={groups.map((g) => ({ label: g.kind }))}
          value={groups.indexOf(active)}
          onChange={(i) => setOptionIndex(indexForKind(groups, groups[Number(i)].kind, cap))}
          buttonStyle={buttonStyle}
        />
      </div>
      <div style={{ flex: showPrice ? "1 1 0" : "2 1 0", minWidth: 0 }}>
        <OptionSelect
          ariaLabel={`${groups.meta?.capTitle || "용량"} 선택`}
          items={active.items.map((it) => ({ label: showPrice ? `${it.cap} · ${it.option.price.toLocaleString()}원` : it.cap }))}
          value={active.items.findIndex((it) => it.cap === cap)}
          onChange={(i) => setOptionIndex(active.items[Number(i)].index)}
          buttonStyle={buttonStyle}
        />
      </div>
    </div>
  );
}
