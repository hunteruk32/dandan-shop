import Link from "next/link";
import { ISLAND_SHIPPING_NOTICE, sameDayShippingNotice } from "@/lib/shippingNotice";
import HolidayShippingNoticeLine from "../../HolidayShippingNoticeLine";

// 모든 상품 상세 하단 공통 영역: 상품정보고시 · 보관방법 · 배송방식 · 교환/환불.
// 상품별 고시 행(info)이 있으면 그대로, 없으면 시트 정보로 기본 행을 만들고 라벨 확인 문구를 붙인다.
const GENERIC_STORAGE =
  "수령 즉시 상품 포장에 표시된 보관방법대로 보관해 주세요. 냉동상품은 -18℃ 이하 냉동 보관, 해동한 상품은 재냉동하지 말고 가급적 빨리 드세요.";

const th = { width: "27%", padding: "5px 8px", textAlign: "left", fontWeight: 600, color: "var(--muted)", background: "#fafafa", verticalAlign: "top" };
const td = { padding: "5px 8px", wordBreak: "keep-all" };
const h = { fontSize: 12, fontWeight: 800, margin: "14px 0 6px" };

function Table({ rows }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, lineHeight: 1.45 }}>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} style={{ borderTop: "1px solid var(--line)" }}>
            <th scope="row" style={th}>{k}</th>
            <td style={td}>{v}</td>
          </tr>
        ))}
        <tr style={{ borderTop: "1px solid var(--line)" }} />
      </tbody>
    </table>
  );
}

export default function ProductCommonInfo({ product, extras, imageHasNotice = false, holidayNoticeActive = false }) {
  const info = extras?.info?.length ? extras.info : null;
  const storage = info?.find(([k]) => k === "보관방법")?.[1];

  const rows = info || [
    ["제품명", product.name],
    ["판매단위", product.options.map((o) => o.name).filter(Boolean).join(" / ") || "-"],
    ["구성·원산지·원재료", "위 상세 이미지의 한글표시사항을 확인해 주세요."],
    ["판매자", "단단상회"],
  ];

  const tight = { fontSize: 11, lineHeight: 1.6, color: "var(--muted)" };

  return (
    <section id="product-notice" aria-label="상품정보고시·보관·배송" style={{ marginTop: 20 }}>
      {extras?.infoGroups?.length ? (
        <>
          <div style={{ ...h, marginTop: 0 }}>상품정보고시 (품목별)</div>
          {extras.infoGroups.map((g) => (
            <div key={g.title} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, margin: "6px 0 3px" }}>{g.title}</div>
              <Table rows={g.rows} />
            </div>
          ))}
        </>
      ) : imageHasNotice ? null : (
        <>
          <div style={{ ...h, marginTop: 0 }}>상품정보고시</div>
          <Table rows={rows} />
        </>
      )}

      <div style={h}>보관방법</div>
      <div style={tight}>
        {storage ? <b style={{ color: "var(--ink)" }}>{storage}. </b> : null}
        {GENERIC_STORAGE}
      </div>

      <div id="shipping-policy" />
      <div style={h}>배송방식</div>
      <div style={tight}>
        <div>택배 발송 · 신선식품은 아이스박스·아이스팩으로 포장해 보내드려요.</div>
        <div>{sameDayShippingNotice(product.shippingCutoff)}</div>
        <HolidayShippingNoticeLine active={holidayNoticeActive} style={{ marginTop: 4, fontSize: 11 }} />
        <div>{ISLAND_SHIPPING_NOTICE} 안내된 발송 예정일보다 3일 이상 지연되면 취소·전액 환불이 가능해요.</div>
      </div>

      <div style={h}>교환·환불 안내</div>
      <div style={tight}>
        신선식품 특성상 단순 변심에 의한 교환·반품은 제한될 수 있어요. 상품 하자·오배송·파손이 있으면 수령 후 24시간 이내에 사진과 함께 연락주시면 재발송 또는 환불해드립니다. 자세한 내용은{" "}
        <Link href="/guide" style={{ color: "var(--ink)", fontWeight: 700 }}>이용안내</Link>를 확인해주세요.
      </div>
    </section>
  );
}
