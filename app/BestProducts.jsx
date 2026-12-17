import ProductGridCard from "./ProductGridCard";

// 어떤 상품을 보여줄지는 app/page.jsx에서 lib/best.js 기준으로 골라서 넘겨준다.
export default function BestProducts({ best }) {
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
