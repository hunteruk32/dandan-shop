"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 이 브라우저로 접속했던 과거 방문 기록을 통계에서 지운다(관리자 로그인 상태에서만 동작).
export default function PurgeMyTrafficButton() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!confirm("이 브라우저로 접속했던 과거 방문 기록을 통계에서 모두 지울까요? (되돌릴 수 없어요)")) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/purge-my-traffic", { method: "POST" });
      const data = await res.json();
      setMsg(data.ok ? `${data.deleted.toLocaleString()}건을 지웠어요.` : data.error || "실패했어요.");
      if (data.ok) router.refresh();
    } catch {
      setMsg("요청 중 오류가 났어요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <button
        onClick={run}
        disabled={busy}
        style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", background: "none", border: "none", cursor: "pointer" }}
      >
        내 접속기록 지우기
      </button>
      {msg ? <span style={{ fontSize: 12, color: "var(--muted)" }}>{msg}</span> : null}
    </span>
  );
}
