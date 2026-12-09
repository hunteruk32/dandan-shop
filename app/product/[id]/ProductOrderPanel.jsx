"use client";

import { usePurchase } from "./PurchaseProvider";
import { getDiscount } from "@/lib/pricing";
import { sameDayShippingNotice } from "@/lib/shippingNotice";

export default function ProductOrderPanel({ product }) {
  const {
    optionIndex,
    setOptionIndex,
    qty,
    setQty,
    added,
    purchasable,
    unitPrice,
    discount,
    shippingFee,
    addToCart,
    buyNow,
  } = usePurchase();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20 }}>
      {product.options.length > 0 && (
        <>
          <label style={{ fontSize: 13, fontWeight: 700 }}>옵션</label>
          <select className="input" value={optionIndex} onChange={(e) => setOptionIndex(Number(e.target.value))}>
            {product.options.map((o, i) => {
              const d = getDiscount(o.listPrice, o.price);
              return (
                <option key={i} value={i}>
                  {o.name} — {o.price.toLocaleString()}원{d ? ` (${d.rate}%↓)` : ""}
                </option>
              );
            })}
          </select>
        </>
      )}

      <label style={{ fontSize: 13, fontWeight: 700 }}>수량</label>
      <input
        className="input"
        type="number"
        min="1"
        value={qty}
        onChange={(e) => setQty(e.target.value)}
      />

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)" }}>
        <span>배송비</span>
        <span>{shippingFee ? `${shippingFee.toLocaleString()}원` : "무료"}</span>
      </div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: -4 }}>
        {sameDayShippingNotice(product.shippingCutoff)}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 15, fontWeight: 800 }}>
        <span>합계</span>
        <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          {discount ? (
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", textDecoration: "line-through" }}>
              {(discount.listPrice * Number(qty || 1) + shippingFee).toLocaleString()}원
            </span>
          ) : null}
          {discount ? <span style={{ fontSize: 13, fontWeight: 800, color: "var(--ink)" }}>{discount.rate}%</span> : null}
          <span style={{ color: "var(--ink)" }}>{(unitPrice * Number(qty || 1) + shippingFee).toLocaleString()}원</span>
        </span>
      </div>

      {!purchasable && (
        <p style={{ fontSize: 13, color: "var(--ink)", fontWeight: 700, margin: 0 }}>
          {product.status === "품절" ? "일시 품절된 상품이에요." : `현재 ${product.status} 상품이라 주문할 수 없어요.`}
        </p>
      )}

      <div style={{ display: "flex", gap: 8 }}>
        <button
          className="btn"
          style={{
            flex: 1,
            background: "#fff",
            color: "var(--ink)",
            border: "1px solid var(--ink)",
            opacity: purchasable ? 1 : 0.5,
            cursor: purchasable ? "pointer" : "not-allowed",
          }}
          onClick={addToCart}
          disabled={!purchasable}
        >
          {added ? "담았어요" : "장바구니에 담기"}
        </button>
        <button
          className="btn"
          style={{ flex: 1, opacity: purchasable ? 1 : 0.5, cursor: purchasable ? "pointer" : "not-allowed" }}
          onClick={buyNow}
          disabled={!purchasable}
        >
          {purchasable ? "바로 주문하기" : product.status}
        </button>
      </div>
    </div>
  );
}
