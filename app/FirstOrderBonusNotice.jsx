"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { REWARD_USE_MIN_ORDER_AMOUNT } from "@/lib/rewardPoints";
import {
  WELCOME_POINTS_AMOUNT,
  WELCOME_POINTS_MIN_ORDER,
  WELCOME_COUPON_COUNT,
  WELCOME_COUPON_VALID_DAYS,
} from "@/lib/welcomeBenefits";

const STORAGE_KEY = "dandan-first-order-bonus-notice-dismissed-v2";
const WELCOME_BONUS_AMOUNT = 2000;

// 회원가입 유도용 — 아직 로그인하지 않은 손님에게만 홈페이지에서 크게 보여준다.
// 한 번 닫으면 다시 노출하지 않는다("오늘 하루"가 아니라 영구 닫힘).
export default function FirstOrderBonusNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // 로컬스토리지 접근이 막혀 있어도 그냥 보여준다
    }

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.phone) return; // 이미 로그인한 손님에겐 보여주지 않는다
        setShow(true);
      })
      .catch(() => {});
  }, []);

  const close = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // 저장 실패해도 그냥 닫히게 둔다
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(31,42,36,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1100,
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          background: "var(--bg)",
          borderRadius: 4,
          maxWidth: 380,
          width: "100%",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <button
          onClick={close}
          aria-label="닫기"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 28,
            height: 28,
            borderRadius: "50%",
            border: "none",
            background: "rgba(0,0,0,0.08)",
            color: "var(--ink)",
            fontSize: 16,
            lineHeight: "28px",
            cursor: "pointer",
            zIndex: 1,
          }}
        >
          ×
        </button>

        <div style={{ padding: "30px 24px 6px", textAlign: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, color: "var(--muted)", marginBottom: 8 }}>
            WELCOME
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--ink)", lineHeight: 1.35 }}>
            가입하면 바로 드려요
          </div>
        </div>

        <div style={{ padding: "14px 24px 24px" }}>
          <ul style={{ margin: "0 0 18px", padding: 0, listStyle: "none", fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>
            <BonusLine>
              <b>{WELCOME_POINTS_AMOUNT.toLocaleString()}원 포인트</b> · {WELCOME_POINTS_MIN_ORDER.toLocaleString()}원 이상 주문 시 바로 사용
            </BonusLine>
            <BonusLine>
              <b>무료배송 쿠폰 {WELCOME_COUPON_COUNT}장</b> · 가입 후 {WELCOME_COUPON_VALID_DAYS}일 안에 사용
            </BonusLine>
            <BonusLine last>
              첫 주문({REWARD_USE_MIN_ORDER_AMOUNT.toLocaleString()}원 이상) 시 <b>{WELCOME_BONUS_AMOUNT.toLocaleString()}원 추가 적립</b>
            </BonusLine>
          </ul>

          <Link
            href="/signup"
            className="btn"
            style={{ width: "100%", display: "block", textAlign: "center", boxSizing: "border-box" }}
            onClick={close}
          >
            회원가입하고 혜택받기
          </Link>
          <div style={{ textAlign: "center", marginTop: 10 }}>
            <Link href="/login" onClick={close} style={{ fontSize: 12.5, color: "var(--muted)" }}>
              이미 회원이신가요? 로그인
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function BonusLine({ children, last }) {
  return (
    <li style={{ display: "flex", gap: 8, marginBottom: last ? 0 : 8 }}>
      <span style={{ color: "var(--ink)", fontWeight: 800, flexShrink: 0 }}>·</span>
      <span>{children}</span>
    </li>
  );
}
