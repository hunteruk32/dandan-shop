"use client";
// 수량 조절: 숫자를 직접 입력하지 않고 ▼ ▲ 버튼으로만 줄이고 늘린다. (모든 상품 공통)
export default function QtyStepper({ value, onChange, min = 0, max = 99, label = "수량", size = 34 }) {
  const n = Number(value) || 0;
  const btn = (disabled) => ({
    width: size, height: size, border: "1px solid var(--ink)", background: "#fff", borderRadius: 8,
    fontSize: 13, lineHeight: 1, color: "var(--ink)", opacity: disabled ? 0.3 : 1, cursor: disabled ? "default" : "pointer", padding: 0,
  });
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
      <button type="button" aria-label={`${label} 줄이기`} disabled={n <= min} style={btn(n <= min)} onClick={() => onChange(Math.max(min, n - 1))}>▼</button>
      <b aria-live="polite" style={{ minWidth: 26, textAlign: "center", fontSize: 15, color: n > 0 ? "var(--ink)" : "var(--muted)" }}>{n}</b>
      <button type="button" aria-label={`${label} 늘리기`} disabled={n >= max} style={btn(n >= max)} onClick={() => onChange(Math.min(max, n + 1))}>▲</button>
    </span>
  );
}
