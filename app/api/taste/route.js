import { cookies } from "next/headers";
import { verifySessionToken, normalizePhone, SESSION_COOKIE } from "@/lib/auth";
import { validTasteAnswers, TASTE_QUESTIONS } from "@/lib/tasteQuiz";
import { saveTasteAnswers } from "@/lib/tasteDb";

export async function POST(request) {
  const session = verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  const isPreview = process.env.VERCEL_ENV === "preview"; // 미리보기 배포에서만 비로그인 테스트 허용
  const phone = session?.phone ? normalizePhone(session.phone) : isPreview ? "preview-test" : "";
  if (!phone) return Response.json({ ok: false, error: "로그인이 필요해요." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  if (!validTasteAnswers(body?.answers)) {
    return Response.json({ ok: false, error: "답변이 올바르지 않아요." }, { status: 400 });
  }
  const answers = Object.fromEntries(TASTE_QUESTIONS.map((q) => [q.id, body.answers[q.id]]));
  try {
    await saveTasteAnswers(phone, answers);
  } catch {
    return Response.json({ ok: false, error: "저장에 실패했어요." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
