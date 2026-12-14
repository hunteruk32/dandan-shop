import ProductGridCard from "./ProductGridCard";

export default function BestProducts({ products }) {
  const available = products.filter((p) => p.status !== "품절");
  // 최근 판매량(recentSalesCount) 기준 — "이번 주 베스트"라는 제목에 맞게, 가게 오픈 이후
  // 전체 누적이 아니라 최근 N일(app/page.jsx의 BEST_PRODUCTS_WINDOW_DAYS) 판매만 반영한다.
  const sold = available.filter((p) => p.recentSalesCount > 0);
  const best = (sold.length >= 4 ? sold : available)
    .slice()
    .sort((a, b) => (b.recentSalesCount || 0) - (a.recentSalesCount || 0))
    .slice(0, 4);

  if (best.length === 0) return null;

  return (
    <div style={{ marginTop: 28 }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">이번 주 베스트</h2>
          <p className="section-sub">고객들이 많이 찾는 인기 상품.</p>
        </div>
      </div>
      <div className="card-grid">
        {best.map((p, i) => (
          <ProductGridCard key={p.id} product={p} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}
