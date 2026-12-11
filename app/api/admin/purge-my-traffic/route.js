import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { VISITOR_COOKIE } from "@/lib/constants";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth";

// 지금 이 브라우저(관리자 로그인 상태)의 방문자 ID로 쌓인 과거 방문 기록을 통계에서 지운다.
// 이 브라우저의 방문자 쿠키(dandan_sid)와 같은 session_id를 가진 events 행만 삭제한다.
export async function POST() {
  const jar = cookies();
  if (!isValidAdminSession(jar.get(ADMIN_SESSION_COOKIE)?.value)) {
    return Response.json({ ok: false, error: "권한이 없어요." }, { status: 401 });
  }
  const sid = jar.get(VISITOR_COOKIE)?.value;
  if (!sid) return Response.json({ ok: false, error: "이 브라우저의 방문자 ID를 찾지 못했어요." }, { status: 400 });

  const rows = await sql`DELETE FROM events WHERE session_id = ${sid} RETURNING id`;
  return Response.json({ ok: true, deleted: rows.length });
}
