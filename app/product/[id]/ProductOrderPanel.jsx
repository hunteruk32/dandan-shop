"use client";

import { usePurchase } from "./PurchaseProvider";
import QtyStepper from "./QtyStepper";
import OptionSelect from "./OptionSelect";
import KindCapacitySelect from "./KindCapacitySelect";
import { groupKindCapacity } from "@/lib/optionGroups";
import { getDiscount } from "@/lib/pricing";
import { sameDayShippingNotice } from "@/lib/shippingNotice";
import HolidayShippingNoticeLine from "../../HolidayShippingNoticeLine";

function MultiSummary({ lines, totalQty, shipping }) {
  if (!lines.length) {
    return <div style={{ fontSize: 13, color: "var(--muted)" }}>아래 목록에서 품목마다 ▲ 를 눌러 수량을 정해주세요. 여러 품목을 섞어 담을 수 있어요.</div>;
  }
  return (
    <div style={{ display: "grid", gap: 4, fontSize: 13 }}>
      <div style={{ fontWeight: 700 }}>선택한 품목 ({totalQty}개)</div>
      {lines.map((l) => (
        <div key={l.index} style={{ display: "flex", justifyContent: "space-between", gap: 8, color: "var(--muted)" }}>
          <span>{l.option.name} × {l.qty}</span>
          <span>{(l.option.price * l.qty).toLocaleString()}원</span>
        </div>
      ))}
    </div>
  );
}

export default function ProductOrderPanel({ product, holidayNoticeActive = false }) {
  const {
    optionIndex,
    setOptionIndex,
    qty,
    setQty,
    added,
    purchasable,
    canBuy,
    multi,
    lines,
    totalQty,
    multiList,
    multiShipping,
    unitPrice,
    discount,
    shippingFee: singleShipping,
    total,
    addToCart,
    buyNow,
  } = usePurchase();
  const shippingFee = multi ? multiShipping : singleShipping;
  // 여러 품목 담기 상품은 아직 아무것도 고르지 않았을 때(totalQty 0) multiShipping이 0이라
  // "무료"로 보이던 문제 → 표시용으로만 기본 배송비를 보여준다. 합계(total)에는 넣지 않는다.
  const displayShippingFee = multi && totalQty === 0 ? Number(product.shippingFee) || 0 : shippingFee;
  const kindGroups = multi ? null : groupKindCapacity(product.options);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20 }}>
      {multi ? (
        <MultiSummary lines={lines} totalQty={totalQty} shipping={multiShipping} list={multiList} />
      ) : null}

      {!multi && product.options.length > 0 && (
        <>
          <label style={{ fontSize: 13, fontWeight: 700 }}>옵션</label>
          {kindGroups ? (
            <KindCapacitySelect groups={kindGroups} buttonStyle={{ minHeight: 42, padding: "8px 12px", fontSize: 14 }} />
          ) : (
          <OptionSelect
            ariaLabel="옵션 선택"
            items={product.options.map((o) => {
              const d = getDiscount(o.listPrice, o.price);
              return { label: `${o.name} — ${o.price.toLocaleString()}원${d ? ` (${d.rate}%↓)` : ""}` };
            })}
            value={optionIndex}
            onChange={setOptionIndex}
            buttonStyle={{ minHeight: 42, padding: "8px 12px", fontSize: 14 }}
          />
          )}
        </>
      )}

      {!multi && (
        <>
          <label style={{ fontSize: 13, fontWeight: 700 }}>수량</label>
          <div><QtyStepper value={qty} min={1} onChange={setQty} /></div>
        </>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)" }}>
        <span>배송비</span>
        <span>{displayShippingFee ? `${displayShippingFee.toLocaleString()}원` : "무료"}</span>
      </div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: -4 }}>
        {sameDayShippingNotice(product.shippingCutoff)}
        <HolidayShippingNoticeLine active={holidayNoticeActive} style={{ marginTop: 6 }} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 15, fontWeight: 800 }}>
        <span>합계</span>
        <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          {(() => {
            const list = multi ? multiList + multiShipping : discount ? discount.listPrice * Number(qty || 1) + shippingFee : 0;
            return list > total ? (
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", textDecoration: "line-through" }}>
                {list.toLocaleString()}원
              </span>
            ) : null;
          })()}
          {!multi && discount ? <span style={{ fontSize: 13, fontWeight: 800, color: "var(--ink)" }}>{discount.rate}%</span> : null}
          <span style={{ color: "var(--ink)" }}>{total.toLocaleString()}원</span>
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
          style={{ flex: 1, opacity: canBuy ? 1 : 0.5, cursor: canBuy ? "pointer" : "not-allowed" }}
          onClick={buyNow}
          disabled={!canBuy}
        >
          {purchasable ? (canBuy ? "바로 주문하기" : "품목을 골라주세요") : product.status}
        </button>
      </div>
    </div>
  );
}
