import Link from "next/link";
import { B2B_CHILI, B2B_ORIGIN, B2B_PHONE, B2B_PRICE_DATE, B2B_SECTIONS } from "@/lib/b2bPrices";
import styles from "./b2b.module.css";

// 식당 사장님이 인쇄물 QR로 들어오는 페이지. 일반 손님용 메뉴에는 연결하지 않고 검색에도 노출하지 않는다.
export const metadata = {
  title: "식당·업장 공급 단가표 | 단단상회",
  description: "식당용 김치·반찬·고춧가루 공급 단가표",
  robots: { index: false, follow: false },
  openGraph: {
    title: "식당·업장 공급 단가표 | 단단상회",
    description: "식당용 김치·반찬·고춧가루 공급 단가표",
    siteName: "단단상회",
  },
};

const won = (n) => `${n.toLocaleString("ko-KR")}원`;

export default function B2bPricePage() {
  return (
    <main className={styles.page}>
      <Link href="/" className={styles.logo}>
        <img src="/logo-awning.png" alt="단단상회" />
      </Link>
      <h1>식당·업장 공급 단가표</h1>
      <p className={styles.lead}>택배비 포함 가격입니다. 계약 없이 한 박스부터 주문하실 수 있습니다.</p>
      <p className={styles.date}>원산지: 전 품목 {B2B_ORIGIN} · {B2B_PRICE_DATE} 기준</p>

      {B2B_SECTIONS.map((s) => (
        <section key={s.title}>
          <div className={styles.head}>
            <h2>{s.title}</h2>
            <span>{s.note}</span>
          </div>
          <table>
            <tbody>
              {s.items.map((i) => (
                <tr key={i.name}>
                  <th scope="row">
                    {i.name}
                    <em>{B2B_ORIGIN}</em>
                    {i.sub && <small>{i.sub}</small>}
                  </th>
                  <td>{won(i.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      <section>
        <div className={styles.head}>
          <h2>{B2B_CHILI.title}</h2>
          <span>{B2B_CHILI.note}</span>
        </div>
        <table className={styles.chili}>
          <thead>
            <tr>
              <th scope="col">구분</th>
              {B2B_CHILI.sizes.map((s) => (
                <th scope="col" key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {B2B_CHILI.rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">
                  {r.name}
                  <em>{B2B_ORIGIN}</em>
                </th>
                {r.prices.map((p, i) => (
                  <td key={B2B_CHILI.sizes[i]}>{won(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={styles.info}>
        <h2>배송과 증빙</h2>
        <p>평일 오후 2시 전 주문 시 다음 날 도착합니다. 금요일 오후 2시 이후와 주말 주문은 월요일에 출고합니다.</p>
        <p>제주·도서산간은 배송되지 않습니다.</p>
        <p>김치는 계산서, 반찬은 세금계산서를 발행합니다.</p>
      </section>

      <div className={styles.bar}>
        <a href={`sms:${B2B_PHONE}`}>문자 문의</a>
        <a href={`tel:${B2B_PHONE}`} className={styles.call}>전화 {B2B_PHONE}</a>
      </div>
    </main>
  );
}
