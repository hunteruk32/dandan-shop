"use client";

import { useEffect, useRef, useState } from "react";
import ProductGridCard from "./ProductGridCard";

function ArrowIcon({ dir }) {
  const d = dir === "prev" ? "M15 5 8 12l7 7" : "M9 5l7 7-7 7";
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

// 방문자마다(이 브라우저별) 안정적인 랜덤 시드 — 한 번 만들어서 로컬스토리지에 저장해두고 계속 재사용한다.
function getVisitorSeed() {
  const KEY = "dandan_mdpick_seed";
  try {
    let seed = localStorage.getItem(KEY);
    if (!seed) {
      seed = String(Math.floor(Math.random() * 1e9));
      localStorage.setItem(KEY, seed);
    }
    return seed;
  } catch {
    return String(Math.floor(Math.random() * 1e9));
  }
}

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return h >>> 0;
}

// 시드가 같으면 항상 같은 순서가 나오는 의사난수 생성기(mulberry32).
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(arr, seed) {
  const rand = mulberry32(seed);
  const result = arr.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const HOUR_MS = 60 * 60 * 1000;

// md_pick 열에 순서 숫자(1,2,3...) 대신 "Y"처럼 옛날 방식으로만 체크해둔 상품들 — 순서를
// 못 정해뒀으니, 방문자별로+한 시간마다 바뀌는 랜덤 순서로 고르게 노출시킨다. 숫자로 순서를
// 정해둔 상품은 그 순서 그대로 맨 앞에 두고, 이 랜덤 상품들은 그 뒤에 이어 붙인다.
export default function MdPicks({ products }) {
  const numbered = products
    .filter((p) => p.mdPick && Number.isFinite(p.mdPickOrder))
    .sort((a, b) => a.mdPickOrder - b.mdPickOrder);
  const legacy = products.filter((p) => p.mdPick && !Number.isFinite(p.mdPickOrder));
  const [orderedLegacy, setOrderedLegacy] = useState(legacy);
  const rowRef = useRef(null);

  useEffect(() => {
    if (legacy.length === 0) return;
    const timeBucket = Math.floor(Date.now() / HOUR_MS);
    const seed = hashSeed(`${getVisitorSeed()}:${timeBucket}`);
    setOrderedLegacy(seededShuffle(legacy, seed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  const picks = [...numbered, ...orderedLegacy];

  if (picks.length === 0) return null;

  const scrollByOneCard = (dir) => {
    const el = rowRef.current;
    if (!el) return;
    const item = el.querySelector(".carousel-item");
    const gap = 10;
    const step = item ? item.getBoundingClientRect().width + gap : el.clientWidth / 4;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div style={{ marginTop: 28 }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">이번주 단단 PICK</h2>
          <p className="section-sub">자신있게 소개하는 추천 상품.</p>
        </div>
        {picks.length > 4 && (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="carousel-arrow" onClick={() => scrollByOneCard(-1)} aria-label="이전 상품">
              <ArrowIcon dir="prev" />
            </button>
            <button className="carousel-arrow" onClick={() => scrollByOneCard(1)} aria-label="다음 상품">
              <ArrowIcon dir="next" />
            </button>
          </div>
        )}
      </div>
      <div className="carousel-row" ref={rowRef}>
        {picks.map((p) => (
          <div key={p.id} className="carousel-item">
            <ProductGridCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
