// 식당·업장 공급 단가표(/b2b). 인쇄물 QR이 이 페이지로 연결되므로 주소(/b2b)는 바꾸지 않는다.
// 가격이 바뀌면 이 파일의 금액과 B2B_PRICE_DATE만 고치면 된다. 금액은 모두 택배비 포함.
export const B2B_PRICE_DATE = "2026년 12월 28일";
// 모든 품목 이름 옆에 표시하는 원산지. 다른 원산지 품목이 생기면 품목별 값으로 바꿀 것.
export const B2B_ORIGIN = "중국산";
export const B2B_PHONE = "010-6341-0452";

export const B2B_SECTIONS = [
  {
    title: "김치",
    note: "10kg 1박스 · 면세",
    items: [
      { name: "배추김치", sub: "맑은배추김치(정성)", price: 16000 },
      { name: "백김치", price: 16000 },
      { name: "농일김치", price: 17300 },
      { name: "속찬김치", price: 35300 },
    ],
  },
  {
    title: "채소·나물",
    note: "당근 면세 · 고사리 부가세 포함",
    items: [
      { name: "세척 햇당근 3L", sub: "10kg", price: 12200 },
      { name: "세척 햇당근 2L", sub: "10kg", price: 12200 },
      { name: "고사리", sub: "1kg×10팩", price: 25850 },
    ],
  },
  {
    title: "반찬·장아찌",
    note: "1kg×10팩 1박스 · 부가세 포함",
    items: [
      { name: "오복지", price: 32780 },
      { name: "마늘쫑지", price: 32780 },
      { name: "간장마늘쫑지", price: 38280 },
      { name: "간장고추지", price: 40810 },
      { name: "양념고추잎", price: 40920 },
      { name: "무말랭이무침", price: 43450 },
      { name: "양념마늘쫑지", price: 43450 },
      { name: "연근조림", price: 46750 },
      { name: "간장깻잎", price: 47350 },
      { name: "양념고추지", price: 48510 },
      { name: "양념깻잎", price: 48510 },
      { name: "양념고들빼기", price: 50710 },
      { name: "된장고추지", price: 52030 },
      { name: "궁채장아찌", price: 54230 },
      { name: "땅콩조림", price: 54780 },
      { name: "명이나물", price: 71550 },
    ],
  },
];

export const B2B_CHILI = {
  title: "해오름 고춧가루",
  note: "면세 · 김치용과 장용 가격 동일",
  sizes: ["1kg", "2.5kg", "3kg"],
  rows: [
    { name: "A형 일반", prices: [11400, 24800, 29200] },
    { name: "A형 청양", prices: [11800, 25600, 30200] },
    { name: "B형 일반", prices: [10900, 23400, 27600] },
    { name: "B형 청양", prices: [11200, 24200, 28600] },
  ],
};
