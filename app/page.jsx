import Link from "next/link";
import { Suspense } from "react";
import { getProducts, getProductSalesCounts, CATEGORIES, SUPPLIERS } from "@/lib/sheet";
import { CATEGORY_IMAGE_PRODUCT_IDS } from "@/lib/catalog";
import { getProductClickCounts, getTrendingCounts } from "@/lib/analytics";
import { pickBest } from "@/lib/best";
import { pickTrending, TRENDING_DAYS } from "@/lib/trending";
import { activePushIds, PUSH_MAX } from "@/lib/pushPicks";
import { pickNew } from "@/lib/newProducts";
import { toPublicProduct } from "@/lib/publicProduct";
import { getRecentPublicReviews } from "@/lib/reviews";
import ProductBrowser from "./ProductBrowser";
import SiteHeader from "./SiteHeader";
import OpenChatFab from "./OpenChatFab";
import CategoryQuickGrid from "./CategoryQuickGrid";
import BestProducts from "./BestProducts";
import MdPicks from "./MdPicks";
import TrendingProducts from "./TrendingProducts";
import NewProducts from "./NewProducts";
import TrustStrip from "./TrustStrip";
import SignupPopup from "./SignupPopup";
import StatsBanner from "./StatsBanner";
import RealtimeReviewTicker from "./RealtimeReviewTicker";

export const revalidate = 60;

export const metadata = {
  title: "단단상회 | 산지직송 수산물·과일·김치, 우리 집 식탁 직거래",
  description:
    "전국 산지에서 신선한 수산물·과일·김치·정육을 직접 받아보세요. 마감 시간 이전 주문 시 당일 발송. 가정용 실속 구성으로 믿고 쟁여두는 식재료 상회.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "단단상회 | 산지직송 수산물·과일·김치, 우리 집 식탁 직거래",
    description:
      "전국 산지에서 신선한 수산물·과일·김치·정육을 직접 받아보세요. 마감 시간 이전 주문 시 당일 발송. 가정용 실속 구성으로 믿고 쟁여두는 식재료 상회.",
    siteName: "단단상회",
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "단단상회",
  legalName: "더블에스글로벌",
  url: "https://www.dandan-shop.co.kr",
  email: "contact@dandan-shop.co.kr",
  telephone: "070-8058-8287",
  address: {
    "@type": "PostalAddress",
    streetAddress: "겸재로10길 44 면목 루브루 401호",
    addressLocality: "중랑구",
    addressRegion: "서울",
    postalCode: "02233",
    addressCountry: "KR",
  },
};

const BEST_PRODUCTS_WINDOW_DAYS = 7;

export default async function HomePage() {
  const [rawProducts, salesCounts, recentSalesCounts, recentReviews, clickCounts, trendingCounts, sales3, sales14, sales30] = await Promise.all([
    getProducts(),
    getProductSalesCounts(),
    getProductSalesCounts({ sinceDays: BEST_PRODUCTS_WINDOW_DAYS }),
    getRecentPublicReviews(24).catch(() => []),
    getProductClickCounts(),
    getTrendingCounts(TRENDING_DAYS),
    getProductSalesCounts({ sinceDays: 3 }),
    getProductSalesCounts({ sinceDays: 14 }),
    getProductSalesCounts({ sinceDays: 30 }),
  ]);
  // 목록 RSC payload도 손님용 객체만 담는다. 설명은 카드에서 안 쓰므로 비운다.
  // 시즌종료 상품은 구매가 안 되니 홈페이지 목록에서 아예 뺀다(상품 상세 직접 링크는
  // 그대로 접근 가능하게 둬서 기존 북마크·검색 결과는 안 깨지게 한다).
  const products = rawProducts
    .filter((p) => p.status !== "등록대기" && p.status !== "시즌종료")
    .map((p) => ({
      ...toPublicProduct(p, SUPPLIERS),
      description: "",
      // salesCount: 전체 누적(정렬·검색 가중치용). recentSalesCount: 최근 N일(이번 주 베스트 전용).
      salesCount: salesCounts[p.name] || 0,
      recentSalesCount: recentSalesCounts[p.name] || 0,
    }));
  const presentCategories = CATEGORIES.filter((c) => products.some((p) => p.category === c));
  // 클릭수(DB 조회수) + 주문수(구매 수량) 합산 내림차순. 단, 선물세트는 인기와 무관하게 항상 맨 뒤.
  const categoryScores = {};
  for (const p of products) {
    const score = (clickCounts[p.id] || 0) + (p.salesCount || 0);
    categoryScores[p.category] = (categoryScores[p.category] || 0) + score;
  }
  const sortedCategories = [...presentCategories].sort((a, b) => {
    if (a === "선물세트") return 1;
    if (b === "선물세트") return -1;
    return (categoryScores[b] || 0) - (categoryScores[a] || 0);
  });
  // 카테고리 썸네일 — CATEGORY_IMAGE_PRODUCT_IDS에 지정해둔 상품이 있으면 그 사진을 쓰고,
  // 없으면 해당 카테고리에서 인기(클릭+주문) 1위 상품의 사진으로 자동 대체한다.
  const productsById = Object.fromEntries(products.map((p) => [p.id, p]));
  const categoryImages = {};
  const categoryImageScores = {};
  for (const p of products) {
    if (!p.image) continue;
    const score = (clickCounts[p.id] || 0) + (p.salesCount || 0);
    if (!(p.category in categoryImageScores) || score > categoryImageScores[p.category]) {
      categoryImageScores[p.category] = score;
      categoryImages[p.category] = p.image;
    }
  }
  for (const [category, idOrPath] of Object.entries(CATEGORY_IMAGE_PRODUCT_IDS)) {
    if (idOrPath.startsWith("/")) {
      categoryImages[category] = idOrPath;
      continue;
    }
    const picked = productsById[idOrPath];
    if (picked?.image) categoryImages[category] = picked.image;
  }

  // 이번 주 베스트(lib/best.js) — 최근 판매로 매번 자동 계산. "지금 많이 찾아요"에서는 이 상품들을 뺀다.
  const best = pickBest(products, { d3: sales3, d7: recentSalesCounts, d14: sales14, d30: sales30, all: salesCounts, clicks: clickCounts });
  const bestIds = best.map((p) => p.id);
  const trendingExcludeIds = [...bestIds, ...products.filter((p) => p.mdPick).map((p) => p.id)];
  const trendingItems = pickTrending(products, trendingCounts, trendingExcludeIds, activePushIds(), PUSH_MAX);
  // 신상은 위 세 섹션(베스트·PICK·지금 많이 찾아요)에 이미 나온 상품을 뺀다.
  const newItems = pickNew(products, [...trendingExcludeIds, ...trendingItems.map((p) => p.id)]);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
      />

      <SignupPopup />
      <SiteHeader presentCategories={presentCategories} categoryImages={categoryImages} />

      <div className="hero">
        <div className="hero-media">
          <video
            className="hero-video"
            src="/hero/dandan-hero.mp4"
            poster="/hero/dandan-hero-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="hero-scrim" />
          <div className="hero-inner">
            <div style={{ flex: 1 }}>
              {/* 모바일(390폭)에선 첫 화면에 상품이 바로 보이도록 짧은 태그라인 하나만 보여준다 */}
              <div className="hero-content-mobile">
                <p className="hero-tagline serif">
                  산지의 신선함을 식탁까지,
                  <br />
                  단단한 직거래
                </p>
                <a href="#products" className="btn hero-cta-mobile">
                  오늘의 산지 물건 보기 →
                </a>
              </div>
              {/* 데스크톱은 기존 히어로(설명문 + 버튼 2개) 그대로 유지 */}
              <div className="hero-content-desktop">
                <div className="hero-eyebrow">산지직송 가정용 식재료</div>
                <h1 className="hero-title serif">
                  산지의 신선함을 식탁까지,<br />단단한 직거래
                </h1>
                <p className="hero-desc">
                  상품별 마감 시간 이전 주문 시 당일 발송. 제철 산지 수산물·과일부터 매일 먹는 김치·정육까지,
                  검증된 물건만 실속 있게 담았습니다.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <a href="#products" className="btn" style={{ background: "var(--ink)", color: "#fff" }}>
                    오늘의 산지 물건 보기
                  </a>
                  <Link href="/mypage" className="btn" style={{ background: "transparent", border: "1.5px solid rgba(255,255,255,0.45)", color: "var(--bg)" }}>
                    마이페이지
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
        <TrustStrip />
      </div>

      <div className="wrap">
        {presentCategories.length > 0 ? (
          <div style={{ marginTop: 20 }}>
            <div className="section-head">
              <h2 className="section-title">카테고리별 둘러보기</h2>
            </div>
            <CategoryQuickGrid categories={sortedCategories} categoryImages={categoryImages} />
          </div>
        ) : null}

        <BestProducts best={best} />

        <div style={{ marginTop: 28 }}>
          <RealtimeReviewTicker reviews={recentReviews} />
        </div>

        <MdPicks products={products} />

        <TrendingProducts items={trendingItems} />

        <NewProducts items={newItems} />

        <div id="products" style={{ marginTop: 28, scrollMarginTop: 90 }}>
          <div className="section-head">
            <div>
              <h2 className="section-title">제철을 담아가세요</h2>
              <p className="section-sub">매일의 장보기</p>
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>전체 {products.length}개 상품</div>
          </div>
          <Suspense fallback={null}>
            <ProductBrowser products={products} />
          </Suspense>
        </div>

        <div style={{ marginTop: 28 }}>
          <StatsBanner productCount={products.length} categoryCount={presentCategories.length} />
        </div>
      </div>

      <OpenChatFab />
    </div>
  );
}
