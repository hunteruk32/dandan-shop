"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TASTE_QUESTIONS, TASTE_EXP_PER_STAGE, TASTE_CHEERS, TASTE_MILESTONES, tasteResult } from "@/lib/tasteQuiz";

const TOTAL = TASTE_QUESTIONS.length;

export default function TasteGame({ next = "/" }) {
  const router = useRouter();
  const [step, setStep] = useState(-1); // -1 시작, 0~TOTAL-1 진행, TOTAL 분석 중, TOTAL+1 결과
  const [answers, setAnswers] = useState({});
  const [picked, setPicked] = useState(null);
  const [combo, setCombo] = useState(0);
  const [saved, setSaved] = useState(null);
  const [cheer, setCheer] = useState("");

  const exp = Math.min(Object.keys(answers).length * TASTE_EXP_PER_STAGE, 100);
  const milestone = TASTE_MILESTONES[step];
  const q = TASTE_QUESTIONS[step];

  const save = async (finalAnswers) => {
    try {
      const res = await fetch("/api/taste", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = await res.json();
      setSaved(!!data.ok);
    } catch {
      setSaved(false);
    }
  };

  const pick = (value) => {
    if (picked !== null) return;
    setPicked(value);
    setCombo((c) => c + 1);
    setCheer(TASTE_CHEERS[Math.floor(Math.random() * TASTE_CHEERS.length)]);
    const nextAnswers = { ...answers, [q.id]: value };
    setAnswers(nextAnswers);
    setTimeout(() => {
      setPicked(null);
      if (step + 1 >= TOTAL) {
        setStep(TOTAL);
        save(nextAnswers);
        setTimeout(() => setStep(TOTAL + 1), 1400);
      } else {
        setStep(step + 1);
      }
    }, 700);
  };

  if (step === -1) {
    return (
      <div className="wrap taste-wrap">
        <div className="taste-card taste-intro">
          <div className="taste-badge">🎮 단단 푸드 게임</div>
          <h1 className="taste-title">나의 푸드 타입 찾기</h1>
          <p className="taste-sub">딱 {TOTAL}판, 1분이면 끝!<br />고르다 보면 나만의 타입이 나와요.</p>
          <div className="taste-intro-icons" aria-hidden="true">🐟 🔥 🌶️ 🍊 🦑</div>
          <button className="btn taste-start" onClick={() => setStep(0)}>▶ GAME START</button>
          <button className="taste-skip" onClick={() => router.push(next)}>나중에 할게요</button>
        </div>
      </div>
    );
  }

  if (step === TOTAL) {
    return (
      <div className="wrap taste-wrap">
        <div className="taste-card taste-loading">
          <div className="taste-spinner" aria-hidden="true">🔮</div>
          <div className="taste-loading-text">취향 분석 중...</div>
          <div className="taste-exp"><div className="taste-exp-fill" style={{ width: "100%" }} /></div>
        </div>
      </div>
    );
  }

  if (step > TOTAL) {
    const r = tasteResult(answers);
    return (
      <div className="wrap taste-wrap">
        <div className="taste-card taste-result">
          <div className="taste-badge">🏆 STAGE CLEAR!</div>
          <div className="taste-result-emoji" aria-hidden="true">{r.emoji}</div>
          <div className="taste-result-label">당신의 푸드 타입은</div>
          <h1 className="taste-title">{r.name}</h1>
          <div className="taste-tag">{r.tag}</div>
          {r.tag2 ? <div className="taste-tag2">{r.tag2}</div> : null}
          <p className="taste-sub">{r.desc}</p>
          <div className="taste-exp-row"><span>EXP</span><b>100 / 100</b></div>
          <div className="taste-exp"><div className="taste-exp-fill" style={{ width: "100%" }} /></div>
          <div className="taste-chips">
            {TASTE_QUESTIONS.map((qq) => {
              const o = qq.options.find((x) => x.value === answers[qq.id]);
              return o ? <span key={qq.id} className="taste-chip">{o.emoji} {o.label}</span> : null;
            })}
          </div>
          {saved === false ? <p className="taste-note">결과 저장에 실패했어요. 나중에 마이페이지에서 다시 해 주세요.</p> : null}
          <Link href={next} className="btn taste-start" style={{ textAlign: "center" }}>내 취향 상품 보러가기</Link>
        </div>
      </div>
    );
  }

  const two = q.options.length === 2;
  return (
    <div className="wrap taste-wrap">
      <div className="taste-card">
        <div className="taste-hud">
          <span className="taste-stage">{q.stage}</span>
          <span className="taste-count">STAGE {step + 1}/{TOTAL}</span>
        </div>
        <div className="taste-exp-row"><span>EXP</span><b>{exp}</b></div>
        <div className="taste-exp"><div className="taste-exp-fill" style={{ width: `${exp}%` }} /></div>
        {combo >= 2 ? <div className="taste-combo" key={combo}>🔥 {combo} COMBO!</div> : <div className="taste-combo-space" />}
        {milestone ? <div className="taste-milestone">{milestone}</div> : null}
        <h2 className="taste-q">{q.title}</h2>
        <div className={two ? "taste-vs" : "taste-grid"}>
          {q.options.map((o, i) => {
            const cls = ["taste-option", picked === o.value ? "is-picked" : "", picked !== null && picked !== o.value ? "is-faded" : ""].join(" ");
            return (
              <div key={o.value} style={{ display: "contents" }}>
                <button className={cls} onClick={() => pick(o.value)} disabled={picked !== null}>
                  <span className="taste-emoji" aria-hidden="true">{o.emoji}</span>
                  <span className="taste-label">{o.label}</span>
                  <span className="taste-optsub">{o.sub}</span>
                  {picked === o.value ? <span className="taste-plus">+{TASTE_EXP_PER_STAGE} EXP ✨</span> : null}
                  {picked === o.value ? <span className="taste-cheer">{cheer}</span> : null}
                </button>
                {two && i === 0 ? <div className="taste-vs-badge" aria-hidden="true">VS</div> : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
