"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export default function CartLink({ dark = true }) {
  const cart = useCart();
  const count = cart?.count || 0;
  const color = dark ? "var(--bg)" : "var(--ink)";

  return (
    <Link
      href="/cart"
      aria-label={`장바구니${count > 0 ? ` (${count})` : ""}`}
      style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, color, flexShrink: 0 }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 4h2l2.4 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6" />
        <circle cx="9" cy="21" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="17" cy="21" r="1.4" fill="currentColor" stroke="none" />
      </svg>
      {count > 0 ? (
        <span
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            minWidth: 16,
            height: 16,
            padding: "0 3px",
            borderRadius: 999,
            background: "var(--accent)",
            color: "#fff",
            fontSize: 10,
            fontWeight: 800,
            lineHeight: "16px",
            textAlign: "center",
          }}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
