import Link from "next/link";
import { getInternalProducts, getOrders } from "@/lib/sheet";
import { getSummary, getTimeSeries, getProductPerformance, getHourlyDistribution, getFunnel, getDeviceBreakdown, getUtmBreakdown, resolveRange, kstDateString, PERIODS } from "@/lib/analytics";
import { getEngagementSummary, getEngagementByPage, isGa4Configured } from "@/lib/ga4";
import AdminLogoutButton from "../AdminLogoutButton";
import PurgeMyTrafficButton from "../PurgeMyTrafficButton";
import CategoryFilterSelect from "./CategoryFilterSelect";

export const dynamic = "force-dynamic";

function KpiCard({ label, value, sub }) {
  return (
    <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: "16px 18px", flex: "1 1 140px" }}>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{value}</div>
      {sub ? <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{sub}</div> : null}
    </div>
  );
}

function BarChart({ data, labelKey, valueKey, height = 120, format }) {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height, overflowX: "auto", padding: "4px 0" }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "1 0 auto", minWidth: 22 }}>
          <div style={{ fontSize: 10, color: "var(--muted)", opacity: d[valueKey] ? 1 : 0.55, marginBottom: 2 }}>{format ? format(d[valueKey] || 0) : d[valueKey] || 0}</div>
          <div
            style={{
              width: 16,
              height: Math.max(2, (d[valueKey] / max) * (height - 30)),
              background: "var(--ink)",
              borderRadius: 3,
            }}
          />
          <div style={{ fontSize: 9, color: "var(--muted)", marginTop: 4, whiteSpace: "nowrap" }}>{d[labelKey]}</div>
        </div>
      ))}
    </div>
  );
}

function DeviceBreakdownBar({ data }) {
  const rows = [
    { key: "mobile", label: "모바일", count: data.mobile, pct: data.mobilePct },
    { key: "pc", label: "PC", count: data.pc, pct: data.pcPct },
    ...(data.unknown > 0 ? [{ key: "unknown", label: "미분류", count: data.unknown, pct: data.unknownPct }] : []),
  ];
  return (
    <div>
      <div style={{ display: "flex", height: 22, borderRadius: 6, overflow: "hidden", background: "#F6F4EE", marginBottom: 12 }}>
        {rows.map((r, i) => (
          <div
            key={r.key}
            style={{
              width: `${Math.max(r.pct, r.pct > 0 ? 2 : 0)}%`,
              background: r.key === "mobile" ? "var(--ink)" : r.key === "pc" ? "#9B8F7A" : "var(--line)",
              borderRight: i < rows.length - 1 ? "2px solid #fff" : "none",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {rows.map((r) => (
          <div key={r.key} style={{ fontSize: 13 }}>
            <span style={{ fontWeight: 700 }}>{r.label}</span>{" "}
            <span style={{ color: "var(--muted)" }}>
              {r.count.toLocaleString()}회 · {r.pct.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const UTM_COLORS = ["var(--ink)", "#9B8F7A", "#C2B8A3", "#DCD3C0", "var(--line)"];
const UTM_LABELS = { direct: "직접 유입(링크 출처 없음)" };

function UtmBreakdownBar({ data }) {
  const rows = data.map((r, i) => ({ ...r, color: UTM_COLORS[i % UTM_COLORS.length] }));
  return (
    <div>
      <div style={{ display: "flex", height: 22, borderRadius: 6, overflow: "hidden", background: "#F6F4EE", marginBottom: 12 }}>
        {rows.map((r, i) => (
          <div
            key={r.source}
            style={{
              width: `${Math.max(r.pct, r.pct > 0 ? 2 : 0)}%`,
              background: r.color,
              borderRight: i < rows.length - 1 ? "2px solid #fff" : "none",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {rows.map((r) => (
          <div key={r.source} style={{ fontSize: 13 }}>
            <span style={{ fontWeight: 700 }}>{UTM_LABELS[r.source] || r.source}</span>{" "}
            <span style={{ color: "var(--muted)" }}>
              {r.count.toLocaleString()}회 · {r.pct.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FunnelChart({ data }) {
  const base = data[0]?.count || 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {data.map((stage, i) => {
        const prev = i > 0 ? data[i - 1].count : null;
        const stepRate = prev ? (prev > 0 ? (stage.count / prev) * 100 : 0) : null;
        const widthPct = base > 0 ? Math.max(4, (stage.count / base) * 100) : 0;
        return (
          <div key={stage.key}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 12, marginBottom: 4 }}>
              <span style={{ fontWeight: 700 }}>{stage.label}</span>
              <span style={{ color: "var(--muted)" }}>
                {stage.count.toLocaleString()}명
                {stepRate !== null ? ` · 이전 단계 대비 ${stepRate.toFixed(1)}%` : ""}
              </span>
            </div>
            <div style={{ background: "#F6F4EE", borderRadius: 6, height: 20, overflow: "hidden" }}>
              <div style={{ width: `${widthPct}%`, height: "100%", background: "var(--ink)", borderRadius: 6 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 매입현황 시트는 주문 하나당 품목 수만큼 행이 쌓인다(품목별 1행). 주문번호(id) 기준으로
// 묶어서 "주문 단위" 요약으로 만든다 — 발송인·유입경로 등은 같은 주문이면 모든 행이 같은
// 값이라 첫 행 것만 쓰면 된다.
function groupOrdersById(orders) {
  const map = new Map();
  for (const o of orders) {
    if (!map.has(o.id)) {
      map.set(o.id, {
        id: o.id,
        orderedAt: o.orderedAt,
        senderName: o.senderName,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
        utmSource: o.utmSource,
        items: [],
        totalAmount: 0,
      });
    }
    const group = map.get(o.id);
    group.items.push(o.item);
    group.totalAmount += o.totalAmount;
  }
  return Array.from(map.values()).sort((a, b) => (a.orderedAt < b.orderedAt ? 1 : -1));
}

// 날짜 입력칸 기본값은 한국 시간 기준 날짜여야 한다(UTC로 자르면 새벽엔 하루 전 날짜가 나옴).
function toDateInputValue(d) {
  return kstDateString(d);
}

function formatWon(n) {
  return n >= 10000 ? `${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)}만` : n.toLocaleString();
}

function formatDuration(sec) {
  const s = Math.round(sec || 0);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}분 ${r}초` : `${r}초`;
}

export default async function AdminDashboardPage({ searchParams }) {
  const period = PERIODS[searchParams?.period] ? searchParams.period : "day";
  const from = searchParams?.from || "";
  const to = searchParams?.to || "";
  const range = resolveRange(period, from, to, searchParams?.offset);
  const offset = range.offset;

  const [summary, visitSeries, orderSeries, revenueSeries, productPerf, hourly, funnel, deviceBreakdown, utmBreakdown, products, engagement, engagementByPage, orders] = await Promise.all([
    getSummary(range),
    getTimeSeries("pageviews", period, range),
    getTimeSeries("orders", period, range),
    getTimeSeries("revenue", period, range),
    getProductPerformance(range),
    getHourlyDistribution(range),
    getFunnel(range),
    getDeviceBreakdown(range),
    getUtmBreakdown(range),
    getInternalProducts(),
    getEngagementSummary(range),
    getEngagementByPage(range),
    getOrders(),
  ]);

  const productMap = new Map(products.map((p) => [p.id, { name: p.name, category: p.category }]));
  const presetPeriods = Object.entries(PERIODS).filter(([key]) => key !== "custom");
  // 매입현황 시트의 "주문일시"를 기준으로, 상단에서 고른 기간(range)에 맞게 주문도 같이 거른다
  // — "최근 주문"·"유입경로별 주문·매출" 모두 다른 지표들과 같은 기간 기준으로 보이게 한다.
  const rangeFilteredOrders = orders.filter((o) => {
    const orderedAt = new Date(o.orderedAt);
    return !isNaN(orderedAt) && orderedAt >= range.startDate && orderedAt < range.endDate;
  });
  const groupedOrders = groupOrdersById(rangeFilteredOrders);
  const recentOrders = groupedOrders.slice(0, 30);

  // 유입경로(utm_source)별 주문 수·매출 — 위와 같은 기간(range) 기준.
  const orderUtmBreakdown = Array.from(
    groupedOrders
      .reduce((map, o) => {
        const key = o.utmSource || "direct";
        const entry = map.get(key) || { source: key, count: 0, revenue: 0 };
        entry.count += 1;
        entry.revenue += o.totalAmount;
        map.set(key, entry);
        return map;
      }, new Map())
      .values()
  ).sort((a, b) => b.revenue - a.revenue);

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort();
  const selectedCategory = searchParams?.cat || "all";

  const SORT_FIELD_LABELS = {
    purchaseQty: "구매수",
    clickCount: "클릭수",
    sellThroughRate: "판매율",
    revenue: "매출",
  };
  const sortField = SORT_FIELD_LABELS[searchParams?.sort] ? searchParams.sort : "clickCount";
  const sortDir = searchParams?.dir === "asc" ? "asc" : "desc";
  function sortHref(field) {
    const nextDir = sortField === field && sortDir === "desc" ? "asc" : "desc";
    const params = new URLSearchParams();
    params.set("period", period);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (offset > 0) params.set("offset", String(offset));
    if (selectedCategory !== "all") params.set("cat", selectedCategory);
    params.set("sort", field);
    params.set("dir", nextDir);
    return `/admin?${params.toString()}`;
  }
  function sortArrow(field) {
    if (sortField !== field) return " ⇅";
    return sortDir === "asc" ? " ▲" : " ▼";
  }
  // 전역 CSS(a{text-decoration:none})에 묻히지 않게, 정렬 가능한 열 제목은 점선 밑줄로
  // 눌러볼 수 있다는 걸 드러낸다. 현재 정렬 기준인 열은 진하게 강조한다.
  function sortHeaderStyle(field) {
    const active = sortField === field;
    return {
      color: active ? "var(--ink)" : "var(--muted)",
      fontWeight: active ? 800 : 600,
      textDecoration: "underline",
      textDecorationStyle: "dotted",
      textUnderlineOffset: 3,
      whiteSpace: "nowrap",
    };
  }

  const filteredProductPerf = (
    selectedCategory === "all"
      ? [...productPerf]
      : productPerf.filter((row) => productMap.get(row.productId)?.category === selectedCategory)
  ).sort((a, b) => (sortDir === "asc" ? a[sortField] - b[sortField] : b[sortField] - a[sortField]));

  return (
    <div className="wrap" style={{ maxWidth: 1100 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h1 className="serif" style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>단단상회 분석 대시보드</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/admin/purchase-orders" style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>오늘의 발주</Link>
          <Link href="/admin/reviews" style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>리뷰 관리</Link>
          <Link href="/admin/taste" style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>취향 게임</Link>
          <PurgeMyTrafficButton />
          <AdminLogoutButton />
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 28 }}>
        <KpiCard label="오늘 방문수" value={summary.todayVisits.toLocaleString()} />
        <KpiCard label="누적 방문수" value={summary.totalVisits.toLocaleString()} />
        <KpiCard label="오늘 매출" value={`${summary.todaySales.toLocaleString()}원`} />
        <KpiCard label={`전환율 (${range.label})`} value={`${summary.conversionRate.toFixed(1)}%`} sub="방문 세션 대비 구매 세션 비율" />
        <KpiCard
          label={`평균 참여시간 (${range.label})`}
          value={engagement ? formatDuration(engagement.avgEngagementSec) : "-"}
          sub={engagement ? `세션 ${engagement.sessions.toLocaleString()}개 · 참여율 ${engagement.engagementRate.toFixed(1)}%` : "GA4 연동 필요"}
        />
      </div>

      <div className="section-head">
        <h2 className="section-title">기간별 추이</h2>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {presetPeriods.map(([key, cfg]) => (
            <a
              key={key}
              href={`/admin?period=${key}`}
              className={`tab ${period === key ? "active" : ""}`}
              style={{ fontSize: 12, padding: "6px 12px" }}
            >
              {cfg.label}
            </a>
          ))}
          <details style={{ position: "relative" }} open={period === "custom" ? true : undefined}>
            <summary
              className={`tab ${period === "custom" ? "active" : ""}`}
              style={{ fontSize: 12, padding: "6px 12px", cursor: "pointer", listStyle: "none" }}
            >
              직접입력
            </summary>
            <form
              method="get"
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                right: 0,
                zIndex: 10,
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: 4,
                padding: 10,
                display: "flex",
                flexDirection: "column",
                gap: 6,
                boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                whiteSpace: "nowrap",
              }}
            >
              <input type="hidden" name="period" value="custom" />
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  type="date"
                  name="from"
                  defaultValue={from || toDateInputValue(range.startDate)}
                  className="input"
                  style={{ padding: "6px 8px", fontSize: 12, width: 140 }}
                  required
                />
                <span style={{ fontSize: 12, color: "var(--muted)" }}>~</span>
                <input
                  type="date"
                  name="to"
                  defaultValue={to || toDateInputValue(new Date())}
                  className="input"
                  style={{ padding: "6px 8px", fontSize: 12, width: 140 }}
                  required
                />
              </div>
              <button className="btn" type="submit" style={{ fontSize: 12, padding: "8px 10px" }}>조회</button>
            </form>
          </details>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, fontSize: 13 }}>
        {period !== "custom" && (
          <a href={`/admin?period=${period}&offset=${offset + 1}`} className="tab" style={{ fontSize: 12, padding: "6px 12px" }}>
            ◀ {PERIODS[period].prev}
          </a>
        )}
        <span style={{ fontWeight: 700 }}>{range.label}</span>
        {period !== "custom" && offset > 0 && (
          <>
            <a href={`/admin?period=${period}&offset=${offset - 1}`} className="tab" style={{ fontSize: 12, padding: "6px 12px" }}>
              다음 ▶
            </a>
            <a href={`/admin?period=${period}`} className="tab" style={{ fontSize: 12, padding: "6px 12px" }}>
              {PERIODS[period].current}로
            </a>
          </>
        )}
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>방문수 (페이지뷰)</div>
        <BarChart data={visitSeries} labelKey="bucket" valueKey="count" />
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>주문 건수 (주문 1건 = 1, 품목 수와 무관)</div>
        <BarChart data={orderSeries} labelKey="bucket" valueKey="count" />
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 28 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>매출 (원)</div>
        <BarChart data={revenueSeries} labelKey="bucket" valueKey="count" format={formatWon} />
      </div>

      <div className="section-head">
        <h2 className="section-title">전환 퍼널</h2>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{range.label} · 어느 단계에서 이탈하는지 확인</div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 28 }}>
        <FunnelChart data={funnel} />
      </div>

      <div className="section-head">
        <h2 className="section-title">기기별 유입</h2>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{range.label} · 모바일 / PC</div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 28 }}>
        {deviceBreakdown.total === 0 ? (
          <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, padding: 8 }}>이 기간에는 쌓인 데이터가 없어요.</div>
        ) : (
          <DeviceBreakdownBar data={deviceBreakdown} />
        )}
      </div>

      <div className="section-head">
        <h2 className="section-title">채널별 유입</h2>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>
          {range.label} · 공유 링크 ?utm_source= 기준 (예: 스레드 링크는 utm_source=threads, 오픈톡방 링크는 utm_source=kakao 식으로 붙여서 공유하면 구분돼요)
        </div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 16 }}>
        {utmBreakdown.length === 0 ? (
          <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, padding: 8 }}>이 기간에는 쌓인 데이터가 없어요.</div>
        ) : (
          <UtmBreakdownBar data={utmBreakdown} />
        )}
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, overflow: "hidden", marginBottom: 28 }}>
        <div style={{ padding: "10px 14px", fontSize: 12, color: "var(--muted)", borderBottom: "1px solid var(--line)" }}>
          유입경로별 주문·매출 ({range.label})
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F6F4EE", textAlign: "left" }}>
                <th style={{ padding: "10px 14px" }}>유입경로</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>주문수</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>매출</th>
              </tr>
            </thead>
            <tbody>
              {orderUtmBreakdown.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ padding: 20, textAlign: "center", color: "var(--muted)" }}>
                    주문이 아직 없어요.
                  </td>
                </tr>
              ) : (
                orderUtmBreakdown.map((row) => (
                  <tr key={row.source} style={{ borderTop: "1px solid var(--line)" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 700 }}>{UTM_LABELS[row.source] || row.source}</td>
                    <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.count.toLocaleString()}건</td>
                    <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.revenue.toLocaleString()}원</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">시간대별 방문 분포</h2>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{range.label}</div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 28 }}>
        <BarChart data={hourly} labelKey="hour" valueKey="count" height={100} />
      </div>

      <div className="section-head">
        <h2 className="section-title">상품별 성과</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            {range.label} · {SORT_FIELD_LABELS[sortField]} {sortDir === "asc" ? "낮은" : "높은"} 순
          </div>
          <CategoryFilterSelect categories={categories} value={selectedCategory} period={period} from={from} to={to} offset={offset} />
        </div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, overflow: "hidden", marginBottom: 40 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F6F4EE", textAlign: "left" }}>
                <th style={{ padding: "10px 14px" }}>상품</th>
                <th style={{ padding: "10px 14px" }}>카테고리</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>
                  <Link href={sortHref("purchaseQty")} style={sortHeaderStyle("purchaseQty")}>구매수{sortArrow("purchaseQty")}</Link>
                </th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>
                  <Link href={sortHref("clickCount")} style={sortHeaderStyle("clickCount")}>클릭수{sortArrow("clickCount")}</Link>
                </th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>
                  <Link href={sortHref("sellThroughRate")} style={sortHeaderStyle("sellThroughRate")}>판매율{sortArrow("sellThroughRate")}</Link>
                </th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>
                  <Link href={sortHref("revenue")} style={sortHeaderStyle("revenue")}>매출{sortArrow("revenue")}</Link>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProductPerf.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 20, textAlign: "center", color: "var(--muted)" }}>
                    이 기간에는 쌓인 데이터가 없어요.
                  </td>
                </tr>
              ) : (
                filteredProductPerf.map((row) => {
                  const p = productMap.get(row.productId);
                  return (
                    <tr key={row.productId} style={{ borderTop: "1px solid var(--line)" }}>
                      <td style={{ padding: "10px 14px", fontWeight: 700 }}>{p ? p.name : row.productId}</td>
                      <td style={{ padding: "10px 14px", color: "var(--muted)" }}>{p ? p.category : "-"}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.purchaseQty.toLocaleString()}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.clickCount.toLocaleString()}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.sellThroughRate.toFixed(1)}%</td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.revenue.toLocaleString()}원</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">최근 주문</h2>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{range.label} · 최신 {recentOrders.length}건 · 유입경로(첫 방문 utm_source) 포함</div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, overflow: "hidden", marginBottom: 40 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F6F4EE", textAlign: "left" }}>
                <th style={{ padding: "10px 14px" }}>주문번호</th>
                <th style={{ padding: "10px 14px" }}>주문일시</th>
                <th style={{ padding: "10px 14px" }}>발송인</th>
                <th style={{ padding: "10px 14px" }}>품목</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>합계금액</th>
                <th style={{ padding: "10px 14px" }}>상태</th>
                <th style={{ padding: "10px 14px" }}>유입경로</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 20, textAlign: "center", color: "var(--muted)" }}>
                    주문이 아직 없어요.
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o.id} style={{ borderTop: "1px solid var(--line)" }}>
                    <td style={{ padding: "10px 14px", color: "var(--muted)" }}>{o.id}</td>
                    <td style={{ padding: "10px 14px", color: "var(--muted)" }}>{o.orderedAt}</td>
                    <td style={{ padding: "10px 14px" }}>{o.senderName}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 700 }}>
                      {o.items[0]}
                      {o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ""}
                    </td>
                    <td style={{ padding: "10px 14px", textAlign: "right" }}>{o.totalAmount.toLocaleString()}원</td>
                    <td style={{ padding: "10px 14px", color: "var(--muted)" }}>{o.orderStatus || o.paymentStatus}</td>
                    <td style={{ padding: "10px 14px", color: "var(--muted)" }}>{o.utmSource || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">페이지별 참여시간 (GA4)</h2>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{range.label} · 참여시간 많은 순 상위 10개</div>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 4, overflow: "hidden", marginBottom: 40 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F6F4EE", textAlign: "left" }}>
                <th style={{ padding: "10px 14px" }}>페이지</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>세션수</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>평균 참여시간</th>
              </tr>
            </thead>
            <tbody>
              {!isGa4Configured() ? (
                <tr>
                  <td colSpan={3} style={{ padding: 20, textAlign: "center", color: "var(--muted)" }}>
                    GA4 서비스 계정 연동이 필요해요. (GA4_PROPERTY_ID / GA4_SERVICE_ACCOUNT_KEY 환경변수 미설정)
                  </td>
                </tr>
              ) : engagementByPage.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ padding: 20, textAlign: "center", color: "var(--muted)" }}>
                    이 기간에는 쌓인 데이터가 없어요.
                  </td>
                </tr>
              ) : (
                engagementByPage.map((row) => {
                  const match = row.pagePath.match(/^\/product\/([^/?#]+)/);
                  const product = match ? productMap.get(match[1]) : null;
                  return (
                    <tr key={row.pagePath} style={{ borderTop: "1px solid var(--line)" }}>
                      <td style={{ padding: "10px 14px", fontWeight: 700 }}>
                        {product ? product.name : row.pagePath}
                        {product && <span style={{ fontWeight: 400, color: "var(--muted)" }}> ({row.pagePath})</span>}
                      </td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>{row.sessions.toLocaleString()}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>{formatDuration(row.avgEngagementSec)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
