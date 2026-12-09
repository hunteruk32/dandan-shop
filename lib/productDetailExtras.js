// 상품별 상세페이지 보강 정보.
// - blocks: 시트의 detail_image(한 장짜리 이미지) 대신 여러 장을 순서대로 쌓아 보여준다.
//   움직이는 장면은 gif 대신 가벼운 mp4(자동재생·반복·무음)로 넣는다 (gif 약 5MB → mp4 약 0.2MB).
// - notice: 옵션 위에 크게 보여주는 핵심 안내(구성/중량 오해 방지).
const P = "/product-images/p145";

export const DETAIL_EXTRAS = {
  // 솥뚜껑 닭볶음탕 — 야채 없이 닭+양념으로만 1kg
  p145: {
    notice: {
      badge: "꼭 확인하세요",
      title: "야채 없이, 닭과 양념으로만 1kg",
      lines: [
        "1kg은 닭고기와 양념만의 중량이에요. 감자·대파·고추 같은 야채는 들어 있지 않아요.",
        "닭고기(국내산) 84% + 양념 11% + 정제수 5%",
        "사진 속 야채는 조리 예시예요. 취향에 맞게 야채를 따로 넣어 끓여 드세요.",
      ],
    },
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
};

export function getDetailExtras(productId) {
  return DETAIL_EXTRAS[String(productId || "")] || null;
}
