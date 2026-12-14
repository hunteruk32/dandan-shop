import { sql } from "./db.js";
import {
  WELCOME_POINTS_AMOUNT,
  REVIEW_PHOTO_REWARD,
  WELCOME_COUPON_COUNT,
  WELCOME_COUPON_VALID_DAYS,
} from "./welcomeBenefits.js";

let ready;
// /api/admin/setup-db를 따로 실행하지 않아도 첫 사용 때 테이블이 만들어지게 한다.
function ensureTables() {
  if (!ready) {
    ready = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS welcome_points (
          phone TEXT PRIMARY KEY,
          balance INTEGER NOT NULL DEFAULT 0,
          granted_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS member_coupons (
          id BIGSERIAL PRIMARY KEY,
          phone TEXT NOT NULL,
          kind TEXT NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          order_token TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS member_coupons_phone_idx ON member_coupons (phone, used_at)`;
      await sql`
        CREATE TABLE IF NOT EXISTS review_rewards (
          phone TEXT PRIMARY KEY,
          review_id BIGINT,
          amount INTEGER NOT NULL,
          granted_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      // welcome_points 행은 사진 후기 보상으로도 생기므로, 가입 혜택을 받았는지는 이 열로 구분한다.
      await sql`ALTER TABLE welcome_points ADD COLUMN IF NOT EXISTS welcome_granted_at TIMESTAMPTZ`;
      // 이 열이 생기기 전 행: 후기 보상이 먼저 만든 행만 비워 두고, 나머지는 이미 받은 것으로 표시한다.
      await sql`
        UPDATE welcome_points w SET welcome_granted_at = w.granted_at
        WHERE w.welcome_granted_at IS NULL AND NOT EXISTS (
          SELECT 1 FROM review_rewards r WHERE r.phone = w.phone AND r.granted_at <= w.granted_at
        )
      `;
    })().catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  return ready;
}

// 전화번호당 한 번만 지급한다(welcome_granted_at이 있으면 건너뜀). 후기 보상을 먼저 받은 회원은
// 기존 잔액에 더한다. 포인트와 쿠폰은 한 문장으로 처리해 한쪽만 지급되는 일이 없게 한다.
export async function grantWelcomeBenefits(phone) {
  await ensureTables();
  const granted = await sql`
    WITH granted AS (
      INSERT INTO welcome_points (phone, balance, welcome_granted_at)
      VALUES (${phone}, ${WELCOME_POINTS_AMOUNT}, now())
      ON CONFLICT (phone) DO UPDATE
        SET balance = welcome_points.balance + EXCLUDED.balance, welcome_granted_at = now()
        WHERE welcome_points.welcome_granted_at IS NULL
      RETURNING phone
    ), coupons AS (
      INSERT INTO member_coupons (phone, kind, expires_at)
      SELECT phone, 'free_shipping', now() + ${WELCOME_COUPON_VALID_DAYS}::int * interval '1 day'
      FROM granted, generate_series(1, ${WELCOME_COUPON_COUNT}::int)
    )
    SELECT phone FROM granted
  `;
  return granted.length > 0;
}

// 사용 가능한 혜택(가입 포인트 잔액, 유효기간 안의 미사용 쿠폰)을 조회한다.
export async function getWelcomeState(phone) {
  await ensureTables();
  const [pts, coupons] = await Promise.all([
    sql`SELECT balance FROM welcome_points WHERE phone = ${phone}`,
    sql`
      SELECT id, expires_at FROM member_coupons
      WHERE phone = ${phone} AND kind = 'free_shipping' AND used_at IS NULL AND expires_at > now()
      ORDER BY expires_at ASC, id ASC
    `,
  ]);
  return {
    points: pts[0]?.balance || 0,
    coupons: coupons.map((c) => ({ id: String(c.id), expiresAt: c.expires_at })),
  };
}

// 결제가 끝나 주문이 접수된 뒤에 호출한다. 이미 다른 주문에서 쓴 혜택이면 조건부 UPDATE가
// 아무 행도 못 바꾸므로 이중 사용은 되지 않는다.
export async function consumeWelcomeBenefits({ phone, couponId, points, token }) {
  await ensureTables();
  if (couponId) {
    await sql`
      UPDATE member_coupons SET used_at = now(), order_token = ${token}
      WHERE id = ${Number(couponId)} AND phone = ${phone} AND used_at IS NULL
    `;
  }
  if (points > 0) {
    await sql`
      UPDATE welcome_points SET balance = balance - ${points}
      WHERE phone = ${phone} AND balance >= ${points}
    `;
  }
}

// 사진 후기 최초 1회 보상 — 회원(전화번호)당 한 번만. 지급했으면 금액, 이미 받았으면 0을 돌려준다.
// 가입 포인트와 같은 잔액(welcome_points)에 더해서 같은 조건(1만원 이상 주문)으로 쓰게 한다.
export async function grantFirstPhotoReviewReward(phone, reviewId) {
  await ensureTables();
  const inserted = await sql`
    INSERT INTO review_rewards (phone, review_id, amount) VALUES (${phone}, ${reviewId}, ${REVIEW_PHOTO_REWARD})
    ON CONFLICT (phone) DO NOTHING
    RETURNING phone
  `;
  if (inserted.length === 0) return 0;
  await sql`
    INSERT INTO welcome_points (phone, balance) VALUES (${phone}, ${REVIEW_PHOTO_REWARD})
    ON CONFLICT (phone) DO UPDATE SET balance = welcome_points.balance + ${REVIEW_PHOTO_REWARD}
  `;
  return REVIEW_PHOTO_REWARD;
}
