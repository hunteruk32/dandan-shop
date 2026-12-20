"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// 모바일 전용 햄버거 메뉴 — 누르면 카테고리를 사진 위·글씨 아래로 세로 정렬한 칸으로 보여준다.
export default function MobileMenu({ categories, categoryImages = {} }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(undefined); // undefined = 확인 전

  useEffect(() => {
    if (!open || phone !== undefined) return;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPhone(d.phone || null))
      .catch(() => setPhone(null));
  }, [open, phone]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button type="button" className="mobile-only mobile-menu-btn" aria-label="카테고리 메뉴 열기" onClick={() => setOpen(true)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <div className="mobile-menu-overlay" onClick={() => setOpen(false)}>
          <div className="mobile-menu-panel" role="dialog" aria-label="카테고리" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-menu-head">
              <b>카테고리</b>
              <button type="button" aria-label="닫기" onClick={() => setOpen(false)}>×</button>
            </div>
            <div className="mobile-menu-account">
              {phone ? (
                <Link href="/mypage" onClick={() => setOpen(false)}>마이페이지</Link>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)}>로그인</Link>
                  <Link href="/signup" onClick={() => setOpen(false)}>회원가입</Link>
                </>
              )}
            </div>
            <Link href="/#products" className="mobile-menu-all" onClick={() => setOpen(false)}>
              전체 상품 보기
            </Link>
            <Link href="/reviews" className="mobile-menu-all" onClick={() => setOpen(false)}>
              구매 후기 모아보기
            </Link>
            <div className="mobile-menu-grid">
              {categories.map((c) => (
                <Link
                  key={c}
                  href={`/?category=${encodeURIComponent(c)}#products`}
                  className="mobile-menu-item"
                  onClick={() => setOpen(false)}
                >
                  <span className="mobile-menu-thumb">
                    {categoryImages[c] ? <img src={categoryImages[c]} alt={c} loading="lazy" /> : null}
                  </span>
                  <span className="mobile-menu-label">{c}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
