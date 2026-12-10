import { naverEpResponse } from "@/lib/naverEpResponse";

// 네이버 쇼핑파트너센터 > 상품DB URL에 등록하는 전체 EP(EP 3.0, TSV).
// 시트가 바뀌면 다음 요청(최대 10분 이내)부터 반영된다. 자세한 규칙은 lib/naverEp.js 참고.
export const dynamic = "force-dynamic";

export async function GET(request) {
  return naverEpResponse(request);
}
