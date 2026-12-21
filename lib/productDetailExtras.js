// 상품별 상세페이지 보강 정보.
// - blocks: 시트의 detail_image(한 장짜리 이미지) 대신 여러 장을 순서대로 쌓아 보여준다.
//   움직이는 장면은 gif 대신 가벼운 mp4(자동재생·반복·무음)로 넣는다 (gif 약 5MB → mp4 약 0.2MB).
// - notice: 옵션 위에 크게 보여주는 핵심 안내(구성/중량 오해 방지).
// - steps: [[제목, 설명]] 조리·사용 순서(선택). info: 상품정보고시 행(선택).
const P = "/product-images/p145";
const P24 = "/product-images/p024";
const P127 = "/product-images/p127";

const GOSI127_COMMON = [
  ["보관방법", "실온 보관"],
  ["소비기한", "제조일로부터 12개월"],
  ["원산지", "원재료 및 함량 참고"],
  ["생산자/소재지", "(주)진한식품 / 경기도 파주시 법원읍 오능골길 40"],
];
const gosi127 = (title, type, vol, kcal, nut, ing, allergy) => ({
  title,
  rows: [
    ["제품명", title],
    ["식품유형", type],
    ["내용량", `${vol} (${kcal}kcal)`],
    ...GOSI127_COMMON,
    ["원재료명", ing],
    ["알레르기 유발물질", allergy],
    ["영양정보", `총 내용량당 ${nut}`],
  ],
});
const T_RETORT = "식육추출가공품(멸균제품)";
const GOSI127 = [
  gosi127("바른 우거지갈비탕", T_RETORT, "500g", 385,
    "나트륨 2,130mg(107%) · 탄수화물 13g(4%) · 당류 2g(2%) · 지방 27g(50%) · 트랜스지방 0g · 포화지방 9g(60%) · 콜레스테롤 30mg(10%) · 단백질 23g(42%)",
    "정제수, 소갈비(외국산:미국,호주,뉴질랜드 등)19%, 우거지(국내산)10%, 정제우지(호주산), 사골농축액-23[호주산/사골추출물88%(사골/고형분52%)], 천일염 1.36%, 된장, 고춧가루, 청양고추, 다진마늘, 복합조미식품, 소스1, 소스2, L-글루탐산나트륨(향미증진제), 다진생강, 흑후추분말, 향미증진제",
    "우유, 대두, 밀, 쇠고기 함유"),
  gosi127("바른 추어탕", "즉석조리식품(멸균제품)", "500g", 215,
    "나트륨 1,810mg(91%) · 탄수화물 18g(6%) · 당류 5g(5%) · 지방 11g(20%) · 트랜스지방 0g · 포화지방 2.4g(16%) · 콜레스테롤 45mg(15%) · 단백질 12g(22%)",
    "정제수, 무청(국내산)13.4%, 미꾸라지(국내산)10%, 양파(중국산), 사골농축액-23, 대두유, 찹쌀가루, 향신료조미식품, 복합조미식품, 된장, 다진마늘, 향미유, 고춧가루, 소스1, 소스2, 들깨가루, 소스3, 소스4, 정제소금, 양파분말, 참기름, 다진생강, 설탕, 향미증진제, 흑후추분말",
    "우유, 대두, 밀, 닭고기, 쇠고기 함유"),
  gosi127("진한 육개장", T_RETORT, "600g", 215,
    "나트륨 2,320mg(116%) · 탄수화물 28g(9%) · 당류 1g(1%) · 지방 5g(9%) · 트랜스지방 0g · 포화지방 1.7g(11%) · 콜레스테롤 35mg(12%) · 단백질 14g(25%)",
    "정제수, 토란대(미얀마), 소고기(외국산:호주,뉴질랜드,미국 등)5%, 숙주(페루산), 다진마늘, 복합조미식품, 대두유, 향신료조미식품, 향미유, 고춧가루, 소스, 정제소금, 사골농축액-23[사골추출물88%(사골:호주산/고형분52%)], 천일염 0.4%, 전지분유, 참기름, 다진생강, 향미증진제, 흑후추분말",
    "우유, 대두, 밀, 쇠고기 함유"),
  gosi127("진한 닭개장", T_RETORT, "550g", 230,
    "나트륨 2,270mg(114%) · 탄수화물 16g(5%) · 당류 1g(1%) · 지방 11g(20%) · 트랜스지방 0g · 포화지방 3g(20%) · 콜레스테롤 60mg(20%) · 단백질 17g(31%)",
    "정제수, 닭고기(브라질산)10%, 대파(중국산), 토란대(미얀마산), 고사리, 고춧가루, 소스1, 복합조미식품1, 대두유, 다진마늘, 소스2, 향미유, 사골농축액-23[사골추출물88%(사골/고형분52%)]0.47%, 치킨본액기스[닭뼈추출액85.47(닭뼈/고형분22%)]0.36%, 복합조미식품2, 양파분말, 정제소금, L-글루탐산나트륨(향미증진제), 향미증진제, 다진생강, 흑후추분말",
    "우유, 대두, 밀, 닭고기, 쇠고기, 조개류(굴) 함유"),
  gosi127("닭다리삼계탕", T_RETORT, "600g", 325,
    "나트륨 2,010mg(101%) · 탄수화물 18g(6%) · 당류 2g(2%) · 지방 12g(22%) · 트랜스지방 0.1g · 포화지방 3.5g(23%) · 콜레스테롤 170mg(57%) · 단백질 36g(65%)",
    "정제수, 닭고기(태국산), 가공(볶은)통현미(현미:국내산), 찹쌀(국내산), 치킨본액기스[닭뼈추출액85.47%(닭뼈27.78%/고형분22%)]1.036%, 수삼, 복합조미식품, 다진마늘, 혼합제제[히드록시프로필인산이전분, 말토덱스트린], 사골농축액-23[사골추출물88%(사골/고형분52%)]0.23%, 다진생강, L-글루탐산나트륨(향미증진제), 향미증진제, 정제소금, 가시오가피농축액[가시오가피추출액95%(가시오가피100%/고형분2%)]0.001%, 차가버섯농축액[차가버섯추출액80%(차가버섯9.09%/고형분5%)]0.001%",
    "우유, 대두, 닭고기, 쇠고기 함유"),
  gosi127("바른 소내장탕", T_RETORT, "500g", 295,
    "나트륨 2,260mg(113%) · 탄수화물 8g(2%) · 당류 4g(4%) · 지방 24g(44%) · 트랜스지방 0.6g · 포화지방 8g(53%) · 콜레스테롤 125mg(42%) · 단백질 12g(22%)",
    "정제수, 우거지(국내산), 소위(호주산), 소곱창(외국산:아르헨티나,호주,뉴질랜드 등), 대파(중국산), 사골농축액-23[사골추출물88%(사골/고형분52%)]1.46%, 천일염, 향미유, 복합조미식품, 고춧가루1, 된장, 다진마늘, 청양고추, 대두유, 고춧가루2, 고춧가루3, 들깨가루, 파프리카추출색소, 설탕, 참기름, 정제소금, 다진생강, 향미증진제, 흑후추분말",
    "대두, 밀, 소고기 함유"),
];

export const DETAIL_EXTRAS = {
  // 간편탕류 골라잡기 — 여러 품목을 고르고 품목마다 수량을 정한다 (택1 아님)
  p127: {
    featured: true, // 상세페이지 정비 완료 — 카테고리 첫 페이지 상단 노출
    multiSelect: true,
    infoGroups: GOSI127,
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
      { type: "heading", eyebrow: "PICK", title: "추어탕", sub: "국내산 미꾸라지와 무청을 넣어 구수하고 진한 맛" },
      { type: "video", src: `${P127}/02.mp4`, poster: `${P127}/02-poster.jpg` },
      { type: "image", src: `${P127}/eo1.jpg` },
      { type: "image", src: `${P127}/eo2.jpg` },
      { type: "image", src: `${P127}/eo3.jpg` },
      { type: "image", src: `${P127}/eo4.jpg` },
      { type: "heading", eyebrow: "PICK", title: "닭개장", sub: "얼큰하게 찢어 넣은 닭고기와 토란대" },
      { type: "video", src: `${P127}/04.mp4`, poster: `${P127}/04-poster.jpg` },
      { type: "image", src: `${P127}/dg1.jpg` },
      { type: "image", src: `${P127}/dg2.jpg` },
      { type: "image", src: `${P127}/dg3.jpg` },
      { type: "image", src: `${P127}/dg4.jpg` },
      { type: "heading", eyebrow: "PICK", title: "육개장", sub: "결대로 찢은 소고기와 숙주가 푸짐한 한 그릇" },
      { type: "video", src: `${P127}/g-yk.mp4`, poster: `${P127}/g-yk-poster.jpg` },
      { type: "image", src: `${P127}/yk1.jpg` },
      { type: "image", src: `${P127}/yk2.jpg` },
      { type: "image", src: `${P127}/yk3.jpg` },
      { type: "image", src: `${P127}/yk4.jpg` },
      { type: "heading", eyebrow: "PICK", title: "닭다리삼계탕", sub: "뜯어 먹는 닭다리에 현미·찹쌀을 넣어 든든하게" },
      { type: "video", src: `${P127}/g-sg.mp4`, poster: `${P127}/g-sg-poster.jpg` },
      { type: "image", src: `${P127}/sg1.jpg` },
      { type: "image", src: `${P127}/sg2.jpg` },
      { type: "image", src: `${P127}/sg3.jpg` },
      { type: "image", src: `${P127}/sg4.jpg` },
      { type: "heading", eyebrow: "PICK", title: "우거지갈비탕", sub: "큼직한 소갈비와 우거지를 푹 끓인 깊은 국물" },
      { type: "video", src: `${P127}/08.mp4`, poster: `${P127}/08-poster.jpg` },
      { type: "image", src: `${P127}/gb1.jpg` },
      { type: "image", src: `${P127}/gb2.jpg` },
      { type: "image", src: `${P127}/gb3.jpg` },
      { type: "image", src: `${P127}/gb4.jpg` },
      { type: "heading", eyebrow: "PICK", title: "소내장탕", sub: "곱창·소위가 가득, 얼큰하고 진한 국물" },
      { type: "video", src: `${P127}/g-sn.mp4`, poster: `${P127}/g-sn-poster.jpg` },
      { type: "image", src: `${P127}/sn1.jpg` },
      { type: "image", src: `${P127}/sn2.jpg` },
      { type: "image", src: `${P127}/sn3.jpg` },
      { type: "image", src: `${P127}/sn4.jpg` },
      { type: "image", src: `${P127}/10.jpg` },
      { type: "image", src: `${P127}/11.jpg` },
    ],
  },

  // 통영 생굴 — 시트의 상세 이미지(통짜) 앞뒤로 현장 GIF(mp4)를 끼워 넣는다
  p114: {
    featured: true, // 상세페이지 정비 완료 — 카테고리 첫 페이지 상단 노출
    blocks: [
      { type: "video", src: "/product-images/p114/01.mp4", poster: "/product-images/p114/01-poster.jpg" },
      { type: "detail" },
      { type: "video", src: "/product-images/p114/02.mp4", poster: "/product-images/p114/02-poster.jpg" },
      { type: "video", src: "/product-images/p114/03.mp4", poster: "/product-images/p114/03-poster.jpg", width: "60%" },
    ],
  },

  // GAP 설향딸기 — 드라이브 원본(썸네일/상세) 적용. 12번 이미지는 공급사 표기가 있는 고시 부분을 잘라냈다.
  p121: {
    image: "/product-images/p121/thumb.jpg",
    info: [
      ["제품명", "딸기(설향)"],
      ["식품유형", "농산물"],
      ["상품규격", "옵션별 상이 (상품명, 옵션명 참조)"],
      ["원재료 및 함량", "딸기 100% (국내산)"],
      ["제조일자", "상시 제조"],
      ["소비기한", "보관 방법에 따라 상이"],
      ["보관방법", "냉장 보관"],
    ],
    blocks: [
      { type: "image", src: "/product-images/p121/01.jpg" },
      { type: "image", src: "/product-images/p121/07.jpg" },
      { type: "image", src: "/product-images/p121/05.jpg" },
      { type: "video", src: "/product-images/p121/04.mp4", poster: "/product-images/p121/04-poster.jpg" },
      { type: "video", src: "/product-images/p121/06.mp4", poster: "/product-images/p121/06-poster.jpg" },
      { type: "image", src: "/product-images/p121/08.jpg" },
      { type: "image", src: "/product-images/p121/03.jpg" },
      { type: "video", src: "/product-images/p121/02.mp4", poster: "/product-images/p121/02-poster.jpg" },
      { type: "video", src: "/product-images/p121/09.mp4", poster: "/product-images/p121/09-poster.jpg" },
      { type: "image", src: "/product-images/p121/10.jpg" },
      { type: "video", src: "/product-images/p121/11.mp4", poster: "/product-images/p121/11-poster.jpg" },
      { type: "image", src: "/product-images/p121/12.jpg" },
    ],
  },

  // 노지 조생감귤 — 시트의 통짜 상세 이미지 대신 새 상세 3장 사용
  p149: {
    blocks: [
      { type: "image", src: "/product-images/p149/detail_20261222a.jpg" },
    ],
  },

  // 벌교 새꼬막 1kg(85미 내외) — 사이즈 4종 안내를 85미 내외 한 가지로 고친 상세
  p115: {
    blocks: [
      { type: "image", src: "/product-images/p115/detail_20261220b.jpg" },
    ],
  },

  // 제주 은갈치 2마리 8팩 — 최종본(v7) 3장을 위에서 아래로 이어 붙인 1장
  p169: {
    // 대표 썸네일(시트 image 열보다 우선) — 주인님 제공 구이 사진
    image: "/product-images/p169/thumb_20261222c.jpg",
    blocks: [
      { type: "image", src: "/product-images/p169/detail_20261222a.jpg" },
    ],
  },

  // 제주 월동무 — 주인님 최종 시안(v4) 3장을 위에서 아래로 이어 붙인 1장 (배송 줄만 "제주·도서산간 배송 불가"로 수정)
  p172: {
    // 대표 썸네일(시트 image 열보다 우선) — 주인님 제공 바구니 월동무 사진
    image: "/product-images/p172/thumb_20261222c.jpg",
    blocks: [
      { type: "image", src: "/product-images/p172/detail_20261222b.jpg" },
    ],
  },

  // 자포니카 민물장어 1kg — 보내주신 상세 4장을 위에서 아래로 이어 붙임
  p083: {
    blocks: [
      { type: "image", src: "/product-images/p083/detail_20261218d.jpg" },
    ],
  },

  // 강경젓갈 16종 — 최종 상세 3장을 이어붙인 1장
  p037: {
    blocks: [
      { type: "image", src: "/product-images/p037/detail_20261218a.jpg" },
    ],
  },

  // 방어 필렛 — 같은 내용이 반복되던 4장짜리 상세를 핵심만 남긴 1장으로 정리
  p104: {
    blocks: [
      { type: "image", src: "/product-images/p104/detail_20261215f.jpg" },
    ],
  },

  // 솥뚜껑 닭볶음탕 — 야채 없이 닭+양념으로만 1kg
  p145: {
    featured: true, // 상세페이지 정비 완료 — 카테고리 첫 페이지 상단 노출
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
    featured: true, // 상세페이지 정비 완료 — 카테고리 첫 페이지 상단 노출
    notice: {
      badge: "꼭 확인하세요",
      title: "채소까지 다 들어 있어서 바로 끓여 드세요",
      lines: [
        "1kg은 국물까지 포함한 총량이라 2~3인분은 거뜬해요.",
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
      ["끓이기", "해동한 내용물을 냄비에 붓고 충분히 끓여 드세요. 채소가 다 들어 있어서 따로 준비하지 않아도 돼요. 국물이 부족하면 물을 조금 추가하세요."],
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
