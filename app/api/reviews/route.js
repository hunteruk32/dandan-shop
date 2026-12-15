import { cookies } from "next/headers";
import { put } from "@vercel/blob";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";
import { getProductById } from "@/lib/sheet";
import { verifyPurchaseAndGetAuthorName, createReview } from "@/lib/reviews";
import { grantFirstPhotoReviewReward } from "@/lib/welcomeBenefitsDb";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // 4MB (Vercel 플랫폼 요청 본문 제한보다 여유있게 낮춰서, 플랫폼이 먼저 차단하는 대신 이 체크가 먼저 걸리게 함)
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(req) {
  const session = verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (!session?.phone) {
    return Response.json({ ok: false, error: "로그인이 필요해요." }, { status: 401 });
  }

  const formData = await req.formData();
  const productId = String(formData.get("productId") || "").trim();
  const rating = Number(formData.get("rating"));
  const content = String(formData.get("content") || "").trim();
  const photo = formData.get("photo");

  if (!productId) return Response.json({ ok: false, error: "잘못된 요청이에요." }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ ok: false, error: "별점을 선택해주세요." }, { status: 400 });
  }
  if (!content || content.length < 5) {
    return Response.json({ ok: false, error: "후기 내용을 5자 이상 적어주세요." }, { status: 400 });
  }
  if (content.length > 1000) {
    return Response.json({ ok: false, error: "후기 내용이 너무 길어요." }, { status: 400 });
  }

  const product = await getProductById(productId);
  if (!product) return Response.json({ ok: false, error: "상품을 찾을 수 없어요." }, { status: 404 });

  const authorName = await verifyPurchaseAndGetAuthorName(session.phone, productId, product.name);
  if (!authorName) {
    return Response.json({ ok: false, error: "이 상품을 구매하신 분만 후기를 남길 수 있어요." }, { status: 403 });
  }

  let photoUrl = null;
  if (photo && typeof photo === "object" && photo.size > 0) {
    if (!ALLOWED_PHOTO_TYPES.has(photo.type)) {
      return Response.json({ ok: false, error: "사진은 jpg/png/webp/gif 형식만 가능해요." }, { status: 400 });
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      return Response.json({ ok: false, error: "사진 용량은 4MB 이하로 올려주세요." }, { status: 400 });
    }
    const ext = photo.type.split("/")[1] || "jpg";
    const blob = await put(`reviews/${productId}-${Date.now()}.${ext}`, photo, { access: "public" });
    photoUrl = blob.url;
  }

  const id = await createReview({ productId, phone: session.phone, authorName, rating, content, photoUrl });

  // 사진 후기를 처음 남긴 회원에게 포인트 지급 — 실패해도 후기 등록은 성공으로 둔다.
  let rewarded = 0;
  if (photoUrl) {
    try {
      rewarded = await grantFirstPhotoReviewReward(session.phone, id);
    } catch {
      // 지급 실패는 무시
    }
  }

  return Response.json({ ok: true, id, authorName, rewarded });
}
