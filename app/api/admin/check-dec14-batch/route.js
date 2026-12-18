import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth";
import { getOrders } from "@/lib/sheet";

// 일회성 점검용: 2026-12-14 15:45경에 배송완료일시를 수동으로 채워둔 주문들이
// 12/18 00:47 자동실행(72시간 경과)으로 구매확정 처리됐는지 확인한다.
export async function GET() {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  if (!isValidAdminSession(token)) {
    return Response.json({ ok: false, error: "먼저 /admin/login에서 관리자 로그인을 해주세요." }, { status: 401 });
  }

  const orders = await getOrders();
  const rows = orders
    .filter((o) => o.deliveredAt.startsWith("2026-12-14 15:45"))
    .map((o) => ({
      id: o.id,
      item: o.item,
      totalAmount: o.totalAmount,
      orderStatus: o.orderStatus,
      deliveredAt: o.deliveredAt,
      history: o.history,
    }));

  return Response.json({ ok: true, count: rows.length, rows });
}
