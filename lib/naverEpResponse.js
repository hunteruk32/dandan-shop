import { getProducts, SUPPLIERS } from "./sheet";
import { buildNaverEpRows, rowsToTsv } from "./naverEp";

// 시트 CSV는 60초 캐시(값이 오래되면 다음 요청이 옛 값을 먼저 돌려주고 뒤에서 갱신)라,
// 요청이 뜸한 밤에 네이버가 오면 하루 묵은 가격이 나갈 수 있다.
// products 태그를 비우면 홈·상세까지 같이 갱신되므로, 이 피드만 시트를 다시 읽는다.
// 만든 파일은 CDN에 10분 보관한다. 네이버 전체 EP 수신(01시)에는 최대 10분 전 값이 나간다.
export async function naverEpResponse(request) {
  let products;
  try {
    products = await getProducts({ fresh: true });
  } catch (err) {
    console.error("naver ep fresh sheet read failed:", err instanceof Error ? err.message : err);
    products = await getProducts();
  }
  const { rows, skipped } = buildNaverEpRows(products, undefined, SUPPLIERS);

  // 점검용: ?report=1 은 행 수와 제외 상품 id·사유만 JSON으로 보여준다(가격·매입 정보 없음).
  const url = new URL(request.url);
  if (url.searchParams.get("report") === "1") {
    return Response.json(
      { count: rows.length, skipped },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return new Response(rowsToTsv(rows), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // 브라우저는 보관하지 않고, Vercel CDN만 10분 보관한다.
      "Cache-Control": "public, max-age=0, s-maxage=600",
    },
  });
}
