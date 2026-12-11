import { sql } from "./db.js";
import { getOrders } from "./sheet.js";
import { sendText } from "./solapi.js";
import { trackingUrl } from "./trackingLinks.js";
import { REVIEW_PHOTO_REWARD } from "./welcomeBenefits.js";

const SITE = "https://www.dandan-shop.co.kr";
const DAY = 24 * 60 * 60 * 1000;

function parseKst(text) {
  const t = new Date(String(text || "").replace(" ", "T") + "+09:00").getTime();
  return Number.isNaN(t) ? null : t;
}

let ready;
function ensureTable() {
  if (!ready) {
    ready = sql`
      CREATE TABLE IF NOT EXISTS order_notifications (
        key TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `.catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  return ready;
}

export function shippedMessage({ courier, trackingNumber }) {
  return [
    "[단단상회] 주문하신 상품을 발송했어요.",
    `택배사: ${courier || "-"}`,
    `송장번호: ${trackingNumber}`,
    `배송 조회: ${trackingUrl(courier, trackingNumber)}`,
    "신선식품이라 받으시면 바로 냉장·냉동 보관해 주세요.",
  ].join("\n");
}

export function deliveredMessage({ withReviewPromo }) {
  const lines = ["[단단상회] 상품이 도착했어요. 맛있게 드시고 있나요?"];
  if (withReviewPromo) {
    lines.push(`첫 사진 후기를 남기시면 ${REVIEW_PHOTO_REWARD.toLocaleString()}원 적립금을 드려요.`);
    lines.push(`후기 작성: ${SITE}/reservations`);
  } else {
    lines.push("받으신 상품에 문제가 있으면 수령 후 24시간 안에 사진과 함께 카카오톡으로 알려주세요.");
  }
  return lines.join("\n");
}

// 주문 상태(매입현황시트)를 훑어 "발송 안내"와 "배송완료 + 후기 안내"를 한 번씩만 보낸다.
// 같은 건은 order_notifications 테이블에 먼저 기록(선점)한 뒤 보내서 중복 발송을 막는다.
// send=false면 보내지 않고 대상만 돌려준다(점검용).
export async function runOrderNotifications({ send, withReviewPromo }) {
  await ensureTable();
  const orders = await getOrders();
  const now = Date.now();
  const planned = [];
  const seen = new Set();

  for (const o of orders) {
    const phone = String(o.senderPhone || "").replace(/[^0-9]/g, "");
    if (phone.length < 9) continue;
    const orderedAt = parseKst(o.orderedAt);

    if (o.orderStatus === "배송중" && o.trackingNumber && orderedAt && now - orderedAt < 10 * DAY) {
      const key = `shipped:${phone}:${o.trackingNumber}`;
      if (!seen.has(key)) {
        seen.add(key);
        planned.push({ key, kind: "shipped", phone, text: shippedMessage(o) });
      }
    }

    if (o.orderStatus === "배송완료") {
      const deliveredAt = parseKst(o.deliveredAt);
      if (deliveredAt && now - deliveredAt < 2 * DAY) {
        const key = `delivered:${phone}:${o.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          planned.push({ key, kind: "delivered", phone, text: deliveredMessage({ withReviewPromo }) });
        }
      }
    }
  }

  const result = { planned: planned.length, sent: 0, skipped: 0, failed: 0, preview: [] };
  for (const p of planned) {
    const claimed = await sql`
      SELECT 1 FROM order_notifications WHERE key = ${p.key}
    `;
    if (claimed.length > 0) {
      result.skipped += 1;
      continue;
    }
    if (!send) {
      result.preview.push({ kind: p.kind, phone: `${p.phone.slice(0, 3)}****${p.phone.slice(-4)}` });
      continue;
    }
    const ins = await sql`
      INSERT INTO order_notifications (key, kind) VALUES (${p.key}, ${p.kind})
      ON CONFLICT (key) DO NOTHING RETURNING key
    `;
    if (ins.length === 0) {
      result.skipped += 1;
      continue;
    }
    const sentRes = await sendText(p.phone, p.text).catch((e) => ({ ok: false, error: String(e) }));
    if (sentRes.ok) {
      result.sent += 1;
    } else {
      result.failed += 1;
      await sql`DELETE FROM order_notifications WHERE key = ${p.key}`; // 다음 실행에서 다시 시도
    }
  }
  return result;
}
