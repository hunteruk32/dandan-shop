"use client";

import { useEffect, useState } from "react";
import { DEFAULT_CUTOFF_TIME } from "@/lib/shippingNotice";

// 마감 시각까지 남은 시간을 1초 단위로 보여준다. cutoffTime은 "HH:MM" 형식(예: "08:30",
// "14:00") — 상품마다 다를 수 있어 lib/sheet.js가 정한 product.shippingCutoff를 그대로 받는다.
// 형식을 알아볼 수 없으면 전체 기본 마감(08:30)으로 대신한다.
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

function parseCutoff(cutoffTime) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(cutoffTime || "").trim());
  if (!m) return parseCutoff(DEFAULT_CUTOFF_TIME);
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour > 23 || minute > 59) return parseCutoff(DEFAULT_CUTOFF_TIME);
  return { hour, minute };
}

function msUntilNextCutoff(now, cutoffTime) {
  const { hour, minute } = parseCutoff(cutoffTime);
  const kstNow = new Date(now.getTime() + KST_OFFSET_MS);
  const cutoffToday = new Date(
    Date.UTC(kstNow.getUTCFullYear(), kstNow.getUTCMonth(), kstNow.getUTCDate(), hour, minute, 0)
  );
  let cutoff = cutoffToday;
  if (kstNow.getTime() >= cutoffToday.getTime()) {
    cutoff = new Date(cutoffToday.getTime() + 24 * 60 * 60 * 1000);
  }
  return cutoff.getTime() - kstNow.getTime();
}

function formatRemaining(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function ShippingCutoffTimer({ cutoffTime = DEFAULT_CUTOFF_TIME }) {
  const [remainingMs, setRemainingMs] = useState(null);

  useEffect(() => {
    const tick = () => setRemainingMs(msUntilNextCutoff(new Date(), cutoffTime));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [cutoffTime]);

  if (remainingMs === null) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "9px 12px",
        border: "1px solid var(--line)",
        borderRadius: 4,
        background: "var(--bg-soft)",
        fontSize: 13,
        marginTop: 12,
      }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      <span style={{ color: "var(--text)" }}>
        오늘 발송 마감까지{" "}
        <b style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{formatRemaining(remainingMs)}</b>{" "}
        남음
      </span>
    </div>
  );
}
