"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// 로그인/마이페이지 진입점. 아이콘 하나로 간결하게 — 로그인 전이면 /login,
// 로그인 후면 /mypage로 이동한다(적립금·로그아웃은 마이페이지 안에서 처리).
export default function AuthStatus({ dark = true }) {
  const [phone, setPhone] = useState(undefined); // undefined = loading

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setPhone(data.phone))
      .catch(() => setPhone(null));
  }, []);

  if (phone === undefined) return null;

  const color = dark ? "var(--bg)" : "var(--ink)";

  return (
    <Link
      href={phone ? "/mypage" : "/login"}
      aria-label={phone ? "마이페이지" : "로그인"}
      style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, color }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </svg>
    </Link>
  );
}
