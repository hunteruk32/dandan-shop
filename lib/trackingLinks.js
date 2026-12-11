// 택배사별 배송조회 주소. 택배사 이름이 목록에 없으면 네이버 검색으로 대신한다.
// (각 택배사 사이트 주소는 바뀔 수 있어, 안 열리면 여기만 고치면 된다)
const COURIERS = [
  { match: /cj|대한통운/i, url: (n) => `https://trace.cjlogistics.com/next/tracking.html?wblNo=${n}` },
  { match: /롯데|lotte/i, url: (n) => `https://www.lotteglogis.com/home/reservation/tracking/linkView?InvNo=${n}` },
  { match: /한진|hanjin/i, url: (n) => `https://www.hanjin.com/kor/CMS/DeliveryMgr/WaybillResult.do?mCode=MN038&schLang=KR&wblnumText2=${n}` },
  { match: /우체국|epost/i, url: (n) => `https://service.epost.go.kr/trace.RetrieveDomRigiTraceList.comm?sid1=${n}` },
  { match: /로젠|logen/i, url: (n) => `https://www.ilogen.com/web/personal/trace/${n}` },
];

export function trackingUrl(courier, trackingNumber) {
  const n = String(trackingNumber || "").replace(/[^0-9A-Za-z]/g, "");
  if (!n) return "";
  const hit = COURIERS.find((c) => c.match.test(String(courier || "")));
  if (hit) return hit.url(n);
  return `https://search.naver.com/search.naver?query=${encodeURIComponent(`${courier || "택배"} ${n}`)}`;
}
