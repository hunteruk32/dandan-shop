"use client";

import { usePurchase } from "./PurchaseProvider";
import { groupKindCapacity } from "@/lib/optionGroups";
import { getDiscount } from "@/lib/pricing";

// 모바일용 "한눈에 보는" 옵션 선택. 등급×무게, 크기×구분처럼 두 축으로 나뉘는 옵션은 표로,
// 그 밖의 옵션은 한 줄씩 가격과 함께 펼쳐 보여 준다. 선택은 구매 바·시트와 공유된다.
export default function OptionMatrix({ options, maxHeight }) {
  const { optionIndex, setOptionIndex } = usePurchase();
  const sel = Number(optionIndex);
  const groups = groupKindCapacity(options);
  const aligned = groups && groups.meta?.capOnly;

  const on = (i) => i === sel;
  const cellBase = (active) => ({
    border: active ? "2px solid var(--ink)" : "1px solid var(--line)",
    background: active ? "#f8f9fa" : "#fff",
    borderRadius: 10,
    cursor: "pointer",
    fontFamily: "inherit",
    color: "var(--ink)",
    padding: active ? 0 : 1,
  });

  if (aligned) {
    const caps = groups[0].items.map((it) => it.cap);
    const cols = `64px repeat(${caps.length}, minmax(0, 1fr))`;
    return (
      <div role="radiogroup" aria-label="옵션 선택" style={{ display: "grid", gridTemplateColumns: cols, gap: 6, alignItems: "stretch" }}>
        <div />
        {caps.map((c) => (
          <div key={c} style={{ textAlign: "center", fontSize: 12, fontWeight: 700, color: "var(--muted)", paddingBottom: 2 }}>{c}</div>
        ))}
        {groups.map((g) => (
          <Row key={g.kind} g={g} caps={caps} on={on} cellBase={cellBase} setOptionIndex={setOptionIndex} />
        ))}
      </div>
    );
  }

  return (
    <div role="radiogroup" aria-label="옵션 선택" style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight, overflowY: maxHeight ? "auto" : undefined }}>
      {options.map((o, i) => {
        const d = getDiscount(o.listPrice, o.price);
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={on(i)}
            onClick={() => setOptionIndex(i)}
            style={{ ...cellBase(on(i)), display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 46, padding: "6px 12px", textAlign: "left" }}
          >
            <span style={{ fontSize: 14, fontWeight: on(i) ? 800 : 600 }}>{o.name}</span>
            <span style={{ display: "flex", alignItems: "baseline", gap: 6, flexShrink: 0 }}>
              {d ? <span style={{ fontSize: 12, fontWeight: 800 }}>{d.rate}%</span> : null}
              <b style={{ fontSize: 15 }}>{o.price.toLocaleString()}원</b>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Row({ g, caps, on, cellBase, setOptionIndex }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", fontSize: 14, fontWeight: 800 }}>{g.kind}</div>
      {caps.map((c) => {
        const it = g.items.find((x) => x.cap === c);
        if (!it) return <div key={c} />;
        const d = getDiscount(it.option.listPrice, it.option.price);
        const active = on(it.index);
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${g.kind} ${c} ${it.option.price.toLocaleString()}원`}
            onClick={() => setOptionIndex(it.index)}
            style={{ ...cellBase(active), minHeight: 52, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: active ? 0 : 1 }}
          >
            <b style={{ fontSize: 14 }}>{it.option.price.toLocaleString()}원</b>
            {d ? <span style={{ fontSize: 11, color: "var(--muted)" }}>{d.rate}%↓</span> : null}
          </button>
        );
      })}
    </>
  );
}
