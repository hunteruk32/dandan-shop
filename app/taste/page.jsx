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
  if (!session?.phone) redirect(`/login?next=${encodeURIComponent("/taste")}`);
  return (
    <div>
      <SiteHeader />
      <TasteGame next={next} />
    </div>
  );
}
