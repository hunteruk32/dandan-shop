import ProductGridCard from "./ProductGridCard";
import { NEW_MIN_SHOWN } from "@/lib/newProducts";

// "신상" — 최근 14일 안에 등록한 상품 (lib/newProducts.js)
export default function NewProducts({ items }) {
  if (items.length < NEW_MIN_SHOWN) return null;
  return (
    <div style={{ marginTop: 28 }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">신상</h2>
          <p className="section-sub">새로 들어온 상품을 먼저 만나보세요.</p>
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
