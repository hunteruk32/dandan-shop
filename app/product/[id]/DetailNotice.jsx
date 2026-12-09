// 옵션 위에 크게 보여주는 핵심 안내 박스.
export default function DetailNotice({ notice }) {
  return (
    <div
      role="note"
      style={{
        margin: "16px 0",
        padding: "16px 18px",
        border: "2px solid var(--ink)",
        borderRadius: 6,
        background: "#fff8e1",
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 0.3, color: "#b26a00", marginBottom: 4 }}>
        ✔ {notice.badge}
      </div>
      <div style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.3, marginBottom: 8 }}>{notice.title}</div>
      {notice.lines.map((t, i) => (
        <div key={i} style={{ fontSize: 13, lineHeight: 1.6, color: i === 0 ? "var(--ink)" : "var(--muted)", fontWeight: i === 0 ? 700 : 400 }}>
          {t}
        </div>
      ))}
    </div>
  );
}
