import ProductGridCard from "./ProductGridCard";
import { pickTrending, TRENDING_MIN_SHOWN } from "@/lib/trending";
import { activePushIds, PUSH_MAX } from "@/lib/pushPicks";

// "지금 많이 찾아요" — 최근 7일 반응이 좋은 상품. 이번 주 베스트·단단 PICK과 겹치지 않는다(lib/trending.js).
export default function TrendingProducts({ products, counts, excludeIds }) {
  const items = pickTrending(products, counts, excludeIds, activePushIds(), PUSH_MAX);
  if (items.length < TRENDING_MIN_SHOWN) return null;
  return (
    <div style={{ marginTop: 28 }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">지금 많이 찾아요</h2>
          <p className="section-sub">요즘 고객들이 많이 둘러본 상품.</p>
        </div>
      </div>
      <div className="carousel-row">
        {items.map((p) => (
          <div key={p.id} className="carousel-item">
            <ProductGridCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
