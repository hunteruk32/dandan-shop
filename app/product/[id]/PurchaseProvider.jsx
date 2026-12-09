"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../../CartProvider";
import { getDiscount } from "@/lib/pricing";

// 상품 상세의 "선택한 옵션 · 수량 · 담기/구매" 상태를 한 곳에 둔다.
// 옵션 목록(OptionList), 주문 패널(ProductOrderPanel ×2), 하단 고정 바(StickyBuyBar)가
// 같은 선택을 공유해서, 어디서 옵션을 바꿔도 전부 같이 바뀌고 어디서 눌러도 같은 걸 담는다.
const Ctx = createContext(null);

export function usePurchase() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePurchase must be used inside ProductPurchaseProvider");
  return v;
}

export function ProductPurchaseProvider({ product, multi = false, children }) {
  const router = useRouter();
  const cart = useCart();
  const [optionIndex, setOptionIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  // 여러 품목을 골라 담는 상품(multi): 옵션마다 수량(0이면 선택 안 함)을 따로 둔다.
  const [counts, setCounts] = useState({});
  const countOf = (i) => Number(counts[i] || 0);
  const setCount = (i, n) => setCounts((prev) => ({ ...prev, [i]: Math.max(0, Math.min(99, Math.floor(Number(n) || 0))) }));

  const purchasable = product.status === "주문가능";
  const lines = multi
    ? product.options.map((o, i) => ({ option: o, index: i, qty: countOf(i) })).filter((l) => l.qty > 0)
    : [];
  const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);
  const canBuy = purchasable && (!multi || totalQty > 0);
  const selectedOption = product.options[Number(optionIndex)] || null;
  const unitPrice = selectedOption ? selectedOption.price : product.price;
  const discount = getDiscount(selectedOption?.listPrice, unitPrice);

  // 다른 상품과 함께 담았을 때 실제로 청구되는 배송비(합배송·묶음배송 등)는 장바구니
  // 전체를 봐야 정확히 계산되지만(lib/shipping.js), 이 상품 하나만 놓고 보는 화면이라
  // 그 상품 자체의 합배송 가능 수량(박스당 수량)만 반영해서 미리보기로 보여준다.
  const combinedQty = Number(product.combinedShippingQty) || 0;
  const boxes = combinedQty > 0 ? Math.max(1, Math.ceil(Number(qty || 1) / combinedQty)) : 1;
  const shippingFee = (Number(product.shippingFee) || 0) * boxes;
  const multiSubtotal = lines.reduce((sum, l) => sum + l.option.price * l.qty, 0);
  const multiList = lines.reduce((sum, l) => sum + (l.option.listPrice || l.option.price) * l.qty, 0);
  const multiBoxes = combinedQty > 0 ? Math.max(1, Math.ceil(totalQty / combinedQty)) : 1;
  const multiShipping = totalQty > 0 ? (Number(product.shippingFee) || 0) * multiBoxes : 0;
  const total = multi ? multiSubtotal + multiShipping : unitPrice * Number(qty || 1) + shippingFee;

  const buildItem = (option = selectedOption, itemQty = Number(qty || 1)) => ({
    productId: product.id,
    productName: product.name,
    category: product.category,
    image: product.image,
    optionName: option ? option.name : "",
    price: option ? option.price : unitPrice,
    shippingFee: product.shippingFee || 0,
    combinedShippingQty: product.combinedShippingQty || 0,
    weightG: option ? option.weightG || 0 : 0,
    qty: itemQty,
  });

  const trackAddToCart = () => {
    fetch("/api/track/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "add_to_cart", productId: product.id }),
      keepalive: true,
    }).catch(() => {});
  };

  const addAll = () => {
    if (multi) lines.forEach((l) => cart.addItem(buildItem(l.option, l.qty)));
    else cart.addItem(buildItem());
  };

  const addToCart = () => {
    if (!canBuy) return;
    addAll();
    trackAddToCart();
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    if (!canBuy) return;
    addAll();
    trackAddToCart();
    router.push("/checkout");
  };

  const value = {
    product,
    optionIndex,
    setOptionIndex,
    qty,
    setQty,
    added,
    purchasable,
    canBuy,
    multi,
    counts,
    countOf,
    setCount,
    lines,
    totalQty,
    multiList,
    multiShipping,
    selectedOption,
    unitPrice,
    discount,
    shippingFee,
    total,
    addToCart,
    buyNow,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
