import Link from "next/link";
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
import OptionList from "./OptionList";
import DetailBlocks from "./DetailBlocks";
import DetailNotice from "./DetailNotice";
import DetailInfoTable from "./DetailInfoTable";
import { getDetailExtras } from "@/lib/productDetailExtras";
import ShippingCutoffTimer from "../../ShippingCutoffTimer";
import TrustGuaranteeBlock from "../../TrustGuaranteeBlock";
import { getDiscount } from "@/lib/pricing";
import { getReviews } from "@/lib/reviews";
import { ISLAND_SHIPPING_NOTICE, sameDayShippingNotice } from "@/lib/shippingNotice";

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

  return (
    <ProductPurchaseProvider product={product}>
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <SiteHeader />
      <div className="wrap" style={{ paddingBottom: 130 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <NavIcons dark={false} />
          <CartLink dark={false} />
        </div>

        <div style={{ marginTop: 12 }}>
        {product.image ? (
          <ZoomableImage className="detail-image" src={product.image} alt={product.name} />
        ) : (
          <div className="detail-image" />
        )}
      </div>

      <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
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

      <ShippingCutoffTimer cutoffTime={product.shippingCutoff} />

      <ProductTestimonials product={product} />

      <div id="quick-order">
        <ProductOrderPanel product={product} />
      </div>

      {extras?.notice && <DetailNotice notice={extras.notice} />}

      <OptionList options={product.options} />

      <TrustGuaranteeBlock cutoffTime={product.shippingCutoff} />

      {description && (
        <div
          className="desc"
          dangerouslySetInnerHTML={{ __html: description.replace(/\n/g, "<br>") }}
        />
      )}

      {extras?.blocks?.length ? (
        <DetailBlocks blocks={extras.blocks} name={product.name} />
      ) : product.detailImage && (
        <ZoomableImage
          src={product.detailImage}
          alt={`${product.name} 상세설명`}
          style={{ width: "100%", display: "block", marginTop: 16, borderRadius: 4 }}
        />
      )}

      {extras?.info?.length ? <DetailInfoTable rows={extras.info} /> : null}

      <Suspense fallback={null}>
        <ReviewSection key={product.id} productId={product.id} initial={reviewData} />
      </Suspense>

      <div
        id="shipping-policy"
        style={{ marginTop: 20, padding: "14px 16px", border: "1px solid var(--line)", borderRadius: 4, background: "#fff", fontSize: 13, lineHeight: 1.7 }}
      >
        <div style={{ fontWeight: 800, marginBottom: 4 }}>배송 안내</div>
        <div style={{ color: "var(--muted)" }}>
          <div>{sameDayShippingNotice(product.shippingCutoff)}</div>
          <div style={{ marginTop: 4 }}>
            {ISLAND_SHIPPING_NOTICE} 안내된 발송 예정일보다 3일 이상 지연되면 취소·전액 환불이 가능해요.
          </div>
        </div>
        <div style={{ fontWeight: 800, margin: "10px 0 4px" }}>교환·환불 안내</div>
        <div style={{ color: "var(--muted)" }}>
          신선식품 특성상 단순 변심에 의한 교환·반품은 제한될 수 있어요. 상품 하자·오배송·파손이 있으면 수령 후 24시간 이내에 사진과 함께 연락주시면 재발송 또는 환불해드립니다. 자세한 내용은{" "}
          <Link href="/guide" style={{ color: "var(--ink)", fontWeight: 700 }}>이용안내</Link>를 확인해주세요.
        </div>
      </div>

      <div id="bottom-order">
        <ProductOrderPanel product={product} />
      </div>

      <StickyBuyBar />
      <OpenChatFab liftBottom={92} />
      </div>
    </div>
    </ProductPurchaseProvider>
  );
}
