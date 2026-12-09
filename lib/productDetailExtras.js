// 상품별 상세페이지 보강 정보.
// - blocks: 시트의 detail_image(한 장짜리 이미지) 대신 여러 장을 순서대로 쌓아 보여준다.
//   움직이는 장면은 gif 대신 가벼운 mp4(자동재생·반복·무음)로 넣는다 (gif 약 5MB → mp4 약 0.2MB).
// - notice: 옵션 위에 크게 보여주는 핵심 안내(구성/중량 오해 방지).
// - steps: [[제목, 설명]] 조리·사용 순서(선택). info: 상품정보고시 행(선택).
const P = "/product-images/p145";
const P24 = "/product-images/p024";
const P127 = "/product-images/p127";

export const DETAIL_EXTRAS = {
  // 간편탕류 골라잡기 — 여러 품목을 고르고 품목마다 수량을 정한다 (택1 아님)
  p127: {
    multiSelect: true,
    // 대표 썸네일(시트 image 열보다 우선) — 6종을 한 상에 차린 사진
    image: `${P127}/thumb.jpg`,
    info: [
      ["제품명", "국탕류 6종 (우거지갈비탕·추어탕·육개장·닭개장·닭다리삼계탕·소내장탕)"],
      ["식품유형", "추어탕: 즉석조리식품(멸균제품) / 그 외 5종: 식육추출가공품(멸균제품)"],
      ["내용량", "추어탕·우거지갈비탕·소내장탕 500g / 닭개장 550g / 육개장·닭다리삼계탕 600g"],
      ["열량(1팩)", "추어탕 215kcal · 닭개장 230kcal · 육개장 215kcal · 닭다리삼계탕 325kcal · 우거지갈비탕 385kcal · 소내장탕 295kcal"],
      ["보관방법", "실온 보관"],
      ["소비기한", "제조일로부터 12개월"],
      ["원재료 및 알레르기", "품목별 원재료 및 알레르기 유발물질(대두·밀·우유·쇠고기 등)은 제품 포장 라벨을 확인해 주세요."],
      ["생산자/소재지", "(주)진한식품 / 경기도 파주시 법원읍 오능골길 40"],
    ],
    blocks: [
      {
        type: "intro",
        eyebrow: "퇴근 후, 오늘도 수고했어요",
        title: "배는 고픈데\n밥 해먹긴 귀찮고\n배달 기다리긴 지치는 날",
        lines: [
          "그런 날엔 그냥 뜯어서 붓고, 보글보글 데워 드세요.",
          "금세 지금 막 끓여낸 듯 뜨끈한 탕 한 그릇이 완성돼요.",
        ],
        steps: ["뜯고", "붓고", "보글보글 데우면 끝"],
      },
      { type: "video", src: `${P127}/06.mp4`, poster: `${P127}/06-poster.jpg` },
      { type: "image", src: `${P127}/02a.jpg`, width: "75%" },
      { type: "video", src: `${P127}/02.mp4`, poster: `${P127}/02-poster.jpg` },
      { type: "image", src: `${P127}/03.jpg` },
      { type: "video", src: `${P127}/04.mp4`, poster: `${P127}/04-poster.jpg` },
      { type: "image", src: `${P127}/05.jpg` },
      { type: "image", src: `${P127}/07.jpg` },
      { type: "video", src: `${P127}/08.mp4`, poster: `${P127}/08-poster.jpg` },
      { type: "image", src: `${P127}/09.jpg` },
      { type: "image", src: `${P127}/10.jpg` },
      { type: "image", src: `${P127}/11.jpg` },
    ],
  },

  // 통영 생굴 — 시트의 상세 이미지(통짜) 앞뒤로 현장 GIF(mp4)를 끼워 넣는다
  p114: {
    blocks: [
      { type: "video", src: "/product-images/p114/01.mp4", poster: "/product-images/p114/01-poster.jpg" },
      { type: "detail" },
      { type: "video", src: "/product-images/p114/02.mp4", poster: "/product-images/p114/02-poster.jpg" },
      { type: "video", src: "/product-images/p114/03.mp4", poster: "/product-images/p114/03-poster.jpg", width: "60%" },
    ],
  },

  // 솥뚜껑 닭볶음탕 — 야채 없이 닭+양념으로만 1kg
  p145: {
    notice: {
      badge: "꼭 확인하세요",
      title: "야채 없이, 닭과 양념으로만 1kg",
      lines: [
        "1kg은 닭고기와 양념만의 중량이에요. 감자·대파·고추 같은 야채는 들어 있지 않아요.",
      ],
    },
    // 상품정보고시 — 상세 이미지 맨 아래에 작은 표로 보여준다 (공급처 원본 09번 내용).
    info: [
      ["제품명", "가마솥 솥뚜껑 닭볶음탕"],
      ["식품유형", "양념육"],
      ["원산지", "국내산"],
      ["보관방법", "냉동보관"],
      ["소비기한", "제조일로부터 냉장 7일 / 냉동 24개월"],
      ["내용량", "1kg"],
      [
        "원재료 및 함량",
        "닭고기(국내산) 84%, 소스[초록들닭도리탕양념(설탕, 물엿, 고추장, 물엿(저당), 혼합간장)] 11%, 정제수 5% [알레르기 유발물질: 닭, 대두, 밀, 쇠고기, 우유 함유]",
      ],
      ["생산자/소재지", "(주)초록들 / 부산 기장군 정관읍 산단5로 76-68"],
    ],
    blocks: [
      { type: "image", src: `${P}/01.jpg` },
      { type: "video", src: `${P}/02.mp4`, poster: `${P}/02-poster.jpg` },
      { type: "image", src: `${P}/03.jpg` },
      { type: "video", src: `${P}/04.mp4`, poster: `${P}/04-poster.jpg` },
      { type: "image", src: `${P}/05.jpg` },
      { type: "video", src: `${P}/06.mp4`, poster: `${P}/06-poster.jpg` },
      { type: "image", src: `${P}/07.jpg` },
      { type: "video", src: `${P}/08.mp4`, poster: `${P}/08-poster.jpg` },
    ],
  },
  // 시래기 소곱창전골 — 손질된 곱창·시래기, 해동 후 끓이기만 (라벨 원문 기준)
  p024: {
    notice: {
      badge: "꼭 확인하세요",
      title: "곱창·시래기 손질 완료, 끓이기만 하세요",
      lines: [
        "1kg은 국물까지 포함한 총 내용량이에요. 채소는 들어 있지 않아요.",
      ],
    },
    blocks: [
      { type: "image", src: `${P24}/d0.jpg` },
      { type: "image", src: `${P24}/01.jpg` },
      { type: "image", src: `${P24}/h2.jpg` },
      { type: "image", src: `${P24}/05.jpg` },
      { type: "image", src: `${P24}/d2.jpg` },
      { type: "image", src: `${P24}/10.jpg` },
      { type: "image", src: `${P24}/09.jpg` },
      { type: "image", src: `${P24}/d4.jpg` },
      { type: "image", src: `${P24}/08.jpg` },
      { type: "image", src: `${P24}/06.jpg` },
      { type: "image", src: `${P24}/d6.jpg` },
      { type: "image", src: `${P24}/03.jpg` },
      { type: "image", src: `${P24}/d8.jpg` },
      { type: "image", src: `${P24}/h3.jpg` },
      { type: "image", src: `${P24}/11.jpg` },
      { type: "image", src: `${P24}/h4.jpg` },
      { type: "image", src: `${P24}/14.jpg` },
      { type: "image", src: `${P24}/16.jpg` },
    ],
    steps: [
      ["해동", "포장 상태 그대로 냉수에 담그거나 흐르는 물에 해동하세요. (냉장 해동 권장)"],
      ["끓이기", "해동한 내용물을 냄비에 붓고, 기호에 따라 채소를 더해 충분히 끓여 드세요. 국물이 부족하면 물을 조금 추가하세요."],
      ["주의", "곱창 식감을 위해 전자레인지 조리는 권장하지 않아요. 해동 후 재냉동은 피해 주세요."],
    ],
    info: [
      ["제품명", "시래기 곱창전골"],
      ["식품유형", "식육추출가공품(비살균제품)"],
      ["내용량", "1kg (1,200kcal)"],
      ["원산지", "소곱창·양: 외국산(호주산, 미국산, 캐나다산) / 시래기: 국내산"],
      ["보관방법", "-18℃ 이하 냉동보관"],
      ["소비기한", "제품 상단 별도표시일까지"],
      [
        "원재료 및 함량",
        "정제수, 기타농산가공품(시래기/국내산) 12%, 소곱창(외국산) 9%, 소위(깐양/외국산) 5%, 고춧가루, 혼합간장, 고추장, 다진마늘, 복합조미식품, 된장, 물엿, 설탕, 조미액젓, L-글루탐산나트륨(향미증진제), 소스, 후추가루 [알레르기 유발물질: 밀, 대두, 쇠고기, 우유 함유]",
      ],
      ["영양정보", "100g당 120kcal, 나트륨 380mg(19%), 탄수화물 3g(1%), 당류 1g 미만, 지방 10g(19%), 트랜스지방 0.2g, 포화지방 5g(35%), 콜레스테롤 50mg(16%), 단백질 3g(6%)"],
      ["품목보고번호", "20210125019149"],
      ["생산자/소재지", "(주)우원 기장점 / 부산광역시 기장군 장안읍 오리산단로 160"],
    ],
  },
};

export function getDetailExtras(productId) {
  return DETAIL_EXTRAS[String(productId || "")] || null;
}
