import ZoomableImage from "./ZoomableImage";

// 상세 이미지 영역 — 사이트 바탕(크림색)과 이미지 바탕이 비슷해 경계가 안 보여서, 테두리·그림자로 구분한다.
export const DETAIL_FRAME = {
  marginTop: 16,
  borderRadius: 12,
  overflow: "hidden",
  background: "#fff",
  border: "1px solid #D9CFBC",
  boxShadow: "0 3px 12px rgba(23,43,59,0.10)",
};

// 상세 이미지 여러 장(이미지 + 자동재생 영상)을 위에서 아래로 이어 붙여 보여준다.
export default function DetailBlocks({ blocks, name, detailImage }) {
  const style = { width: "100%", display: "block" };
  return (
    <div style={DETAIL_FRAME}>
      {blocks.map((b, i) =>
        b.type === "intro" ? (
          <section
            key={i}
            style={{ padding: "32px 20px", background: "var(--bg-soft)", textAlign: "center" }}
          >
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>{b.eyebrow}</div>
            <h2 style={{ fontSize: 22, lineHeight: 1.45, fontWeight: 800, margin: "0 0 14px", whiteSpace: "pre-line" }}>{b.title}</h2>
            {(b.lines || []).map((t, k) => (
              <p key={k} style={{ fontSize: 14, lineHeight: 1.7, margin: "0 0 4px", color: "var(--ink)" }}>{t}</p>
            ))}
            {b.steps?.length ? (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
                {b.steps.map((t, k) => (
                  <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <b style={{ padding: "6px 12px", borderRadius: 999, border: "1px solid var(--ink)", background: "#fff", fontSize: 13 }}>{t}</b>
                    {k < b.steps.length - 1 ? <span aria-hidden="true">›</span> : null}
                  </span>
                ))}
              </div>
            ) : null}
          </section>
        ) : b.type === "heading" ? (
          <section key={i} style={{ padding: "28px 20px 14px", textAlign: "center" }}>
            {b.eyebrow ? <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>{b.eyebrow}</div> : null}
            <h3 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{b.title}</h3>
            {b.sub ? <p style={{ fontSize: 13, lineHeight: 1.6, margin: "8px 0 0", color: "var(--muted)" }}>{b.sub}</p> : null}
          </section>
        ) : b.type === "detail" ? (
          detailImage ? <ZoomableImage key={i} src={detailImage} alt={`${name} 상세설명`} style={style} /> : null
        ) : b.type === "video" ? (
          <video
            key={i}
            src={b.src}
            poster={b.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={`${name} 조리 영상`}
            style={{ ...style, ...(b.width ? { width: b.width, margin: "0 auto" } : null) }}
          />
        ) : (
          <ZoomableImage key={i} src={b.src} alt={`${name} 상세설명 ${i + 1}`} style={b.width ? { ...style, width: b.width, margin: "0 auto" } : style} />
        )
      )}
    </div>
  );
}
