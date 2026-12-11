"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dismissForToday, isDismissedToday } from "@/lib/dismissToday";

const KEY = "dandan_signup_popup";

// 비회원에게만 보이는 회원가입 혜택 팝업 (이미지 + 투명 CTA 링크)
export default function SignupPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // 미리보기: 주소 뒤에 ?popup=1 을 붙이면 로그인/숨김 상태와 무관하게 항상 표시
    try {
      if (new URLSearchParams(window.location.search).get("popup") === "1") {
        setOpen(true);
        return;
      }
    } catch {}
    if (isDismissedToday(KEY)) return;
    let alive = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && !(d && d.phone)) setOpen(true);
      })
      .catch(() => {
        if (alive) setOpen(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!open) return null;
  const close = () => setOpen(false);

  return (
    <div
      role="dialog"
      aria-label="회원가입 혜택 안내"
      onClick={close}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16,
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", lineHeight: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/popup/welcome-benefit.jpg" alt="회원가입 혜택: 3,000원 포인트, 무료배송 쿠폰 2장" style={{ width: "100%", height: "auto", display: "block" }} />
          <Link
            href="/signup"
            aria-label="가입하고 혜택 받기"
            style={{ position: "absolute", left: "11%", width: "78%", top: "82.9%", height: "7.6%" }}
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
          <button
            type="button"
            onClick={close}
            style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 4 }}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
