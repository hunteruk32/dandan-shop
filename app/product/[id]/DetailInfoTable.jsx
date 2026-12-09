// 상품정보고시 — 작고 촘촘한 표. 상세 이미지 맨 아래에 둔다.
export default function DetailInfoTable({ rows }) {
  return (
    <section aria-label="상품정보고시" style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>상품정보고시</div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, lineHeight: 1.45 }}>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} style={{ borderTop: "1px solid var(--line)" }}>
              <th
                scope="row"
                style={{ width: "27%", padding: "5px 8px", textAlign: "left", fontWeight: 600, color: "var(--muted)", background: "#fafafa", verticalAlign: "top" }}
              >
                {k}
              </th>
              <td style={{ padding: "5px 8px", wordBreak: "keep-all" }}>{v}</td>
            </tr>
          ))}
          <tr style={{ borderTop: "1px solid var(--line)" }} />
        </tbody>
      </table>
    </section>
  );
}
