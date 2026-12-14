"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import PageTitleRow from "../PageTitleRow";

export default function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneTaken, setPhoneTaken] = useState(false);

  const checkPhone = async () => {
    const normalized = phone.replace(/[^0-9]/g, "");
    if (normalized.length < 9) {
      setPhoneTaken(false);
      return;
    }
    try {
      const res = await fetch(`/api/auth/check-phone?phone=${encodeURIComponent(normalized)}`);
      const data = await res.json();
      setPhoneTaken(!!data.exists);
    } catch {
      setPhoneTaken(false);
    }
  };

  const submit = async () => {
    if (!phone.trim() || !password.trim()) return;
    if (password !== password2) {
      setError("비밀번호가 서로 달라요.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "회원가입에 실패했어요.");
      router.push(`/taste?next=${encodeURIComponent(next)}`);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wrap">
      <PageTitleRow title="회원가입" />
      <a
        href={`/api/auth/kakao?next=${encodeURIComponent(next)}`}
        className="btn"
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", background: "#FEE500", color: "#191600", border: "none" }}
      >
        카카오로 3초 만에 시작하기
      </a>
      <a
        href={`/api/auth/naver?next=${encodeURIComponent(next)}`}
        className="btn"
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", marginTop: 8, background: "#03C75A", color: "#fff", border: "none" }}
      >
        N 네이버로 3초 만에 시작하기
      </a>
      <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0" }}>
        <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
        <span style={{ fontSize: 12, color: "var(--muted)" }}>또는 전화번호로 가입</span>
        <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
      </div>
      <label style={{ fontSize: 13, fontWeight: 700 }}>전화번호</label>
      <input
        className="input"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        onBlur={checkPhone}
        placeholder="010-0000-0000"
      />
      {phoneTaken && (
        <p style={{ fontSize: 12, color: "var(--error)", marginTop: 6 }}>
          이미 가입된 전화번호예요.{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ color: "var(--ink)", fontWeight: 700 }}>
            로그인
          </Link>
          {" "}또는{" "}
          <Link href="/forgot-password" style={{ color: "var(--ink)", fontWeight: 700 }}>
            비밀번호 찾기
          </Link>
          를 이용해주세요.
        </p>
      )}

      <label style={{ fontSize: 13, fontWeight: 700, marginTop: 10, display: "block" }}>비밀번호</label>
      <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="4자 이상" />

      <label style={{ fontSize: 13, fontWeight: 700, marginTop: 10, display: "block" }}>비밀번호 확인</label>
      <input
        className="input"
        type="password"
        value={password2}
        onChange={(e) => setPassword2(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      />

      {error && <p style={{ color: "var(--error)", fontSize: 13, marginTop: 8 }}>{error}</p>}

      <button className="btn" style={{ marginTop: 14, width: "100%" }} onClick={submit} disabled={loading}>
        {loading ? "가입 중…" : "회원가입"}
      </button>

      <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 14, textAlign: "center" }}>
        이미 계정이 있으신가요?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ color: "var(--ink)", fontWeight: 700 }}>
          로그인
        </Link>
      </p>
    </div>
  );
}
