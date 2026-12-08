import { sql } from "./db";

// buckets: 프리셋에서 "현재 단위 포함, 최근 몇 개 단위"를 보여줄지.
// 시작 시점을 단위 경계(KST 자정·월요일·1일 등)로 맞춰서 첫 막대가 "중간부터 잘린" 값이 되지 않게 한다.
export const PERIODS = {
  day: { label: "일별", trunc: "day", interval: "1 day", buckets: 30 },
  week: { label: "주별", trunc: "week", interval: "1 week", buckets: 12 },
  month: { label: "월별", trunc: "month", interval: "1 month", buckets: 12 },
  quarter: { label: "분기별", trunc: "quarter", interval: "3 months", buckets: 8 },
  half: { label: "반기별", trunc: null, interval: null, buckets: 6 }, // 버킷은 커스텀 처리
  year: { label: "연간", trunc: "year", interval: "1 year", buckets: 5 },
  custom: { label: "직접입력", trunc: null, interval: null, buckets: 0 },
};

const TZ = "Asia/Seoul";
const DAY_MS = 24 * 60 * 60 * 1000;
const KST_MS = 9 * 60 * 60 * 1000;

const INTERVALS = { day: "1 day", week: "1 week", month: "1 month", quarter: "3 months", year: "1 year" };

function kstParts(d) {
  const k = new Date(d.getTime() + KST_MS);
  return { y: k.getUTCFullYear(), m: k.getUTCMonth(), d: k.getUTCDate(), dow: k.getUTCDay() };
}
// KST 기준 y-m-d 00:00 의 실제 시각(Date.UTC가 월/일 넘침을 알아서 보정해준다)
function kstMidnight(y, m, d) {
  return new Date(Date.UTC(y, m, d) - KST_MS);
}
export function kstDateString(date) {
  return new Date(date.getTime() + KST_MS).toISOString().slice(0, 10);
}

// 현재 단위를 포함해 최근 n개 단위가 시작되는 시각(단위 경계에 정렬)
function alignedStart(period, now, n) {
  const p = kstParts(now);
  switch (period) {
    case "week": {
      const sinceMonday = (p.dow + 6) % 7;
      return kstMidnight(p.y, p.m, p.d - sinceMonday - (n - 1) * 7);
    }
    case "month": return kstMidnight(p.y, p.m - (n - 1), 1);
    case "quarter": return kstMidnight(p.y, Math.floor(p.m / 3) * 3 - (n - 1) * 3, 1);
    case "half": return kstMidnight(p.y, (p.m < 6 ? 0 : 6) - (n - 1) * 6, 1);
    case "year": return kstMidnight(p.y - (n - 1), 0, 1);
    default: return kstMidnight(p.y, p.m, p.d - (n - 1));
  }
}

// period + (period==='custom'일 때) from/to("YYYY-MM-DD")를 실제 [startDate, endDate) 범위로 바꾼다.
// 대시보드의 모든 지표(추이·전환율·시간대별·상품성과·유입·주문)가 이 범위 하나를 공유해서
// "선택한 기간에 맞춰 다 같이 바뀌는" 동작이 되게 한다. 라벨에는 실제 조회 날짜를 같이 보여준다.
export function resolveRange(period, from, to) {
  if (period === "custom" && from && to) {
    const startDate = new Date(`${from}T00:00:00+09:00`);
    const endDate = new Date(`${to}T00:00:00+09:00`);
    endDate.setUTCDate(endDate.getUTCDate() + 1); // to 날짜 자정까지 포함
    if (!isNaN(startDate) && !isNaN(endDate) && startDate < endDate) {
      return { startDate, endDate, label: `${from} ~ ${to}` };
    }
  }
  const key = PERIODS[period] && period !== "custom" ? period : "day";
  const cfg = PERIODS[key];
  const now = new Date();
  const startDate = alignedStart(key, now, cfg.buckets);
  const endDate = now;
  return { startDate, endDate, label: `${cfg.label} (${kstDateString(startDate)} ~ ${kstDateString(now)})` };
}

function truncForRange(period, startDate, endDate) {
  if (period && period !== "custom" && PERIODS[period]?.trunc) return PERIODS[period].trunc;
  const days = (endDate - startDate) / DAY_MS;
  if (days <= 62) return "day";
  if (days <= 210) return "week";
  if (days <= 900) return "month";
  return "quarter";
}

// 이벤트 종류별로 "무엇을 셀지". 주문은 품목(order_item) 행이 품목 수만큼 쌓이므로
// 주문 건수는 주문번호(order_id, 없는 예전 행은 같은 세션·같은 초)로 중복을 제거해 센다.
// neon의 sql 태그는 조각(fragment) 끼워넣기를 지원하지 않아서 SQL 문자열 조각으로 만든다.
// (여기 들어가는 문자열은 전부 이 파일 안의 고정 값이라 안전하다.)
function metricSql(metric, withOrderId) {
  if (metric === "orders") {
    const key = "COALESCE(session_id, 'x') || '@' || date_trunc('second', created_at)::text";
    return `COUNT(DISTINCT ${withOrderId ? `COALESCE(order_id, ${key})` : key})::int`;
  }
  if (metric === "revenue") return "COALESCE(SUM(amount), 0)::int";
  return "COUNT(*)::int";
}
const METRIC_EVENT = { pageviews: "pageview", orders: "order_item", revenue: "order_item" };

// 방문/주문/매출을 기간 단위(일/주/월/분기/연)로 집계. 데이터가 없는 단위도 0으로 채워서
// 막대가 비는 날짜 없이 시간 순서대로 이어지게 한다.
// 라벨은 반드시 SQL(to_char)에서 텍스트로 만들어서 돌려준다 — bucket을 JS Date로 다시 파싱하면
// "타임존 없는 벽시계 시각 문자열"을 로컬 타임존(배포 환경은 UTC, 로컬 개발은 KST)에 따라 서로
// 다르게 해석해버려서 날짜가 하루씩 밀리는 문제가 생기기 때문.
// trunc는 PERIODS 화이트리스트 또는 truncForRange에서만 오는 값이라 안전하다.
async function bucketedStandard(metric, trunc, startDate, endDate) {
  const eventType = METRIC_EVENT[metric];
  const interval = INTERVALS[trunc];
  const format =
    trunc === "year" ? 'YYYY"년"' :
    trunc === "quarter" ? 'YYYY."Q"Q' :
    trunc === "month" ? "YYYY.MM" :
    trunc === "week" ? 'MM/DD"주"' :
    "MM/DD";
  const lastMoment = new Date(endDate.getTime() - 1);

  const run = (withOrderId) =>
    sql.query(
      `WITH b AS (
        SELECT generate_series(
          date_trunc($1, $2::timestamptz AT TIME ZONE $3),
          date_trunc($1, $4::timestamptz AT TIME ZONE $3),
          $5::interval
        ) AS bucket_sort
      ),
      c AS (
        SELECT date_trunc($1, created_at AT TIME ZONE $3) AS bucket_sort, ${metricSql(metric, withOrderId)} AS value
        FROM events
        WHERE event_type = $6 AND created_at >= $2::timestamptz AND created_at < $7::timestamptz
        GROUP BY 1
      )
      SELECT to_char(b.bucket_sort, $8) AS bucket, COALESCE(c.value, 0)::int AS count
      FROM b LEFT JOIN c ON c.bucket_sort = b.bucket_sort
      ORDER BY b.bucket_sort ASC`,
      [trunc, startDate.toISOString(), TZ, lastMoment.toISOString(), interval, eventType, endDate.toISOString(), format]
    );
  let rows;
  try {
    rows = await run(true);
  } catch {
    // order_id 컬럼을 아직 안 만든 배포 직후(/api/admin/setup-db 실행 전)에도 대시보드가 죽지 않게 한다.
    rows = await run(false);
  }
  return rows.map((r) => ({ bucket: r.bucket, count: r.count }));
}

// 반기(半期)는 Postgres date_trunc에 없어서 직접 계산(0 채우기 포함). 라벨도 SQL에서 문자열로 만든다.
async function bucketedHalf(metric, startDate, endDate) {
  const eventType = METRIC_EVENT[metric];
  const run = (withOrderId) =>
    sql.query(
      `SELECT
        EXTRACT(YEAR FROM created_at AT TIME ZONE $1)::int AS y,
        CASE WHEN EXTRACT(MONTH FROM created_at AT TIME ZONE $1) <= 6 THEN 1 ELSE 2 END AS half,
        ${metricSql(metric, withOrderId)} AS value
      FROM events
      WHERE event_type = $2 AND created_at >= $3::timestamptz AND created_at < $4::timestamptz
      GROUP BY 1, 2`,
      [TZ, eventType, startDate.toISOString(), endDate.toISOString()]
    );
  let rows;
  try {
    rows = await run(true);
  } catch {
    rows = await run(false);
  }
  const byKey = new Map(rows.map((r) => [`${r.y}-${r.half}`, r.value]));
  const s = kstParts(startDate);
  const e = kstParts(new Date(endDate.getTime() - 1));
  let y = s.y;
  let h = s.m < 6 ? 1 : 2;
  const endY = e.y;
  const endH = e.m < 6 ? 1 : 2;
  const out = [];
  while (y < endY || (y === endY && h <= endH)) {
    out.push({ bucket: `${y}년 ${h}반기`, count: byKey.get(`${y}-${h}`) || 0 });
    if (h === 1) h = 2; else { h = 1; y += 1; }
  }
  return out;
}

// period: 'day' | 'week' | 'month' | 'quarter' | 'half' | 'year' | 'custom'
// metric: 'pageviews'(방문=페이지뷰 수) | 'orders'(주문 건수) | 'revenue'(매출 원)
export async function getTimeSeries(metric, period, range) {
  if (!METRIC_EVENT[metric]) throw new Error(`unknown metric: ${metric}`);
  if (period === "half") return bucketedHalf(metric, range.startDate, range.endDate);
  const trunc = truncForRange(period, range.startDate, range.endDate);
  return bucketedStandard(metric, trunc, range.startDate, range.endDate);
}

// "오늘"/"누적"은 항상 실시간 기준(기간 선택과 무관), 전환율만 선택된 기간 범위로 계산한다.
export async function getSummary(range) {
  const [today, total, todayRevenue, rangeVisits, rangePurchasers] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM events WHERE event_type = 'pageview' AND created_at >= date_trunc('day', now() AT TIME ZONE ${TZ}) AT TIME ZONE ${TZ}`,
    sql`SELECT COUNT(*)::int AS c FROM events WHERE event_type = 'pageview'`,
    sql`SELECT COALESCE(SUM(amount), 0)::int AS s FROM events WHERE event_type = 'order_item' AND created_at >= date_trunc('day', now() AT TIME ZONE ${TZ}) AT TIME ZONE ${TZ}`,
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'pageview' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'order_item' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
  ]);

  const todayVisits = today[0].c;
  const totalVisits = total[0].c;
  const todaySales = todayRevenue[0].s;
  const visitSessions = rangeVisits[0].c;
  const purchaseSessions = rangePurchasers[0].c;
  const conversionRate = visitSessions > 0 ? (purchaseSessions / visitSessions) * 100 : 0;

  return { todayVisits, totalVisits, todaySales, conversionRate };
}

// 상품별 클릭수(상세페이지 조회수) · 구매수 · 판매율 — 선택된 기간 범위 내로 한정.
export async function getProductPerformance(range) {
  const rows = await sql`
    WITH clicks AS (
      SELECT product_id, COUNT(*)::int AS click_count
      FROM events
      WHERE event_type = 'pageview' AND product_id IS NOT NULL
        AND created_at >= ${range.startDate} AND created_at < ${range.endDate}
      GROUP BY product_id
    ),
    purchases AS (
      SELECT product_id, SUM(qty)::int AS purchase_qty, SUM(amount)::int AS revenue
      FROM events
      WHERE event_type = 'order_item' AND product_id IS NOT NULL
        AND created_at >= ${range.startDate} AND created_at < ${range.endDate}
      GROUP BY product_id
    )
    SELECT
      COALESCE(c.product_id, p.product_id) AS product_id,
      COALESCE(c.click_count, 0) AS click_count,
      COALESCE(p.purchase_qty, 0) AS purchase_qty,
      COALESCE(p.revenue, 0) AS revenue
    FROM clicks c
    FULL OUTER JOIN purchases p ON c.product_id = p.product_id
    ORDER BY click_count DESC
  `;
  return rows.map((r) => ({
    productId: r.product_id,
    clickCount: r.click_count,
    purchaseQty: r.purchase_qty,
    revenue: r.revenue,
    sellThroughRate: r.click_count > 0 ? (r.purchase_qty / r.click_count) * 100 : 0,
  }));
}

// 전환 퍼널 — 같은 세션(session_id) 기준으로 각 단계를 거친 방문자 수를 센다.
// 방문 → 상품상세 조회 → 담기/주문 시도 → 결제 페이지 진입 → 주문 완료.
export async function getFunnel(range) {
  const [visits, productViews, addToCart, checkoutViews, orders] = await Promise.all([
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'pageview' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'pageview' AND product_id IS NOT NULL AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'add_to_cart' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'pageview' AND path = '/checkout' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
    sql`SELECT COUNT(DISTINCT session_id)::int AS c FROM events WHERE event_type = 'order_item' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}`,
  ]);

  return [
    { key: "visit", label: "전체 방문", count: visits[0].c },
    { key: "product_view", label: "상품상세 조회", count: productViews[0].c },
    { key: "add_to_cart", label: "담기 · 주문시도", count: addToCart[0].c },
    { key: "checkout_view", label: "결제 페이지 진입", count: checkoutViews[0].c },
    { key: "order", label: "주문 완료", count: orders[0].c },
  ];
}

// 모바일/PC 유입 비중 — 선택된 기간 범위 내로 한정. device_type 기록 전에 쌓인 이벤트는
// null이라 "미분류"로 묶는다.
export async function getDeviceBreakdown(range) {
  let rows;
  try {
    rows = await sql`
      SELECT COALESCE(device_type, 'unknown') AS device_type, COUNT(*)::int AS count
      FROM events
      WHERE event_type = 'pageview' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}
      GROUP BY 1
    `;
  } catch {
    // /api/admin/setup-db로 device_type 컬럼을 아직 안 만든 배포 직후에도 대시보드 전체가
    // 죽지 않도록, 이 섹션만 빈 데이터로 처리한다.
    rows = [];
  }
  const byType = new Map(rows.map((r) => [r.device_type, r.count]));
  const mobile = byType.get("mobile") || 0;
  const pc = byType.get("pc") || 0;
  const unknown = byType.get("unknown") || 0;
  const total = mobile + pc + unknown;
  const pct = (n) => (total > 0 ? (n / total) * 100 : 0);
  return {
    mobile,
    pc,
    unknown,
    total,
    mobilePct: pct(mobile),
    pcPct: pct(pc),
    unknownPct: pct(unknown),
  };
}

// 채널별(스레드·오픈톡방 등) 유입 — 공유 링크의 ?utm_source= 값 기준, 선택된 기간
// 범위 내로 한정. 값이 없으면(직접 접속·검색 등) "direct"로 묶는다. 많이 들어온 순으로 정렬.
export async function getUtmBreakdown(range) {
  let rows;
  try {
    rows = await sql`
      SELECT COALESCE(NULLIF(utm_source, ''), 'direct') AS utm_source, COUNT(*)::int AS count
      FROM events
      WHERE event_type = 'pageview' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}
      GROUP BY 1
      ORDER BY count DESC
    `;
  } catch {
    // utm_source 컬럼을 아직 안 만든 배포 직후에도 대시보드 전체가 죽지 않도록,
    // 이 섹션만 빈 데이터로 처리한다.
    rows = [];
  }
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  return rows.map((r) => ({
    source: r.utm_source,
    count: r.count,
    pct: total > 0 ? (r.count / total) * 100 : 0,
  }));
}

// 상품별 전체 기간 클릭수(상세페이지 조회수) — 홈 화면 "카테고리별 둘러보기" 정렬용.
// 손님 화면(홈페이지)에서도 쓰이므로, DB 조회가 실패해도(쿼터 초과 등) 빈 객체를 돌려줘서
// 홈페이지 전체가 죽지 않게 한다 — 이 경우 호출 쪽에서 기존 순서로 자연히 대체된다.
export async function getProductClickCounts() {
  try {
    const rows = await sql`
      SELECT product_id, COUNT(*)::int AS click_count
      FROM events
      WHERE event_type = 'pageview' AND product_id IS NOT NULL
      GROUP BY product_id
    `;
    const map = {};
    for (const r of rows) map[r.product_id] = r.click_count;
    return map;
  } catch {
    return {};
  }
}

// 시간대별(0~23시) 방문 분포 — 선택된 기간 범위 내로 한정.
export async function getHourlyDistribution(range) {
  const rows = await sql`
    SELECT EXTRACT(HOUR FROM created_at AT TIME ZONE ${TZ})::int AS hour, COUNT(*)::int AS count
    FROM events
    WHERE event_type = 'pageview' AND created_at >= ${range.startDate} AND created_at < ${range.endDate}
    GROUP BY hour
    ORDER BY hour ASC
  `;
  const byHour = new Map(rows.map((r) => [r.hour, r.count]));
  return Array.from({ length: 24 }, (_, h) => ({ hour: h, count: byHour.get(h) || 0 }));
}
