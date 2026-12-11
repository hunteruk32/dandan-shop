import { isBenefitExcludedProduct } from "./benefitExclusions.js";
import { applyRewardDiscount, pointsEligibleAmount } from "./rewardPoints.js";

// 회원가입 혜택 — 가입 즉시 지급(서버 DB에 보관, 구글 시트 적립금과는 별개로 운영).
export const WELCOME_POINTS_AMOUNT = 3000; // 가입 포인트
export const WELCOME_POINTS_MIN_ORDER = 10000; // 이 금액 이상 주문부터 바로 사용(적립 제외 상품 뺀 금액 기준)
export const REVIEW_PHOTO_REWARD = 1000; // 회원당 최초 1회, 사진 후기를 남기면 지급하는 포인트
export const WELCOME_COUPON_COUNT = 2; // 무료배송 쿠폰 장수
export const WELCOME_COUPON_VALID_DAYS = 14; // 쿠폰 유효기간(가입일부터)

// 무료배송 쿠폰 — 주문의 배송비를 모두 면제한다. 쿠폰·적립금이 손해인 적립 제외(미끼) 상품 줄은 건너뛴다.
export function applyFreeShippingCoupon(lineItems, totalAmount) {
  let waived = 0;
  const next = lineItems.map((it) => {
    const fee = Number(it.shippingFee) || 0;
    if (fee <= 0 || isBenefitExcludedProduct(it.productId)) return it;
    waived += fee;
    return { ...it, shippingFee: 0, totalAmount: it.totalAmount - fee };
  });
  return { lineItems: next, totalAmount: totalAmount - waived, waived };
}

// 주문에 쓸 가입 혜택을 정한다. state = { points, coupons: [{ id }] }(서버가 조회한 실제 보유분),
// request = { couponId, points }(손님이 고른 값). 서버·클라이언트가 같은 계산을 쓰도록 순수 함수로 둔다.
export function resolveWelcomeUse(state, request, built) {
  const coupons = state?.coupons || [];
  const balance = Math.max(0, Number(state?.points) || 0);
  const eligible = pointsEligibleAmount(built.lineItems);

  let couponId = null;
  let afterCoupon = built;
  if (request?.couponId != null) {
    const coupon = coupons.find((c) => String(c.id) === String(request.couponId));
    if (coupon) {
      const applied = applyFreeShippingCoupon(built.lineItems, built.totalAmount);
      if (applied.waived > 0) {
        couponId = coupon.id;
        afterCoupon = applied;
      }
    }
  }

  let points = 0;
  if (balance > 0 && eligible >= WELCOME_POINTS_MIN_ORDER) {
    const asked = Math.max(0, Math.floor(Number(request?.points) || 0));
    points = Math.min(asked, balance, pointsEligibleAmount(afterCoupon.lineItems));
  }
  return { couponId, points };
}

// 쿠폰 → 가입 포인트 → 적립금 순서로 결제 금액에서 뺀다. usedPoints(적립금)만 구글 시트에서
// 차감되는 값이고, 쿠폰·가입 포인트는 서버 DB에서 따로 차감한다.
export function applyAllBenefits(built, { couponApplied, welcomePoints, usedPoints }) {
  let cur = { lineItems: built.lineItems, totalAmount: built.totalAmount };
  let shippingWaived = 0;
  if (couponApplied) {
    const c = applyFreeShippingCoupon(cur.lineItems, cur.totalAmount);
    cur = { lineItems: c.lineItems, totalAmount: c.totalAmount };
    shippingWaived = c.waived;
  }
  const w = applyRewardDiscount(cur.lineItems, cur.totalAmount, welcomePoints || 0);
  cur = { lineItems: w.lineItems, totalAmount: w.totalAmount };
  const r = applyRewardDiscount(cur.lineItems, cur.totalAmount, usedPoints || 0);
  return {
    lineItems: r.lineItems,
    totalAmount: r.totalAmount,
    usedPoints: r.usedPoints,
    welcomePoints: w.usedPoints,
    shippingWaived,
  };
}
