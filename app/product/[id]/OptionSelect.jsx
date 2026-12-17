"use client";

import { useEffect, useRef, useState } from "react";

// 기기 기본 선택창은 글자 크기를 조절할 수 없어(폰 글꼴 설정 따라 커짐) 직접 만든 목록으로 대체.
// items: [{ label, sub? }]
export default function OptionSelect({ items, value, onChange, ariaLabel, buttonStyle }) {
  const [open, setOpen] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cur = items[value];
  return (
    <div className="os-wrap">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 6,
          width: "100%",
          textAlign: "left",
          border: "1px solid var(--line)",
          borderRadius: 6,
          background: "#fff",
          color: "var(--ink)",
          cursor: "pointer",
          fontFamily: "inherit",
          ...buttonStyle,
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>{cur ? cur.label : ""}</span>
        <span aria-hidden style={{ fontSize: 10, flexShrink: 0 }}>▼</span>
      </button>
      {open && (
        <>
          <div className="os-backdrop" onClick={() => setOpen(false)} />
          <div role="listbox" className="os-panel">
            {items.map((it, i) => (
              <button
                key={i}
                type="button"
                role="option"
                aria-selected={i === value}
                className="os-item"
                data-on={i === value ? "1" : undefined}
                onClick={() => {
                  onChange(i);
                  setOpen(false);
                }}
              >
                <span>{it.label}</span>
                <span aria-hidden style={{ fontSize: 13 }}>{i === value ? "✓" : ""}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
