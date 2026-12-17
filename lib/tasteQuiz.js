// 가입 후 취향 게임(푸드 타입 찾기). 질문·선택지는 화면과 서버 검증이 같이 쓴다.
export const TASTE_QUESTIONS = [
  {
    id: "rawGrill", stage: "맛 취향 ①", title: "오늘 저녁, 딱 하나만 고른다면?",
    options: [
      { value: "raw", emoji: "🐟", label: "싱싱한 회", sub: "차갑게 한 점씩" },
      { value: "grill", emoji: "🔥", label: "지글지글 구이", sub: "불향 가득" },
    ],
  },
  {
    id: "spicy", stage: "맛 취향 ②", title: "입맛 대결! 어느 쪽이 더 끌려요?",
    options: [
      { value: "spicy", emoji: "🌶️", label: "얼얼 매콤", sub: "땀 한 방울 각오" },
      { value: "mild", emoji: "🍃", label: "깔끔 담백", sub: "재료 맛 그대로" },
    ],
  },
  {
    id: "soupFry", stage: "맛 취향 ③", title: "비 오는 날 생각나는 건?",
    options: [
      { value: "soup", emoji: "🍲", label: "뜨끈한 국물", sub: "후루룩 속이 풀려요" },
      { value: "fry", emoji: "🍳", label: "불맛 볶음", sub: "밥 한 공기 순삭" },
    ],
  },
  {
    id: "kimchi", stage: "맛 취향 ④", title: "김치 취향은 어느 쪽?",
    options: [
      { value: "fresh", emoji: "🥬", label: "갓 담근 겉절이", sub: "아삭하고 싱싱하게" },
      { value: "aged", emoji: "🫙", label: "푹 익은 묵은지", sub: "깊고 시큼한 감칠맛" },
    ],
  },
  {
    id: "seaFruit", stage: "맛 취향 ⑤", title: "냉장고에 가장 먼저 채우고 싶은 건?",
    options: [
      { value: "sea", emoji: "🦑", label: "바다 먹거리", sub: "수산물·해산물" },
      { value: "fruit", emoji: "🍊", label: "제철 과일", sub: "달콤 상큼하게" },
    ],
  },
  {
    id: "ready", stage: "장보기 스타일 ①", title: "요리할 때 나는 어느 쪽?",
    options: [
      { value: "easy", emoji: "⏱️", label: "손질 끝! 바로 조리", sub: "빨리 끓이고 빨리 먹기" },
      { value: "cook", emoji: "🔪", label: "내 손으로 요리", sub: "다듬는 재미도 있죠" },
    ],
  },
  {
    id: "size", stage: "장보기 스타일 ②", title: "장 볼 때 나는?",
    options: [
      { value: "bulk", emoji: "📦", label: "한 번에 넉넉히", sub: "냉동실 가득 쟁이기" },
      { value: "small", emoji: "🛍️", label: "먹을 만큼 소포장", sub: "신선할 때 딱 맞게" },
    ],
  },
  {
    id: "price", stage: "장보기 스타일 ③", title: "마지막 대결! 내 선택은?",
    options: [
      { value: "value", emoji: "💰", label: "가성비가 최고", sub: "합리적인 가격이 먼저" },
      { value: "premium", emoji: "👑", label: "조금 비싸도 특등급", sub: "맛과 품질이 먼저" },
    ],
  },
  {
    id: "people", stage: "보너스 라운드 ①", title: "보통 몇 명이 드세요?",
    options: [
      { value: "1", emoji: "🙋", label: "1인", sub: "나 혼자 산다" },
      { value: "2", emoji: "👫", label: "2인", sub: "둘이 오붓하게" },
      { value: "3-4", emoji: "👨‍👩‍👧", label: "3~4인", sub: "온 가족 식탁" },
      { value: "5+", emoji: "🏠", label: "5인 이상", sub: "북적북적 대식구" },
    ],
  },
  {
    id: "occasion", stage: "보너스 라운드 ②", title: "주로 언제 드세요?",
    options: [
      { value: "solo", emoji: "🌙", label: "혼밥·야식", sub: "나를 위한 한 끼" },
      { value: "family", emoji: "🍚", label: "가족 저녁", sub: "다 같이 맛있게" },
      { value: "drink", emoji: "🍻", label: "술안주", sub: "한잔 곁들여서" },
      { value: "gift", emoji: "🎁", label: "선물", sub: "마음을 전할 때" },
    ],
  },
];

export const TASTE_EXP_PER_STAGE = Math.round(100 / TASTE_QUESTIONS.length);

// 고르고 나면 랜덤으로 뜨는 응원 한마디
export const TASTE_CHEERS = ["오, 취향 저격!", "좋은 선택이에요 👍", "역시 아는 사람!", "입맛이 확실하시네요", "이거 완전 내 스타일 😋", "센스 있는데요?"];
export const TASTE_MILESTONES = { 5: "🎉 절반 클리어! 이제 장보기 스타일 라운드예요", 8: "⚡ 보너스 라운드까지 딱 2판!" };

const TYPES = {
  "raw-mild": { emoji: "🌊", name: "청정 바다 미식가", desc: "재료 본연의 맛을 아는 사람. 신선함이 곧 기준이에요." },
  "raw-spicy": { emoji: "🌶️", name: "초장 듬뿍 회덕후", desc: "회는 새콤매콤 곁들여야 제맛! 불타는 입맛이에요." },
  "grill-mild": { emoji: "🔥", name: "불멍 구이 장인", desc: "굽는 순간의 향을 즐기는 사람. 담백한 불맛이 취향이에요." },
  "grill-spicy": { emoji: "🥵", name: "불맛 매운맛 러버", desc: "맵고 지글지글한 한 상, 밥도둑을 알아보는 입맛이에요." },
};

const SHOPPER_TAG = {
  easy: "간편 조리파",
  cook: "손맛 요리파",
};

const OCCASION_TAG = {
  solo: "혼밥·야식 파티원",
  family: "가족 식탁 지킴이",
  drink: "안주 맛집 감별사",
  gift: "마음 전하는 선물왕",
};

export function tasteResult(answers = {}) {
  const key = `${answers.rawGrill === "grill" ? "grill" : "raw"}-${answers.spicy === "spicy" ? "spicy" : "mild"}`;
  return {
    ...TYPES[key],
    tag: OCCASION_TAG[answers.occasion] || "단단상회 단골 후보",
    tag2: [SHOPPER_TAG[answers.ready], answers.price === "premium" ? "특등급 선호" : answers.price === "value" ? "가성비 헌터" : ""].filter(Boolean).join(" · "),
  };
}

// 서버·클라이언트 공통 검증: 모든 질문에 보기 안의 값이 있어야 한다.
export function validTasteAnswers(answers) {
  if (!answers || typeof answers !== "object") return false;
  return TASTE_QUESTIONS.every((q) => q.options.some((o) => o.value === answers[q.id]));
}

export function sanitizeNext(next) {
  const n = String(next || "/");
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
}
