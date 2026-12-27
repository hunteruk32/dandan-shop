import SiteHeader from "../SiteHeader";
import PageTitleRow from "../PageTitleRow";
import HolidayShippingNoticeLine from "../HolidayShippingNoticeLine";
import { isHolidayShippingNoticeActive } from "@/lib/holidayShippingNotice";

export const metadata = {
  title: "이용안내 | 단단상회",
  description: "단단상회 회원가입, 주문, 결제, 배송, 교환·반품 안내",
};

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 26 }}>
      <h2 style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>{title}</h2>
      <div style={{ fontSize: 13, lineHeight: 1.8, color: "var(--muted)", display: "flex", flexDirection: "column", gap: 6 }}>
        {children}
      </div>
    </section>
  );
}

export default function GuidePage() {
  return (
    <div>
      <SiteHeader />

      <div className="wrap">
        <PageTitleRow title="이용안내" />
        <Section title="1. 회원가입">
          <p>전화번호와 비밀번호만으로 간편하게 가입할 수 있어요. 회원가입은 주문(체크아웃) 시 한 번만 하면 되고, 이후에는 로그인만 하면 계속 이용할 수 있습니다.</p>
        </Section>

        <Section title="2. 주문 방법">
          <p>① 상품 목록에서 원하는 상품을 선택 → ② 옵션·수량 선택 후 "장바구니에 담기" 또는 "바로 주문하기" → ③ 로그인(최초 1회 회원가입) → ④ 발송인(주문자)·수취인 정보 입력 → ⑤ 결제 방법에서 신용·체크카드 또는 계좌이체 중 하나를 선택해 결제를 완료해 주세요.</p>
          <p>장바구니에는 여러 상품을 함께 담아 한 번에 주문할 수 있고, 선물용으로 발송인과 수취인을 다르게 지정할 수도 있어요.</p>
        </Section>

        <Section title="3. 결제 안내">
          <p>신용·체크카드와 <b style={{ color: "var(--ink)" }}>계좌이체</b>로 결제할 수 있어요. 카드 결제는 주문 화면에서 카드결제를 고르시면 바로 승인돼요. 계좌이체는 주문 접수 후 안내되는 계좌로, 반드시 <b style={{ color: "var(--ink)" }}>발송인(주문자) 성함과 동일한 이름</b>으로 입금해주셔야 확인이 빠릅니다.</p>
          <p>계좌이체는 입금 확인 전까지 "내 주문 확인"에서 수취인 정보와 요청사항(비고)을 직접 수정할 수 있어요.</p>
        </Section>

        <Section title="4. 배송 안내">
          <p>오전 8시 30분까지 주문하시면 당일 발송해요. 신선도 유지를 위해 냉장·냉동 포장으로 발송돼요. 일부 상품은 마감 시각이 다를 수 있으며, 그 경우 해당 상품 페이지에 안내돼요.</p>
          <HolidayShippingNoticeLine active={isHolidayShippingNoticeActive()} style={{ margin: 0, fontSize: 13 }} />
          <p>제주·도서산간 지역은 배송이 불가해요. 발송이 시작되면 "내 주문 확인"에서 택배사와 송장번호를 바로 확인할 수 있어요.</p>
        </Section>

        <Section title="배송 진행 안내·후기 혜택">
          <p>주문 후에는 "내 주문 확인"에서 주문완료 → 배송준비 → 배송중 → 배송완료 단계를 확인할 수 있고, 배송 중에는 "배송 조회" 버튼으로 택배 위치를 바로 볼 수 있어요.</p>
          <p>받으신 상품의 <b style={{ color: "var(--ink)" }}>첫 사진 후기</b>를 남기시면 <b style={{ color: "var(--ink)" }}>1,000원 적립금</b>을 드려요(구매하신 분, 1인 1회). 적립금은 1만원 이상 주문부터 바로 사용할 수 있어요.</p>
        </Section>

        <Section title="5. 교환·반품 안내">
          <p>신선 농수산물 특성상 <b style={{ color: "var(--ink)" }}>단순 변심에 의한 교환·반품은 제한</b>될 수 있어요(전자상거래법상 신선식품 등 재화 특성에 따른 청약철회 제한).</p>
          <p>다만 상품 하자, 오배송, 파손·불량 등 저희 측 과실이 있는 경우에는 <b style={{ color: "var(--ink)" }}>수령 후 24시간 이내</b> 사진과 함께 카카오톡 또는 전화로 알려주시면 확인 후 재발송 또는 환불로 처리해드립니다.</p>
        </Section>

        <Section title="6. 환불 안내">
          <p>안내드린 발송 예정일보다 <b style={{ color: "var(--ink)" }}>3일 이상 지연</b>되는 경우 주문을 취소하고 전액 환불받을 수 있어요. "내 주문 확인"의 취소 요청 또는 고객센터로 알려주세요.</p>
          <p>신용·체크카드로 결제하신 주문은 결제 승인 취소로 환불돼요. 카드사에 따라 취소 금액이 반영되기까지 영업일 기준 며칠이 더 걸릴 수 있어요.</p>
          <p>계좌이체로 결제하신 주문은 환불이 확정되면 영업일 기준 3일 이내에 입금하셨던 계좌로 환불해드립니다. 입금 전 취소는 "내 주문 확인"에서 확인 후 고객센터로 연락해주세요.</p>
        </Section>

        <Section title="문의">
          <p>그 밖에 궁금한 점은 <a href="https://open.kakao.com/o/pHvM5Eui" target="_blank" rel="noopener noreferrer" style={{ color: "var(--ink)", fontWeight: 700 }}>카카오톡</a> 또는 전화(070-8058-8287, 평일 10:00-17:00)로 편하게 문의해주세요.</p>
        </Section>
      </div>
    </div>
  );
}
