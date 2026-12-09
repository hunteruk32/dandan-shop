// 조리·사용 순서 — 번호가 붙은 짧은 안내 (상품별 extras.steps).
export default function DetailSteps({ steps }) {
  return (
    <section aria-label="조리 방법" style={{ margin: "16px 0" }}>
      <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>조리 방법</div>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
        {steps.map(([title, text], i) => (
          <li key={title} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, background: "#fff" }}>
            <span style={{ flex: "none", width: 22, height: 22, borderRadius: 11, background: "var(--ink)", color: "#fff", fontSize: 12, fontWeight: 800, display: "grid", placeItems: "center" }}>{i + 1}</span>
            <div style={{ fontSize: 13, lineHeight: 1.55 }}>
              <b>{title}</b>
              <div style={{ color: "var(--muted)" }}>{text}</div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
