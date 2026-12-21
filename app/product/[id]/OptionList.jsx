"use client";

import { useState } from "react";
import { getDiscount } from "@/lib/pricing";
import { usePurchase } from "./PurchaseProvider";
import QtyStepper from "./QtyStepper";
import { groupKindCapacity, indexForKind, locate } from "@/lib/optionGroups";

// 옵션 이름 앞의 "대A", "소B" 같은 크기+등급 표기를 읽는다.
const GRADE_RE = /^(대|소)([A-Z])(?![A-Za-z])/;

// "중소과1kg(4-6과내외)"처럼 "~과" 사이즈 표기 + 무게로만 된 상품: 사이즈를 먼저 고르고
// 그 사이즈 안에서 무게를 고르는 2단 선택으로 보여준다.
const SIZE_WEIGHT_RE = /^([가-힣]+?과)(\d+(?:\.\d+)?\s*kg.*)$/;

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

// 여러 품목을 섞어 고르는 상품: 줄마다 ▼ 수량 ▲ 가 항상 보이고, 0보다 크면 선택된 것으로 표시한다.
function MultiRow({ o, index, count, setCount }) {
  const on = count > 0;
  const d = getDiscount(o.listPrice, o.price);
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
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 13, display: "block", fontWeight: on ? 700 : 400 }}>{o.name}</span>
        <span style={{ fontSize: 12 }}>
          {d ? <span style={{ color: "var(--muted)", textDecoration: "line-through", marginRight: 4 }}>{d.listPrice.toLocaleString()}원</span> : null}
          {d ? <b style={{ marginRight: 4 }}>{d.rate}%</b> : null}
          <b>{o.price.toLocaleString()}원</b>
        </span>
      </span>
      <QtyStepper value={count} onChange={(n) => setCount(index, n)} label={o.name + " 수량"} />
    </div>
  );
}

// 사이즈(중소과/중대과 등)를 먼저 고르면, 그 사이즈 안의 무게 옵션만 보여주는 2단 선택.
function SizeWeightPicker({ options }) {
  const { optionIndex, setOptionIndex } = usePurchase();

  const sizes = [];
  for (const o of options) {
    const size = o.name.match(SIZE_WEIGHT_RE)[1];
    let s = sizes.find((x) => x.size === size);
    if (!s) sizes.push((s = { size, items: [] }));
    s.items.push(o);
  }

  const currentSize = options[Number(optionIndex)]?.name.match(SIZE_WEIGHT_RE)?.[1];
  const [sizeSel, setSizeSel] = useState(currentSize || sizes[0].size);
  const activeGroup = sizes.find((s) => s.size === sizeSel) || sizes[0];

  return (
    <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>사이즈 선택</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {sizes.map((s) => (
            <button
              key={s.size}
              type="button"
              role="radio"
              aria-checked={s.size === sizeSel}
              onClick={() => {
                setSizeSel(s.size);
                if (s.size !== activeGroup.size) setOptionIndex(options.indexOf(s.items[0]));
              }}
              className="card"
              style={{
                padding: "9px 18px",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
                border: s.size === sizeSel ? "2px solid var(--ink)" : "1px solid var(--line)",
                background: s.size === sizeSel ? "var(--bg-soft)" : "#fff",
              }}
            >
              {s.size}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>무게 선택</div>
        <div role="radiogroup" aria-label="무게 선택" style={rowsStyle}>
          {activeGroup.items.map((o) => (
            <OptionRow key={o.name} o={o} index={options.indexOf(o)} />
          ))}
        </div>
      </div>
    </div>
  );
}

// "종류 + 용량" 옵션(젓갈 등): 종류를 먼저 고르면 그 종류의 용량만 아래에 보여주는 2단 선택.
function KindCapacityPicker({ groups }) {
  const { optionIndex, setOptionIndex } = usePurchase();
  const { kind, cap } = locate(groups, optionIndex);
  const active = groups.find((g) => g.kind === kind) || groups[0];
  const kindTitle = `${groups.meta?.kindTitle || "종류"} 선택`;
  const capTitle = `${groups.meta?.capTitle || "용량"} 선택`;
  const capOnly = !!groups.meta?.capOnly;
  return (
    <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{kindTitle}</div>
        <div role="radiogroup" aria-label={kindTitle} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {groups.map((g) => {
            const on = g.kind === active.kind;
            const min = Math.min(...g.items.map((it) => it.option.price));
            return (
              <button
                key={g.kind}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setOptionIndex(indexForKind(groups, g.kind, cap))}
                className="card"
                style={{
                  padding: "7px 12px",
                  cursor: "pointer",
                  font: "inherit",
                  color: "inherit",
                  textAlign: "left",
                  border: on ? "2px solid var(--ink)" : "1px solid var(--line)",
                  background: on ? "var(--bg-soft)" : "#fff",
                }}
              >
                <span style={{ display: "block", fontSize: 13, fontWeight: 700 }}>{g.kind}</span>
                <span style={{ display: "block", fontSize: 11, color: "var(--muted)" }}>{min.toLocaleString()}원~</span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{capTitle}</div>
        <div role="radiogroup" aria-label={capTitle} style={rowsStyle}>
          {active.items.map((it) => (
            <OptionRow key={it.index} o={{ ...it.option, name: capOnly ? it.cap : `${active.kind} ${it.cap}` }} index={it.index} />
          ))}
        </div>
      </div>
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

  const { multi } = usePurchase();
  const graded = options.some((o) => GRADE_RE.test(o.name));
  const sizeWeight = !multi && !graded && options.every((o) => SIZE_WEIGHT_RE.test(o.name));

  if (sizeWeight) return <SizeWeightPicker options={options} />;

  const kindGroups = !multi && !graded ? groupKindCapacity(options) : null;
  if (kindGroups) return <KindCapacityPicker groups={kindGroups} />;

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
