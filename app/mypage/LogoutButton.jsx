"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };
  return (
    <button
      onClick={logout}
      style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", background: "none", border: "none", padding: 0, cursor: "pointer" }}
    >
      로그아웃
    </button>
  );
}
