import Link from "next/link";

export default function CategoryQuickGrid({ categories, categoryImages = {} }) {
  return (
    <div className="category-grid">
      {categories.map((c) => (
        <Link key={c} href={`/?category=${encodeURIComponent(c)}#products`} className="category-card">
          <span className="category-card-thumb">
            {categoryImages[c] ? (
              <img src={categoryImages[c]} alt={c} loading="lazy" />
            ) : null}
          </span>
          <span className="category-card-label">{c}</span>
        </Link>
      ))}
    </div>
  );
}
