import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductById, getProducts, STATUS_STYLE, SUPPLIERS } from "@/lib/sheet";
import { sanitizePublicDescription, toPublicProduct } from "@/lib/publicProduct";
import CartLink from "../../CartLink";
import NavIcons from "../../NavIcons";
import SiteHeader from "../../SiteHeader";
import ProductOrderPanel from "./ProductOrderPanel";
import { ProductPurchaseProvider } from "./PurchaseProvider";
import ZoomableImage from "./ZoomableImage";
import StickyBuyBar from "./StickyBuyBar";
import OpenChatFab from "../../OpenChatFab";
import ProductTestimonials from "./ProductTestimonials";
import ReviewSection from "./ReviewSection";
import OptionListSection from "./OptionListSection";
import TopOptionPicker from "./TopOptionPicker";
import DetailBlocks, { DETAIL_FRAME } from "./DetailBlocks";
import DetailNotice from "./DetailNotice";
import DetailSteps from "./DetailSteps";
import ProductCommonInfo from "./ProductCommonInfo";
import { getDetailExtras } from "@/lib/productDetailExtras";
import ShippingCutoffTimer from "../../ShippingCutoffTimer";
import TrustGuaranteeBlock from "../../TrustGuaranteeBlock";
import { getDiscount } from "@/lib/pricing";
import { getReviews } from "@/lib/reviews";
import { isHolidayShippingNoticeActive } from "@/lib/holidayShippingNotice";
import HolidayShippingBanner from "../../HolidayShippingBanner";

export const revalidate = 60;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ id: p.id }));
}

function plainDescription(description) {
  return sanitizePublicDescription(description, SUPPLIERS)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const AVAILABILITY_BY_STATUS = {
  주문가능: "https://schema.org/InStock",
  품절: "https://schema.org/OutOfStock",
  시즌종료: "https://schema.org/OutOfStock",
};

export async function generateMetadata({ params }) {
  const product = await getProductById(params.id);
  if (!product) return {};

  const plain = plainDescription(product.description);
  const description = plain ? plain.slice(0, 100) : `${product.name} — 단단상회 산지직송 식재료`;

  return {
    title: `${product.name} | 단단상회`,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default async function ProductPage({ params }) {
  const product = toPublicProduct(await getProductById(params.id), SUPPLIERS);

  // 등록대기·없는 상품은 손님 목록에 없다. 직접 URL도 404라 내부 필드가 나가지 않는다.
  if (!product || product.status === "등록대기") notFound();

  const description = sanitizePublicDescription(product.description, SUPPLIERS);

  const s = STATUS_STYLE[product.status] || STATUS_STYLE["주문가능"];
  const discount = getDiscount(product.listPrice, product.price);
  const extras = getDetailExtras(product.id);
  const reviewData = await getReviews(product.id);
  const holidayNoticeActive = isHolidayShippingNoticeActive();

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: plainDescription(product.description) || undefined,
    image: product.image || undefined,
    offers: {
      "@type": "Offer",
      url: `https://www.dandan-shop.co.kr/product/${product.id}`,
      priceCurrency: "KRW",
      price: product.price,
      availability: AVAILABILITY_BY_STATUS[product.status] || "https://schema.org/InStock",
    },
  };

  const sheetMode = !extras?.multiSelect && product.options.length > 1;

  return (
    <ProductPurchaseProvider product={product} multi={!!extras?.multiSelect}>
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <SiteHeader />
      <div className="wrap pd-wrap" style={{ paddingBottom: 130 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <NavIcons dark={false} />
          <CartLink dark={false} />
        </div>

        <div className="pd-grid">
        <div className="pd-main">
        <div style={{ marginTop: 12 }}>
        {product.image ? (
          <ZoomableImage className="detail-image" src={product.image} alt={product.name} />
        ) : (
          <div className="detail-image" />
        )}
      </div>

      <div className="pd-mobile-only" style={{ marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>{product.category}</div>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: "4px 0" }}>{product.name}</h1>
          {discount ? (
            <div style={{ fontSize: 13, color: "var(--muted)", textDecoration: "line-through" }}>
              {discount.listPrice.toLocaleString()}원
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            {discount ? <span style={{ fontWeight: 800, fontSize: 16, color: "var(--ink)" }}>{discount.rate}%</span> : null}
            <div className="price" style={{ fontSize: 18 }}>
              {product.price.toLocaleString()}원{product.options.length > 1 ? "부터" : ""}
            </div>
          </div>
        </div>
        <span className="badge" style={{ borderColor: s.border, color: s.fg }}>{product.status}</span>
      </div>

      {sheetMode ? <TopOptionPicker options={product.options} /> : null}

      <div className="pd-mobile-only"><ShippingCutoffTimer cutoffTime={product.shippingCutoff} /></div>

      <ProductTestimonials product={product} />

      <div id="quick-order" className={`pd-mobile-only${sheetMode ? " pd-hide-mobile" : ""}`}>
        <ProductOrderPanel product={product} holidayNoticeActive={holidayNoticeActive} />
      </div>

      {extras?.notice && <DetailNotice notice={extras.notice} />}

      <OptionListSection options={product.options} />

      <TrustGuaranteeBlock cutoffTime={product.shippingCutoff} />

      <HolidayShippingBanner active={holidayNoticeActive} />

      {extras?.blocks?.length ? (
        <DetailBlocks blocks={extras.blocks} name={product.name} detailImage={product.detailImage} />
      ) : product.detailImage && (
        <div style={DETAIL_FRAME}>
          <ZoomableImage
            src={product.detailImage}
            alt={`${product.name} 상세설명`}
            style={{ width: "100%", display: "block" }}
          />
        </div>
      )}


      {extras?.steps?.length ? <DetailSteps steps={extras.steps} /> : null}

      {description && (
        <section aria-label="상품 안내" style={{ marginTop: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>상품 안내</div>
          <div
            className="desc"
            style={{ fontSize: 12, lineHeight: 1.6, marginTop: 0 }}
            dangerouslySetInnerHTML={{ __html: description.replace(/\n/g, "<br>") }}
          />
        </section>
      )}

      <ProductCommonInfo product={product} extras={extras} holidayNoticeActive={holidayNoticeActive} imageHasNotice={!(extras?.blocks && !extras.blocks.some((b) => b.type === "detail")) && /gosi/i.test(product.detailImage || "")} />

      <Suspense fallback={null}>
        <ReviewSection key={product.id} productId={product.id} initial={reviewData} />
      </Suspense>

      <div id="bottom-order" className={`pd-mobile-only${sheetMode ? " pd-hide-mobile" : ""}`}>
        <ProductOrderPanel product={product} holidayNoticeActive={holidayNoticeActive} />
      </div>
      </div>

      <aside className="pd-aside" aria-label="구매 옵션">
        <div className="pd-aside-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>{product.category}</div>
            <span className="badge" style={{ borderColor: s.border, color: s.fg }}>{product.status}</span>
          </div>
          <h1 className="pd-aside-title">{product.name}</h1>
          {discount ? (
            <div style={{ fontSize: 13, color: "var(--muted)", textDecoration: "line-through" }}>
              {discount.listPrice.toLocaleString()}원
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            {discount ? <span style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>{discount.rate}%</span> : null}
            <div className="price" style={{ fontSize: 24 }}>
              {product.price.toLocaleString()}원{product.options.length > 1 ? "부터" : ""}
            </div>
          </div>
          <ShippingCutoffTimer cutoffTime={product.shippingCutoff} />
          <ProductOrderPanel product={product} holidayNoticeActive={holidayNoticeActive} />
        </div>
      </aside>
      </div>

      <StickyBuyBar />
      <OpenChatFab liftBottom={92} />
      </div>
    </div>
    </ProductPurchaseProvider>
  );
}
