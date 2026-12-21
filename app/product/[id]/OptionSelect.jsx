"use client";

import { useEffect, useRef, useState } from "react";

// 기기 기본 선택창은 글자 크기를 조절할 수 없어(폰 글꼴 설정 따라 커짐) 직접 만든 목록으로 대체.
// items: [{ label, sub? }]
export default function OptionSelect({ items, value, onChange, ariaLabel, buttonStyle }) {
  const [open, setOpen] = useState(false);
  const listRef = useRef(null);
  const btnRef = useRef(null);
  // PC: 우측 고정 패널 안에서 목록이 화면 아래로 잘리지 않도록, 남는 공간이 넓은 쪽(위/아래)으로 열고 높이를 맞춘다.
  const [place, setPlace] = useState(null);

  const openList = () => {
    let next = null;
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 900px)").matches && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      const below = window.innerHeight - r.bottom - 16;
      const head = document.querySelector(".site-header");
      const headBottom = head ? head.getBoundingClientRect().bottom : 0;
      const above = r.top - Math.max(headBottom, 0) - 8;
      const want = Math.min(320, items.length * 64);
      const up = below < want && above > below;
      next = { up, maxH: Math.max(160, Math.min(320, up ? above : below)) };
    }
    setPlace(next);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    // 모바일(하단 시트)만 뒤 화면 스크롤을 잠근다. PC는 잠그면 스크롤바가 사라져 화면이 좌우로 흔들리므로
    // 잠그지 않고, 대신 페이지가 스크롤되면 목록을 닫는다.
    const desktop = window.matchMedia("(min-width: 900px)").matches;
    const prev = document.body.style.overflow;
    if (!desktop) document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onScroll = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    if (desktop) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (!desktop) document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (desktop) window.removeEventListener("scroll", onScroll);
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
        ref={btnRef}
        onClick={openList}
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
          <div
            role="listbox"
            className="os-panel"
            style={
              place
                ? place.up
                  ? { top: "auto", bottom: "calc(100% + 4px)", maxHeight: place.maxH }
                  : { maxHeight: place.maxH }
                : undefined
            }
          >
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
