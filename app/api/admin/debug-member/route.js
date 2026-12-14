import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth";
import { getMembers, normalizePhone } from "@/lib/auth";

// /admin 로그인 후 /api/admin/debug-member?phone=01012345678 로 열면, 그 전화번호로
// getMembers()가 실제로 무엇을 돌려주는지(적립금 포함) 그대로 보여준다.
// 마이페이지/결제 화면이 보는 것과 똑같은 함수를 그대로 호출하므로, "시트에는 있는데 사이트에는
// 안 보인다" 같은 문제를 코드 추측 없이 바로 확인할 수 있다.
export async function GET(req) {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  if (!isValidAdminSession(token)) {
    return Response.json({ ok: false, error: "먼저 /admin/login에서 관리자 로그인을 해주세요." }, { status: 401 });
  }

  const phone = normalizePhone(new URL(req.url).searchParams.get("phone"));
  if (!phone) {
    return Response.json({ ok: false, error: "phone 쿼리 파라미터가 필요해요." }, { status: 400 });
  }

  const members = await getMembers();
  const member = members.find((m) => m.phone === phone);

  return Response.json({
    ok: true,
    searchedPhone: phone,
    totalMembers: members.length,
    found: !!member,
    member: member || null,
  });
}
