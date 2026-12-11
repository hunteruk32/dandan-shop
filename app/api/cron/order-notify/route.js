import { runOrderNotifications } from "@/lib/orderNotify";

export const dynamic = "force-dynamic";

// 주문 진행 안내 문자(발송·배송완료) 실행 주소. 구글 시트의 Apps Script 시간 트리거가 1시간마다 호출한다
// (scripts/AppsScript.gs의 pingOrderNotify 참고). CRON_SECRET이 맞아야만 실행된다.
//   ORDER_NOTIFY_ENABLED=1 일 때만 실제로 문자를 보낸다(아니면 대상만 보여주는 점검 모드).
//   ORDER_NOTIFY_REVIEW=1 이면 배송완료 문자에 사진 후기 혜택 안내를 함께 넣는다.
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  const given =
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || new URL(req.url).searchParams.get("key");
  if (!secret || given !== secret) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await runOrderNotifications({
      send: process.env.ORDER_NOTIFY_ENABLED === "1",
      withReviewPromo: process.env.ORDER_NOTIFY_REVIEW === "1",
    });
    return Response.json({ ok: true, mode: process.env.ORDER_NOTIFY_ENABLED === "1" ? "send" : "dry-run", ...result });
  } catch (err) {
    return Response.json({ ok: false, error: String(err.message || err) }, { status: 500 });
  }
}
