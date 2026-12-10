import { naverEpResponse } from "@/lib/naverEpResponse";

// /api/naver-ep 와 같은 피드. 네이버 EP 가이드가 "txt 파일"을 예시로 들어서 만든 별칭 주소.
export const dynamic = "force-dynamic";

export async function GET(request) {
  return naverEpResponse(request);
}
