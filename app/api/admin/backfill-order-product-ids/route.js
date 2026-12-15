import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth";
import { getOrders, getProducts, baseItemName } from "@/lib/sheet";

// /admin 로그인 후 한 번 열면, "상품ID" 열이 생기기 전 기존 주문들을 상품명 매칭으로
// 찾아서 채워 넣는다. 매칭은 이 사이트가 이미 쓰는 것과 같은 방식(baseItemName + 상품명
// 정확히 일치)이라, 그 사이에 이름이 바뀐 상품의 옛날 주문은 못 채울 수 있다 — 그런
// 주문은 notFoundList로 알려주니 수동으로 확인하면 된다. 이미 상품ID가 채워진 주문(새로
// 생성된 주문)은 Apps Script 쪽에서 덮어쓰지 않는다.
export async function GET() {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  if (!isValidAdminSession(token)) {
    return Response.json({ ok: false, error: "먼저 /admin/login에서 관리자 로그인을 해주세요." }, { status: 401 });
  }

  const url = process.env.ORDER_WEBHOOK_URL;
  if (!url) {
    return Response.json({ ok: false, error: "ORDER_WEBHOOK_URL이 설정되지 않았어요." }, { status: 500 });
  }

  const [orders, products] = await Promise.all([getOrders(), getProducts()]);
  const nameToId = new Map(products.map((p) => [p.name, p.id]));

  const rows = [];
  let alreadyFilled = 0;
  let noMatch = 0;
  for (const o of orders) {
    if (o.productId) {
      alreadyFilled++;
      continue;
    }
    const productId = nameToId.get(baseItemName(o.item));
    if (!productId) {
      noMatch++;
      continue;
    }
    rows.push({ orderId: o.id, item: o.item, qty: o.qty, productId });
  }

  if (rows.length === 0) {
    return Response.json({ ok: true, alreadyFilled, noMatch, sent: 0, updated: 0 });
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "backfillProductIds", rows }),
    redirect: "follow",
  });
  if (!res.ok) {
    return Response.json({ ok: false, error: `시트 쓰기 요청 실패 (${res.status})` }, { status: 502 });
  }
  const result = await res.json().catch(() => ({}));

  return Response.json({
    ok: true,
    alreadyFilled,
    noMatch,
    sent: rows.length,
    updated: result.updated ?? null,
    notFound: result.notFound ?? null,
    notFoundList: result.notFoundList ?? [],
  });
}
