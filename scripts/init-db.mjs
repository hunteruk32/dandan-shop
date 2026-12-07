// 분석용 이벤트 테이블 생성 스크립트. 최초 1회, 또는 스키마 변경 시 다시 실행합니다.
//   node scripts/init-db.mjs
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "fs";
import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(__dirname, "..", ".env.local") });

const sql = neon(process.env.DATABASE_URL);

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id BIGSERIAL PRIMARY KEY,
      event_type TEXT NOT NULL,
      path TEXT,
      product_id TEXT,
      session_id TEXT,
      qty INTEGER,
      amount INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS events_type_created_idx ON events (event_type, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS events_product_idx ON events (product_id) WHERE product_id IS NOT NULL`;
  await sql`CREATE INDEX IF NOT EXISTS events_session_idx ON events (session_id)`;

  // 모바일/PC 유입 분석용 — 기존 테이블에도 적용되도록 ALTER로 추가한다.
  await sql`ALTER TABLE events ADD COLUMN IF NOT EXISTS device_type TEXT`;

  // 채널별 유입(스레드·오픈톡방 등) 분석용 — 방문 시 ?utm_source= 값을 그대로 저장한다.
  await sql`ALTER TABLE events ADD COLUMN IF NOT EXISTS utm_source TEXT`;

  await sql`
    CREATE TABLE IF NOT EXISTS reviews (
      id BIGSERIAL PRIMARY KEY,
      product_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      author_name TEXT NOT NULL,
      rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      content TEXT NOT NULL,
      photo_url TEXT,
      hidden BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews (product_id, hidden, created_at)`;

  // 매입처별 발주 이력. 같은 주문의 같은 품목을 다음날 또 발주 목록에 올리지 않기 위한 중복 방지용.
  await sql`
    CREATE TABLE IF NOT EXISTS supplier_order_log (
      id BIGSERIAL PRIMARY KEY,
      order_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      supplier TEXT NOT NULL,
      method TEXT NOT NULL,
      ordered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (order_id, item_name)
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS supplier_order_log_supplier_idx ON supplier_order_log (supplier, ordered_at)`;

  // 카드결제 주문은 토스 승인이 끝나기 전까지 매입현황시트에 만들지 않는다 — 결제창을
  // 닫고 나가거나 실패해도 "결제 안 한 주문"이 시트에 남지 않게 하기 위함. 주문 생성에
  // 필요한 정보를 승인 전까지 여기 잠깐 보관해뒀다가, 승인되면 시트에 쓰고 바로 지운다.
  await sql`
    CREATE TABLE IF NOT EXISTS pending_card_orders (
      token TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  // 비밀번호 찾기용 전화번호 인증(SMS/알림톡) 코드. 전화번호+목적별로 최신 1건만 유효하게 쓴다.
  await sql`
    CREATE TABLE IF NOT EXISTS otp_codes (
      id BIGSERIAL PRIMARY KEY,
      phone TEXT NOT NULL,
      purpose TEXT NOT NULL,
      code TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT false,
      attempts SMALLINT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS otp_codes_phone_purpose_idx ON otp_codes (phone, purpose, created_at)`;

  console.log("done: events, reviews, supplier_order_log, pending_card_orders, otp_codes tables ready");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
