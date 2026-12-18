/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { money, type Product } from "./store-data";

const presentation: Record<string, { color: string; badge: string; rating: string; swatch: string; label: string }> = {
  "arc-headphones": { color: "cobalt", badge: "Bestseller", rating: "4.9", swatch: "cobalt", label: "Cobalt" },
  "day-bottle": { color: "apricot", badge: "New", rating: "4.8", swatch: "apricot", label: "Apricot" },
  "field-pack": { color: "cream", badge: "Few left", rating: "4.9", swatch: "cream", label: "Natural canvas" },
  "tempo-runner": { color: "blue", badge: "Staff pick", rating: "4.7", swatch: "white", label: "White and blue" },
};

function ProductCard({ product, loading, onAdd }: { product: Product; loading: boolean; onAdd: (id: string) => void }) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const style = Object.hasOwn(presentation, product.id) ? presentation[product.id] : {
    color: "cream", badge: "New arrival", rating: "5.0", swatch: "cream", label: product.category,
  };

  function addProduct() {
    onAdd(product.id);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1200);
  }

  return (
    <div className="col-12 col-sm-6 col-lg-3">
      <article className="product-card">
        <div className={`product-image-wrap product-${style.color}`}>
          <span className="product-badge">{style.badge}</span>
          <img src={product.image} alt={product.name} width="1254" height="1254" loading="lazy" />
        </div>
        <div className="product-meta">
          <div className="d-flex justify-content-between gap-2">
            <span>{product.category}</span>
            <span aria-label={`Rated ${style.rating} out of 5`}><i className="bi bi-star-fill" aria-hidden="true" /> {style.rating}</span>
          </div>
          <h3>{product.name}</h3>
          <div className="d-flex justify-content-between align-items-center">
            <strong>{money(product.priceCents)}</strong>
            <span className={`swatch ${style.swatch}-swatch`} aria-label={style.label} />
          </div>
        </div>
        <button className={`btn add-button w-100${added ? " is-added" : ""}`} type="button" disabled={loading} onClick={addProduct}>
          <span>{added ? "Added" : "Add to cart"}</span><i className={added ? "bi bi-check-lg" : "bi bi-plus-lg"} aria-hidden="true" />
        </button>
      </article>
    </div>
  );
}

export function Catalog({ products, loading, error, onAdd }: {
  products: Product[];
  loading: boolean;
  error: string;
  onAdd: (id: string) => void;
}) {
  return (
    <section className="shop-section" id="shop" aria-labelledby="shopTitle">
      <div className="container-xl">
        <div className="section-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
          <div><span className="eyebrow">Shop the collection</span><h2 id="shopTitle">{products.length} favorites.<br />Zero filler.</h2></div>
          <span className="product-total">{String(products.length).padStart(2, "0")} objects / responsibly packed</span>
        </div>
        <div className="row g-4 product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} loading={loading} onAdd={onAdd} />)}
        </div>
        <div role="status" className={error ? "alert alert-warning mt-3" : "small text-secondary mt-3"}>
          {error || (loading ? "Loading products from the store API…" : "")}
        </div>
      </div>
    </section>
  );
}
