"use client";

import { usePurchase } from "./PurchaseProvider";
import OptionSelect from "./OptionSelect";
import KindCapacitySelect from "./KindCapacitySelect";
import { groupKindCapacity } from "@/lib/optionGroups";

// 화면 하단에 항상 붙어 따라다니는 구매 바. 옵션 목록·주문 패널과 같은 선택(옵션·수량)을
// 공유하므로, 여기서 누르면 지금 골라둔 옵션 그대로 담기/구매가 된다.
export default function StickyBuyBar() {
  const { product, selectedOption, optionIndex, setOptionIndex, discount, total, qty, purchasable, canBuy, multi, totalQty, added, addToCart, buyNow } = usePurchase();
  const multiOpt = product.options.length > 1;
  const kindGroups = multi ? null : groupKindCapacity(product.options);

  return (
    <div
      className="pd-sticky-bar"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        background: "#fff",
        borderTop: "1px solid var(--line)",
        boxShadow: "0 -6px 20px rgba(0,0,0,0.08)",
        padding: "10px 16px calc(10px + env(safe-area-inset-bottom, 0px))",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {multi ? (
          <div style={{ fontSize: 13, fontWeight: 700, flex: 1, minWidth: 0 }}>
            {totalQty > 0 ? `${totalQty}개 선택` : "위에서 품목을 골라주세요"}
          </div>
        ) : multiOpt ? (
          <div style={{ flex: 1, minWidth: 0 }}>
            {kindGroups ? (
              <KindCapacitySelect groups={kindGroups} gap={6} showPrice={false} buttonStyle={{ height: 34, padding: "0 8px", fontSize: 13 }} />
            ) : (
            <OptionSelect
              ariaLabel="옵션 선택"
              items={product.options.map((o) => ({ label: `${o.name} — ${o.price.toLocaleString()}원` }))}
              value={optionIndex}
              onChange={setOptionIndex}
              buttonStyle={{ height: 34, padding: "0 8px", fontSize: 13 }}
            />
            )}
          </div>
        ) : (
          <div style={{ fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>
            {selectedOption ? selectedOption.name : product.name}
            {Number(qty) > 1 ? ` × ${Number(qty)}` : ""}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "baseline", gap: 5, flexShrink: 0 }}>
          {!multi && discount ? <span style={{ fontWeight: 800, fontSize: 13, color: "var(--ink)" }}>{discount.rate}%</span> : null}
          <div className="price" style={{ marginTop: 0 }}>
            {total.toLocaleString()}원
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          className="btn"
          style={{
            flex: 1,
            minHeight: 44,
            background: "#fff",
            color: "var(--ink)",
            border: "1px solid var(--ink)",
            opacity: canBuy ? 1 : 0.5,
            cursor: canBuy ? "pointer" : "not-allowed",
          }}
          onClick={addToCart}
          disabled={!canBuy}
        >
          {added ? "담았어요" : "장바구니에 담기"}
        </button>
        <button
          className="btn"
          style={{ flex: 1, minHeight: 44, opacity: canBuy ? 1 : 0.5, cursor: canBuy ? "pointer" : "not-allowed" }}
          onClick={buyNow}
          disabled={!canBuy}
        >
          {purchasable ? "바로 주문하기" : product.status}
        </button>
      </div>
    </div>
  );
}
