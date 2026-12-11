import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getOrders, getProducts, baseItemName } from "@/lib/sheet";
import { verifySessionToken, normalizePhone, SESSION_COOKIE, getMembers } from "@/lib/auth";
import { REWARD_USE_THRESHOLD } from "@/lib/rewardPoints";
import { getWelcomeState } from "@/lib/welcomeBenefitsDb";
import { WELCOME_POINTS_MIN_ORDER } from "@/lib/welcomeBenefits";
import ReservationSearch from "../reservations/ReservationSearch";
import ChangePasswordForm from "./ChangePasswordForm";
import LogoutButton from "./LogoutButton";
import SiteHeader from "../SiteHeader";
import PageTitleRow from "../PageTitleRow";

export default async function MyPage() {
  const session = verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  const myPhone = session?.phone ? normalizePhone(session.phone) : "";

  if (!myPhone) {
    redirect("/login?next=/mypage");
  }

  const [orders, products, members, welcome] = await Promise.all([
    getOrders(),
    getProducts(),
    getMembers().catch(() => []),
    getWelcomeState(myPhone).catch(() => ({ points: 0, coupons: [] })),
  ]);
  const nameToId = new Map(products.map((p) => [p.name, p.id]));

  const myOrders = orders
    .filter((o) => normalizePhone(o.senderPhone) === myPhone || normalizePhone(o.recipientPhone) === myPhone)
    .map((o) => ({ ...o, productId: nameToId.get(baseItemName(o.item)) || null }));

  const member = members.find((m) => m.phone === myPhone);
  const rewardPoints = member?.rewardPoints || 0;
  const hasPassword = !!member?.passwordHash;

  return (
    <div>
      <SiteHeader />

      <div className="wrap">
        <PageTitleRow title="마이페이지" />

        <div className="card" style={{ flexDirection: "column", alignItems: "flex-start", gap: 4, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>{myPhone}</div>
            <LogoutButton />
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "var(--ink)" }}>
            적립금 {rewardPoints.toLocaleString()}원
          </div>
          <div style={{ fontSize: 13, color: "var(--ink)" }}>
            포인트 {welcome.points.toLocaleString()}원{" "}
            <span style={{ color: "var(--muted)", fontSize: 12 }}>
              {welcome.points > 0
                ? `(${WELCOME_POINTS_MIN_ORDER.toLocaleString()}원 이상 주문 시 바로 사용)`
                : "(가입 포인트·첫 사진 후기 포인트가 여기에 쌓여요)"}
            </span>
          </div>
          <div style={{ fontSize: 13, color: "var(--ink)" }}>
            무료배송 쿠폰 {welcome.coupons.length}장{" "}
            <span style={{ color: "var(--muted)", fontSize: 12 }}>
              {welcome.coupons.length > 0
                ? `(${new Date(welcome.coupons[0].expiresAt).toLocaleDateString("ko-KR")}까지)`
                : "(신규 가입 시 2장 지급, 14일 이내 사용)"}
            </span>
          </div>
          {rewardPoints < REWARD_USE_THRESHOLD && (
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              {REWARD_USE_THRESHOLD.toLocaleString()}원 이상 쌓이면 주문 시 사용할 수 있어요.
            </div>
          )}
        </div>

        <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 14 }}>
          받으신 상품의 <b style={{ color: "var(--ink)" }}>첫 사진 후기</b>를 남기면 1,000원 포인트를 드려요. 아래 "내 주문"에서 배송 완료된 상품의 리뷰 쓰기를 눌러주세요.
        </div>

        <ChangePasswordForm hasPassword={hasPassword} />

        <div style={{ marginTop: 28, marginBottom: 10, fontSize: 15, fontWeight: 800 }}>내 주문</div>
        <ReservationSearch orders={myOrders} myPhone={myPhone} />
      </div>
    </div>
  );
}
