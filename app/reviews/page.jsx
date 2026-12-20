import Link from "next/link";
import SiteHeader from "../SiteHeader";
import PageTitleRow from "../PageTitleRow";
import { getAllPublicReviews } from "@/lib/reviews";

export const revalidate = 60;

export const metadata = {
  title: "구매 후기 모아보기 | 단단상회",
  description: "단단상회를 이용하신 분들의 실제 구매 후기를 모아 봤어요.",
};

function Stars({ value }) {
  return (
    <span style={{ color: "var(--star)", letterSpacing: 1, fontSize: 13 }}>
      {"★".repeat(value)}
      {"☆".repeat(5 - value)}
    </span>
  );
}

function formatDate(v) {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  return `${kst.getUTCFullYear()}.${String(kst.getUTCMonth() + 1).padStart(2, "0")}.${String(kst.getUTCDate()).padStart(2, "0")}`;
}

function Chip({ href, active, children }) {
  return (
    <Link
      href={href}
      style={{
        fontSize: 13,
        fontWeight: 700,
        padding: "7px 14px",
        borderRadius: 999,
        border: "1px solid " + (active ? "var(--ink)" : "var(--line)"),
        background: active ? "var(--ink)" : "#fff",
        color: active ? "#fff" : "var(--ink)",
      }}
    >
      {children}
    </Link>
  );
}

export default async function ReviewsPage({ searchParams }) {
  const onlyPhoto = searchParams?.filter === "photo";
  const all = await getAllPublicReviews().catch(() => []);
  const photoCount = all.filter((r) => r.photoUrl).length;
  const list = onlyPhoto ? all.filter((r) => r.photoUrl) : all;
  const average = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;

  return (
    <div>
      <SiteHeader />
      <div className="wrap">
        <PageTitleRow title="구매 후기" />

        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0 12px" }}>
          {all.length > 0 && (
            <>
              <span style={{ fontSize: 22, fontWeight: 800 }}>{average.toFixed(1)}</span>
              <Stars value={Math.round(average)} />
              <span style={{ fontSize: 12, color: "var(--muted)" }}>후기 {all.length}개</span>
            </>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <Chip href="/reviews" active={!onlyPhoto}>전체 {all.length}</Chip>
          <Chip href="/reviews?filter=photo" active={onlyPhoto}>사진 후기 {photoCount}</Chip>
        </div>

        {list.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {onlyPhoto ? "아직 사진 후기가 없어요." : "아직 등록된 후기가 없어요."}
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: 40 }}>
            {list.map((r) => (
              <div key={r.id} className="card" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Stars value={r.rating} />
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{r.authorName}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "var(--muted)" }}>{formatDate(r.createdAt)}</span>
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>{r.content}</div>
                {r.photoUrl && (
                  <img
                    src={r.photoUrl}
                    alt="후기 사진"
                    loading="lazy"
                    style={{ width: "100%", maxWidth: 280, borderRadius: 4, objectFit: "cover" }}
                  />
                )}
                <Link
                  href={`/product/${r.productId}#reviews`}
                  style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 8, borderTop: "1px solid var(--line)" }}
                >
                  {r.productImage ? (
                    <img src={r.productImage} alt="" loading="lazy" style={{ width: 36, height: 36, borderRadius: 4, objectFit: "cover" }} />
                  ) : null}
                  <span style={{ fontSize: 12, color: "var(--muted)", flex: 1 }}>{r.productName}</span>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>상품 보기 ›</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
