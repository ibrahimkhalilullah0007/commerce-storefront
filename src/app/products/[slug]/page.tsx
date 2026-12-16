import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, productSlug } from "../../../data";

// Each product page is generated ahead and refreshed hourly because the sample catalogue changes rarely.
export const revalidate = 3600;

function taka(value: number): string {
  return "Tk " + Math.round(value).toLocaleString("en-US");
}

function findProduct(slug: string) {
  return PRODUCTS.find((product) => productSlug(product) === slug);
}

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: productSlug(product) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) {
    return { title: "Product not found | Commerce Storefront" };
  }
  return {
    title: product.name + " | Commerce Storefront",
    description:
      product.description +
      " Sample price " +
      taka(product.price) +
      " from " +
      product.brand +
      ", with payment on delivery in this portfolio shop.",
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) {
    notFound();
  }
  const initials = product.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <main className="page productPage">
      <Link className="ghostButton" href="/">
        Back to the shop
      </Link>
      <article className="productPageCard">
        <div className="productPageArt" style={{ background: product.soft, color: product.hue }} aria-hidden="true">
          <span>{initials}</span>
          <small>{product.tag}</small>
        </div>
        <div className="productPageBody">
          <p className="eyebrow">
            {product.brand} · {product.category}
          </p>
          <h1>{product.name}</h1>
          <p className="ratingRow">
            <span>
              Rated {product.rating.toFixed(1)} out of 5 from {product.reviews} sample reviews
            </span>
          </p>
          <p>{product.description}</p>
          <ul className="detailList">
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
          <div className="priceRow large">
            <strong>{taka(product.price)}</strong>
            {product.oldPrice && <del>{taka(product.oldPrice)}</del>}
            {product.oldPrice && <span className="savePill">Save {taka(product.oldPrice - product.price)}</span>}
          </div>
          <p className={product.stock <= 10 ? "stock low" : "stock"}>
            {product.stock <= 10
              ? "Only " + product.stock + " left in sample stock"
              : "In sample stock, with " + product.stock + " available in this demonstration"}
          </p>
          <p className="muted">
            This is a sample product in a portfolio shop. Prices are shown in taka and payment on delivery is part of
            the sample checkout, so no real payment is taken and no real order is placed.
          </p>
          <div className="productPageActions">
            <Link className="primaryLink" href="/">
              Back to the shop home
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}
