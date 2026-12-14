import { sql } from "./db.js";
import { TASTE_QUESTIONS } from "./tasteQuiz.js";

let ready;
function ensureTable() {
  if (!ready) {
    ready = sql`
      CREATE TABLE IF NOT EXISTS taste_answers (
        phone TEXT PRIMARY KEY,
        answers JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `.catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  return ready;
}

export async function saveTasteAnswers(phone, answers) {
  await ensureTable();
  await sql`
    INSERT INTO taste_answers (phone, answers) VALUES (${phone}, ${JSON.stringify(answers)}::jsonb)
    ON CONFLICT (phone) DO UPDATE SET answers = EXCLUDED.answers, updated_at = now()
  `;
}

// 질문별 선택지 집계(관리자 화면용). 개인 전화번호는 내보내지 않는다.
export async function getTasteStats() {
  await ensureTable();
  const rows = await sql`SELECT answers FROM taste_answers`;
  const total = rows.length;
  const questions = TASTE_QUESTIONS.map((q) => {
    const counts = Object.fromEntries(q.options.map((o) => [o.value, 0]));
    for (const r of rows) {
      const v = r.answers?.[q.id];
      if (v in counts) counts[v] += 1;
    }
    return { id: q.id, title: q.title, options: q.options.map((o) => ({ ...o, count: counts[o.value] })) };
  });
  return { total, questions };
}
