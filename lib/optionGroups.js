// "꼴뚜기젓 250g", "새우젓(오젓) 500g"처럼 "종류 + 용량" 으로만 된 옵션 목록을
// [종류 → 용량] 2단 선택으로 묶는다. 해당 형식이 아니면 null (기존 한 줄 목록 유지).
const KIND_CAP_RE = /^(.+?)\s+(\d+(?:\.\d+)?\s*(?:kg|g))$/i;
const MIN_KINDS = 4; // 종류가 이만큼 이상일 때만 2단으로 나눈다 (옵션 몇 개짜리는 그대로)

// "가정용 3kg … 특품 10kg" 처럼 종류가 등급 이름뿐이고 등급마다 무게가 똑같이 2개 이상이면
// 종류가 3개여도 [등급 → 무게] 2단으로 묶는다.
const GRADE_RE = /^(가정용|실속|일반|상품|특품|특|상|최상품|프리미엄|선물용|못난이|명품)$/;

// "한 마리 300g 일반", "한 마리 300g 선물용" 처럼 "크기 + 짧은 구분(일반/선물용)" 으로 된 목록은
// [크기 → 구분] 2단으로 묶는다. 크기마다 구분이 똑같이 2개 이상일 때만 적용 (아니면 null).
const SIZE_VARIANT_RE = /^(.*?\d+(?:\.\d+)?\s*(?:kg|g))\s+([^\d\s][^\d]{0,7})$/i;

// "일반 · 한 마리 300g × 2" 처럼 구분이 앞에 오고 " · " 뒤에 크기가 오는 형식도 같은 방식으로 묶는다.
const VARIANT_FIRST_RE = /^([^\d\s·][^\d·]{0,7}?)\s*·\s*(.*\d\s*(?:kg|g)\b.*)$/i;

function splitSizeVariant(name) {
  const t = String(name || "").trim();
  let m = t.match(SIZE_VARIANT_RE);
  if (m) return { size: m[1], variant: m[2] };
  m = t.match(VARIANT_FIRST_RE);
  if (m) return { size: m[2], variant: m[1] };
  return null;
}

export function groupSizeVariant(options) {
  if (!options || options.length < 4) return null;
  const sizes = [];
  for (let i = 0; i < options.length; i++) {
    const sv = splitSizeVariant(options[i].name);
    if (!sv) return null;
    const { size, variant } = sv;
    let k = sizes.find((x) => x.kind === size.replace(/\s+/g, " "));
    if (!k) sizes.push((k = { kind: size.replace(/\s+/g, " "), items: [] }));
    if (k.items.some((it) => it.cap === variant.trim())) return null;
    k.items.push({ cap: variant.trim(), index: i, option: options[i] });
  }
  if (sizes.length < 2) return null;
  const sig = sizes[0].items.map((it) => it.cap).join("|");
  if (sizes[0].items.length < 2 || sizes.some((g) => g.items.map((it) => it.cap).join("|") !== sig)) return null;
  // 화면 문구용: 첫 칸 제목, 둘째 칸 제목, 둘째 칸 행에는 구분(일반/선물용)만 보여 준다.
  sizes.meta = { kindTitle: "크기", capTitle: "구분", capOnly: true };
  return sizes;
}

export function groupKindCapacity(options) {
  const sv = groupSizeVariant(options);
  if (sv) return sv;
  if (!options || options.length < MIN_KINDS * 2 - 2) return null;
  const kinds = [];
  for (let i = 0; i < options.length; i++) {
    const m = String(options[i].name || "").trim().match(KIND_CAP_RE);
    if (!m) return null;
    const [, kind, cap] = m;
    let k = kinds.find((x) => x.kind === kind);
    if (!k) kinds.push((k = { kind, items: [] }));
    k.items.push({ cap: cap.replace(/\s+/g, ""), index: i, option: options[i] });
  }
  if (kinds.length === options.length) return null;
  const byGrade = kinds.length >= 3 && kinds.every((k) => GRADE_RE.test(k.kind));
  if (byGrade) {
    const sig = kinds[0].items.map((it) => it.cap).join("|");
    if (kinds[0].items.length < 2 || kinds.some((k) => k.items.map((it) => it.cap).join("|") !== sig)) return null;
    kinds.meta = { kindTitle: "등급", capTitle: "무게", capOnly: true };
    return kinds;
  }
  if (kinds.length < MIN_KINDS) return null;
  return kinds;
}

// 종류를 바꿀 때: 지금 고른 용량이 새 종류에도 있으면 그걸, 없으면 첫 용량의 옵션 번호.
export function indexForKind(groups, kind, currentCap) {
  const k = groups.find((g) => g.kind === kind) || groups[0];
  return (k.items.find((it) => it.cap === currentCap) || k.items[0]).index;
}

export function locate(groups, optionIndex) {
  for (const g of groups) {
    const it = g.items.find((x) => x.index === Number(optionIndex));
    if (it) return { kind: g.kind, cap: it.cap };
  }
  return { kind: groups[0].kind, cap: groups[0].items[0].cap };
}
