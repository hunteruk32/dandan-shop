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
    <>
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
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}
        >
          <div
            role="listbox"
            ref={listRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 560,
              maxHeight: "70vh",
              overflowY: "auto",
              background: "#fff",
              borderRadius: "14px 14px 0 0",
              padding: "6px 0 calc(8px + env(safe-area-inset-bottom, 0px))",
            }}
          >
            {items.map((it, i) => (
              <button
                key={i}
                type="button"
                role="option"
                aria-selected={i === value}
                onClick={() => {
                  onChange(i);
                  setOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 16px",
                  fontSize: 14,
                  lineHeight: 1.4,
                  fontWeight: i === value ? 800 : 500,
                  background: i === value ? "#f5f6f8" : "#fff",
                  color: "var(--ink)",
                  border: 0,
                  borderBottom: "1px solid var(--line)",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <span>{it.label}</span>
                <span aria-hidden style={{ fontSize: 13 }}>{i === value ? "✓" : ""}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
