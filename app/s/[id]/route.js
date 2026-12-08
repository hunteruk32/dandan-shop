import { NextResponse } from "next/server";
import { isValidProductId } from "@/lib/productId";

// 짧은 공유 링크: /s/p007 → /product/p007?utm_source=kakao
// 오픈톡방 등에 올릴 때 주소가 짧고, 유입 출처(utm_source)가 자동으로 붙는다.
// 출처를 바꾸려면 /s/p007?u=threads 처럼 쓴다 (영문/숫자/밑줄만 허용 — middleware.js의 규칙과 동일).
const DEFAULT_SOURCE = "kakao";
const SOURCE_RE = /^[a-z0-9_]{1,40}$/i;

export function GET(req, { params }) {
  const id = String(params.id || "").toLowerCase();
  const u = req.nextUrl.searchParams.get("u");
  const source = u && SOURCE_RE.test(u) ? u : DEFAULT_SOURCE;

  const target = isValidProductId(id)
    ? new URL(`/product/${id}`, req.url)
    : new URL("/", req.url); // 잘못된 코드는 홈으로 보낸다
  target.searchParams.set("utm_source", source);
  return NextResponse.redirect(target, 302);
}
