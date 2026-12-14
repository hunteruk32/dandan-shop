import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth";
import { fetchWithServiceAccount, isExportUrl, sheetReaderEmail } from "@/lib/privateSheet";

export const dynamic = "force-dynamic";

// /admin 로그인 후 열면 주문·회원 시트를 서비스 계정으로 읽을 수 있는지와 링크 공개 여부를 알려준다.
// 시트 내용이나 주소는 돌려주지 않는다.
async function check(url) {
  if (!url) return { configured: false };
  const result = { configured: true, exportUrl: isExportUrl(url) };
  try {
    const text = await fetchWithServiceAccount(url);
    result.serviceAccount = text.length > 0 ? "ok" : "empty";
  } catch (err) {
    result.serviceAccount = err.message;
  }
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    result.publicLinkOpen = res.ok && (res.headers.get("content-type") || "").includes("text/csv");
  } catch {
    result.publicLinkOpen = null;
  }
  return result;
}

export async function GET() {
  if (!isValidAdminSession(cookies().get(ADMIN_SESSION_COOKIE)?.value)) {
    return Response.json({ ok: false, error: "먼저 /admin/login에서 관리자 로그인을 해주세요." }, { status: 401 });
  }
  const [orders, members] = await Promise.all([
    check(process.env.RESERVATIONS_CSV_URL),
    check(process.env.MEMBERS_CSV_URL),
  ]);
  return Response.json({ ok: true, readerEmail: sheetReaderEmail(), orders, members });
}
