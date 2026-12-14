import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth";
import { getMembers } from "@/lib/auth";
import { grantWelcomeBenefits } from "@/lib/welcomeBenefitsDb";

// /admin에 로그인한 상태로 브라우저에서 이 주소를 한 번 열면, 신규 가입 혜택(가입 포인트
// 3,000원 + 무료배송 쿠폰 2장)을 "이미 가입되어 있던" 모든 회원에게도 지급한다.
// grantWelcomeBenefits는 전화번호당 1회만 지급되도록 되어 있어서(welcome_points PK가 phone),
// 이미 혜택을 받은 회원(이 기능이 생긴 뒤 가입한 회원 등)은 중복 지급되지 않고 건너뛴다.
// 회원이 많아 한 번에 다 못 끝내도, 다시 열면 이미 받은 회원은 건너뛰고 나머지만 처리되므로 안전하다.
const CONCURRENCY = 15;

export async function GET() {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  if (!isValidAdminSession(token)) {
    return Response.json(
      { ok: false, error: "먼저 /admin/login에서 관리자 로그인을 해주세요." },
      { status: 401 }
    );
  }

  const members = await getMembers();
  let granted = 0;
  let alreadyHad = 0;
  let failed = 0;

  let i = 0;
  async function worker() {
    while (i < members.length) {
      const phone = members[i++].phone;
      try {
        const didGrant = await grantWelcomeBenefits(phone);
        if (didGrant) granted++;
        else alreadyHad++;
      } catch {
        failed++;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, members.length) }, worker));

  return Response.json({
    ok: true,
    totalMembers: members.length,
    newlyGranted: granted,
    alreadyHad,
    failed,
  });
}
