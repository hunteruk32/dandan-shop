"use client";

import { useEffect, useState } from "react";
import { dismissForToday, isDismissedToday } from "@/lib/dismissToday";

const KEY = "dandan_notice_yearend_2026";
// 2027-01-01(금)까지 노출 → 1/2 00:00(KST) 이후에는 자동으로 사라진다.
const UNTIL = Date.parse("2027-01-02T00:00:00+09:00");

// 연말·연초 배송 안내 팝업 (모든 방문자, 홈 화면). 미리보기: 주소 뒤에 ?notice=1
export default function NoticePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get("notice") === "1") {
        setOpen(true);
        return;
      }
    } catch {}
    if (Date.now() >= UNTIL || isDismissedToday(KEY)) return;
    setOpen(true);
  }, []);

  if (!open) return null;
  const close = () => setOpen(false);

  return (
    <div
      role="dialog"
      aria-label="연말·연초 배송 안내"
      onClick={close}
      style={{
        position: "fixed", inset: 0, zIndex: 1001,
        background: "rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16,
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", lineHeight: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/popup/yearend-notice-20261222.jpg"
            alt="연말·연초 배송 안내: 주문 마감 12/23(수)·12/30(수), 휴무 12/24~12/25·12/31~1/1"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
          <button
            type="button"
            onClick={close}
            aria-label="닫기"
            style={{
              position: "absolute", top: 8, right: 8, width: 32, height: 32,
              borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)",
              color: "#fff", fontSize: 20, lineHeight: "32px", cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 13 }}>
          <button
            type="button"
            onClick={() => { dismissForToday(KEY); close(); }}
            style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 4 }}
          >
            오늘 하루 보지 않기
          </button>
          <button type="button" onClick={close} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 4 }}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
