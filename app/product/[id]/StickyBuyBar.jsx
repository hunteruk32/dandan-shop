"use client";

import { useEffect, useState } from "react";
import { usePurchase } from "./PurchaseProvider";
import OptionList from "./OptionList";
import QtyStepper from "./QtyStepper";
import OptionSelect from "./OptionSelect";
import KindCapacitySelect from "./KindCapacitySelect";
import { groupKindCapacity } from "@/lib/optionGroups";

// 화면 하단에 항상 붙어 따라다니는 구매 바. 옵션 목록·주문 패널과 같은 선택(옵션·수량)을
// 공유하므로, 여기서 누르면 지금 골라둔 옵션 그대로 담기/구매가 된다.
export default function StickyBuyBar() {
  const { product, selectedOption, optionIndex, setOptionIndex, setQty, discount, total, qty, purchasable, canBuy, multi, totalQty, added, addToCart, buyNow } = usePurchase();
  const [open, setOpen] = useState(false);
  // 옵션이 여러 개인 일반 상품(모바일): 하단 바에는 가격·구매하기만 두고, 누르면 옵션 시트가 올라온다.
  const sheetMode = !multi && product.options.length > 1;
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  if (sheetMode) {
    const shipFee = total - (selectedOption ? selectedOption.price : product.price) * Number(qty || 1);
    return (
      <>
        <div
          className="pd-sticky-bar"
          style={{
            position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 50, background: "#fff",
            borderTop: "1px solid var(--line)", boxShadow: "0 -6px 20px rgba(0,0,0,0.08)",
            padding: "10px 16px calc(10px + env(safe-area-inset-bottom, 0px))",
            display: "flex", alignItems: "center", gap: 12,
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            style={{
              flex: "1 1 0", minWidth: 0, minHeight: 50, border: "1px solid var(--ink)", background: "#fff", color: "var(--ink)",
              borderRadius: 10, padding: "4px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
              fontFamily: "inherit", cursor: "pointer", textAlign: "left",
            }}
          >
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {selectedOption ? selectedOption.name : product.name}
              </span>
              <span style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
                {discount ? <b style={{ fontSize: 13 }}>{discount.rate}%</b> : null}
                <b style={{ fontSize: 16 }}>{(selectedOption ? selectedOption.price : product.price).toLocaleString()}원</b>
              </span>
            </span>
            <span aria-hidden style={{ fontSize: 12 }}>▲ 옵션</span>
          </button>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              onClick={addToCart}
              disabled={!canBuy}
              aria-label="장바구니에 담기"
              style={{
                width: 54, minHeight: 50, border: "1px solid var(--ink)", background: "#fff", color: "var(--ink)",
                borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 2, fontFamily: "inherit", cursor: canBuy ? "pointer" : "not-allowed", opacity: canBuy ? 1 : 0.5,
              }}
            >
              <span aria-hidden style={{ fontSize: 20, lineHeight: 1 }}>🛒</span>
              <span style={{ fontSize: 10, lineHeight: 1 }}>{added ? "담았어요" : "장바구니"}</span>
            </button>
            <button
              type="button"
              onClick={buyNow}
              disabled={!canBuy}
              aria-label="구매하기"
              className="btn"
              style={{
                width: 64, minHeight: 50, padding: 0, display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", gap: 2, opacity: canBuy ? 1 : 0.5,
              }}
            >
              <span aria-hidden style={{ fontSize: 20, lineHeight: 1 }}>💳</span>
              <span style={{ fontSize: 10, lineHeight: 1 }}>{purchasable ? "구매하기" : product.status}</span>
            </button>
          </div>
        </div>
        {open ? (
          <div className="pd-option-sheet" role="dialog" aria-modal="true" aria-label="옵션 선택">
            <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60 }} />
            <div
              style={{
                position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 61, background: "var(--bg)",
                borderRadius: "18px 18px 0 0", maxHeight: "86vh", display: "flex", flexDirection: "column",
                boxShadow: "0 -8px 30px rgba(0,0,0,0.2)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "14px 16px 6px" }}>
                <div style={{ fontSize: 14, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{product.name}</div>
                <button type="button" aria-label="닫기" onClick={() => setOpen(false)} style={{ border: 0, background: "transparent", fontSize: 22, lineHeight: 1, padding: 6, cursor: "pointer", color: "var(--ink)" }}>✕</button>
              </div>
              <div style={{ overflowY: "auto", padding: "0 16px 12px", flex: 1 }}>
                <OptionList options={product.options} />
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>수량</span>
                  <QtyStepper value={qty} min={1} onChange={setQty} />
                </div>
                {shipFee > 0 ? (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)", marginTop: 10 }}>
                    <span>배송비</span><span>{shipFee.toLocaleString()}원</span>
                  </div>
                ) : null}
              </div>
              <div style={{ background: "#fff", borderTop: "1px solid var(--line)", padding: "12px 16px calc(12px + env(safe-area-inset-bottom, 0px))", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontWeight: 800 }}>
                  <span style={{ fontSize: 14 }}>합계</span>
                  <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    {discount ? <span style={{ fontSize: 14 }}>{discount.rate}%</span> : null}
                    <span className="price" style={{ marginTop: 0 }}>{total.toLocaleString()}원</span>
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    className="btn"
                    style={{ flex: 1, minHeight: 46, background: "#fff", color: "var(--ink)", border: "1px solid var(--ink)", opacity: canBuy ? 1 : 0.5 }}
                    onClick={() => { addToCart(); setOpen(false); }}
                    disabled={!canBuy}
                  >
                    {added ? "담았어요" : "장바구니에 담기"}
                  </button>
                  <button className="btn" style={{ flex: 1, minHeight: 46, opacity: canBuy ? 1 : 0.5 }} onClick={buyNow} disabled={!canBuy}>
                    {purchasable ? "바로 주문하기" : product.status}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </>
    );
  }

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
