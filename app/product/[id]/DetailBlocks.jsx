import ZoomableImage from "./ZoomableImage";

// 상세 이미지 여러 장(이미지 + 자동재생 영상)을 위에서 아래로 이어 붙여 보여준다.
export default function DetailBlocks({ blocks, name, detailImage }) {
  const style = { width: "100%", display: "block" };
  return (
    <div style={{ marginTop: 16, borderRadius: 4, overflow: "hidden" }}>
      {blocks.map((b, i) =>
        b.type === "detail" ? (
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
          <ZoomableImage key={i} src={b.src} alt={`${name} 상세설명 ${i + 1}`} style={style} />
        )
      )}
    </div>
  );
}
