import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { sanitizeNext } from "@/lib/tasteQuiz";
import SiteHeader from "../SiteHeader";
import TasteGame from "./TasteGame";

export const metadata = { title: "나의 단단 푸드 타입 찾기 | 단단상회", robots: { index: false } };

export default function TastePage({ searchParams }) {
  const next = sanitizeNext(searchParams?.next);
  const session = verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  // 테스트용: Vercel 미리보기 배포에서만 로그인 없이 열린다(실서비스에서는 항상 로그인 필요).
  const isPreview = process.env.VERCEL_ENV === "preview";
  if (!session?.phone && !isPreview) redirect(`/login?next=${encodeURIComponent("/taste")}`);
  return (
    <div>
      <SiteHeader />
      <TasteGame next={next} />
    </div>
  );
}
