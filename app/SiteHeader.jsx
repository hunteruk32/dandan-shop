import Link from "next/link";
import { getProducts, CATEGORIES } from "@/lib/sheet";
import CartLink from "./CartLink";
import AuthStatus from "./AuthStatus";
import HeaderSearch from "./HeaderSearch";
import MobileMenu from "./MobileMenu";
import { CATEGORY_IMAGE_PRODUCT_IDS } from "@/lib/catalog";

async function getDefaultCategories() {
  const products = await getProducts();
  return CATEGORIES.filter((c) => products.some((p) => p.category === c));
}

// 메뉴용 카테고리 썸네일 — 홈과 같은 규칙(지정 상품 우선, 없으면 판매 많은 상품 사진).
async function getCategoryImages() {
  const products = await getProducts();
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const images = {};
  const scores = {};
  for (const p of products) {
    if (!p.image) continue;
    const score = p.salesCount || 0;
    if (!(p.category in scores) || score > scores[p.category]) {
      scores[p.category] = score;
      images[p.category] = p.image;
    }
  }
  for (const [category, idOrPath] of Object.entries(CATEGORY_IMAGE_PRODUCT_IDS)) {
    if (idOrPath.startsWith("/")) images[category] = idOrPath;
    else if (byId[idOrPath]?.image) images[category] = byId[idOrPath].image;
  }
  return images;
}

// 사이트 전체에서 공통으로 쓰는 상단 헤더(로고+카테고리 내비+로그인/장바구니).
// 홈페이지처럼 이미 상품 목록을 갖고 있는 페이지는 presentCategories를 넘겨서
// 구글시트를 두 번 읽지 않게 하고, 그 외 페이지는 이 컴포넌트가 알아서 가져온다.
export default async function SiteHeader({ presentCategories, categoryImages }) {
  const rawCategories = presentCategories ?? (await getDefaultCategories());
  // 선물세트는 인기와 무관하게 메뉴 맨 뒤로 보낸다(홈 "카테고리별 둘러보기"와 동일한 규칙).
  const categories = [...rawCategories].sort((a, b) => {
    if (a === "선물세트") return 1;
    if (b === "선물세트") return -1;
    return 0;
  });

  const menuImages = categoryImages ?? (await getCategoryImages().catch(() => ({})));

  return (
    <div className="site-header">
      <div className="site-top-banner">
        단단하게 고르고 다정하게 건네는 제철 상회
      </div>
      <div className="site-header-bar">
        <MobileMenu categories={categories} categoryImages={menuImages} />
        <Link href="/" className="site-logo" style={{ display: "flex", alignItems: "center" }}>
          <img className="site-logo-img" src="/logo-awning.png" alt="단단상회" style={{ height: 40, width: "auto" }} />
        </Link>
        <div className="site-header-actions" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <span className="desktop-only"><AuthStatus dark={false} /></span>
          <CartLink dark={false} />
        </div>
      </div>
      <div className="site-header-search">
        <HeaderSearch />
      </div>
      <nav className="site-nav">
        <Link href="/">전체 카테고리</Link>
        {categories.map((c) => (
          <Link key={c} href={`/?category=${encodeURIComponent(c)}#products`}>{c}</Link>
        ))}
        <Link href="/reviews">후기</Link>
      </nav>
    </div>
  );
}
