"use client";

import { getDiscount } from "@/lib/pricing";
import { usePurchase } from "./PurchaseProvider";

// 옵션 이름 앞의 "대A", "소B" 같은 크기+등급 표기를 읽는다.
const GRADE_RE = /^(대|소)([A-Z])(?![A-Za-z])/;

const SIZE_COLOR = { 대: "#1d4ed8", 소: "#db2777" };
const GRADE_COLOR = { A: "#2f6e4f", B: "#a0611f" };
const WEIGHT_COLOR = "#7c3aed";
const SIZE_DESC = { 대: "큰 사이즈", 소: "작은 사이즈" };

function gradeColor(g) {
  return GRADE_COLOR[g] || "#555";
}

// 크기(대/소)·등급(A/B)·무게(kg)를 색으로 구분해서 보여준다.
function OptionName({ name }) {
  const m = name.match(/^(?:(대|소)([A-Z])(?![A-Za-z]))?(\s*)(.*?)(\d+(?:\.\d+)?\s*kg)(.*)$/i);
  if (!m) return <span style={{ fontSize: 13 }}>{name}</span>;
  const [, size, grade, sp, before, weight, rest] = m;
  return (
    <span style={{ fontSize: 13 }}>
      {size ? <b style={{ color: SIZE_COLOR[size] }}>{size}</b> : null}
      {grade ? <b style={{ color: gradeColor(grade) }}>{grade}</b> : null}
      {sp}
      {before}
      <b style={{ color: WEIGHT_COLOR }}>{weight}</b>
      {rest}
    </span>
  );
}

// 옵션 한 줄 — 눌러서 선택한다. 선택한 옵션은 주문 패널·하단 고정 바와 공유된다.
function OptionRow({ o, index }) {
  const { optionIndex, setOptionIndex, multi, countOf, setCount } = usePurchase();
  if (multi) return <MultiRow o={o} index={index} count={countOf(index)} setCount={setCount} />;
  const selected = Number(optionIndex) === index;
  const d = getDiscount(o.listPrice, o.price);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => setOptionIndex(index)}
      className="card"
      style={{
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 14px",
        width: "100%",
        textAlign: "left",
        font: "inherit",
        color: "inherit",
        cursor: "pointer",
        border: selected ? "2px solid var(--ink)" : "1px solid var(--line)",
        background: selected ? "var(--bg-soft)" : "#fff",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
        <span
          aria-hidden="true"
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            flexShrink: 0,
            border: "2px solid var(--ink)",
            background: selected ? "var(--ink)" : "#fff",
            boxShadow: selected ? "inset 0 0 0 2px #fff" : "none",
          }}
        />
        <OptionName name={o.name} />
      </span>
      <span style={{ display: "flex", alignItems: "baseline", gap: 6, flexShrink: 0 }}>
        {d ? (
          <span style={{ fontSize: 11, color: "var(--muted)", textDecoration: "line-through" }}>
            {d.listPrice.toLocaleString()}원
          </span>
        ) : null}
        {d ? <span style={{ fontSize: 12, fontWeight: 800, color: "var(--ink)" }}>{d.rate}%</span> : null}
        <span style={{ fontWeight: 700, fontSize: 14 }}>{o.price.toLocaleString()}원</span>
      </span>
    </button>
  );
}

// 여러 품목을 고르는 상품: 줄을 누르면 1개 담기고, − / + 로 수량을 바꾼다(0이면 선택 해제).
function MultiRow({ o, index, count, setCount }) {
  const on = count > 0;
  const d = getDiscount(o.listPrice, o.price);
  const btn = { width: 30, height: 30, border: "1px solid var(--ink)", background: "#fff", borderRadius: 6, fontSize: 16, lineHeight: 1, cursor: "pointer", color: "var(--ink)" };
  return (
    <div
      className="card"
      style={{
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
        padding: "10px 14px",
        width: "100%",
        border: on ? "2px solid var(--ink)" : "1px solid var(--line)",
        background: on ? "var(--bg-soft)" : "#fff",
      }}
    >
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setCount(index, on ? 0 : 1)}
        style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8, textAlign: "left", background: "none", border: 0, padding: 0, font: "inherit", color: "inherit", cursor: "pointer" }}
      >
        <span
          aria-hidden="true"
          style={{ width: 16, height: 16, borderRadius: 3, flexShrink: 0, border: "2px solid var(--ink)", background: on ? "var(--ink)" : "#fff", color: "#fff", fontSize: 11, lineHeight: "12px", textAlign: "center" }}
        >
          {on ? "✓" : ""}
        </span>
        <span style={{ minWidth: 0 }}>
          <span style={{ fontSize: 13, display: "block" }}>{o.name}</span>
          <span style={{ fontSize: 12 }}>
            {d ? <span style={{ color: "var(--muted)", textDecoration: "line-through", marginRight: 4 }}>{d.listPrice.toLocaleString()}원</span> : null}
            {d ? <b style={{ marginRight: 4 }}>{d.rate}%</b> : null}
            <b>{o.price.toLocaleString()}원</b>
          </span>
        </span>
      </button>
      {on ? (
        <span style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <button type="button" aria-label={`${o.name} 수량 줄이기`} style={btn} onClick={() => setCount(index, count - 1)}>−</button>
          <b style={{ minWidth: 20, textAlign: "center", fontSize: 14 }}>{count}</b>
          <button type="button" aria-label={`${o.name} 수량 늘리기`} style={btn} onClick={() => setCount(index, count + 1)}>＋</button>
        </span>
      ) : null}
    </div>
  );
}

const rowsStyle = { display: "flex", flexDirection: "column", gap: 6 };

function Chip({ children, color }) {
  return (
    <span
      style={{
        fontSize: 12,
        fontWeight: 800,
        padding: "2px 9px",
        borderRadius: 4,
        background: `${color}18`,
        color,
      }}
    >
      {children}
    </span>
  );
}

export default function OptionList({ options }) {
  if (!options?.length) return null;

  const graded = options.some((o) => GRADE_RE.test(o.name));

  // 등급 표기가 없는 상품은 예전처럼 한 줄 목록.
  if (!graded) {
    return (
      <div role="radiogroup" aria-label="옵션 선택" style={{ marginTop: 16, ...rowsStyle }}>
        {options.map((o, i) => (
          <OptionRow key={i} o={o} index={i} />
        ))}
      </div>
    );
  }

  // 등급(A, B...) → 크기(대, 소) 순으로 묶는다. 등급 없는 옵션은 마지막 상자.
  const grades = [];
  const others = [];
  for (const o of options) {
    const m = o.name.match(GRADE_RE);
    if (!m) {
      others.push(o);
      continue;
    }
    const [, size, grade] = m;
    let g = grades.find((x) => x.grade === grade);
    if (!g) grades.push((g = { grade, sizes: [] }));
    let s = g.sizes.find((x) => x.size === size);
    if (!s) g.sizes.push((s = { size, items: [] }));
    s.items.push(o);
  }
  grades.sort((a, b) => a.grade.localeCompare(b.grade));
  for (const g of grades) g.sizes.sort((a, b) => (a.size === "대" ? -1 : 1) - (b.size === "대" ? -1 : 1));

  const firstWords = [...new Set(others.map((o) => o.name.split(/\s+/)[0]))];
  const othersTitle = firstWords.length === 1 ? firstWords[0] : "그 외";

  const boxStyle = (color) => ({
    border: `1.5px solid ${color}55`,
    borderRadius: 4,
    padding: 12,
    background: "var(--bg)",
  });

  return (
    <div role="radiogroup" aria-label="옵션 선택" style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      {grades.map((g) => (
        <div key={g.grade} style={boxStyle(gradeColor(g.grade))}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "2px 4px 10px" }}>
            <Chip color={gradeColor(g.grade)}>{g.grade}급</Chip>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              {g.sizes.map((s) => `${s.size}${g.grade}`).join(" · ")}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {g.sizes.map((s) => (
              <div
                key={s.size}
                style={{ border: "1px dashed var(--line)", borderRadius: 4, padding: 10, background: "var(--bg-soft)" }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, margin: "0 4px 8px" }}>
                  <span style={{ color: SIZE_COLOR[s.size] }}>{s.size}</span>
                  <span style={{ color: gradeColor(g.grade) }}>{g.grade}</span>
                  <span style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)", marginLeft: 6 }}>
                    {SIZE_DESC[s.size]}
                  </span>
                </div>
                <div style={rowsStyle}>
                  {s.items.map((o, i) => (
                    <OptionRow key={i} o={o} index={options.indexOf(o)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {others.length > 0 && (
        <div style={boxStyle("#888888")}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "2px 4px 10px" }}>
            <Chip color="#666666">{othersTitle}</Chip>
          </div>
          <div style={rowsStyle}>
            {others.map((o, i) => (
              <OptionRow key={i} o={o} index={options.indexOf(o)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
