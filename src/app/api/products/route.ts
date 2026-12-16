import { NextResponse } from "next/server";
import { PRODUCTS, productSlug } from "../../../data";

// Returns the sample catalogue as JSON, with optional category and search filtering read from the request.
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category")?.trim().toLowerCase();
  const query = searchParams.get("q")?.trim().toLowerCase();

  const products = PRODUCTS.filter((product) => {
    const matchesCategory = !category || product.category.toLowerCase() === category;
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.tag.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  }).map((product) => ({ ...product, slug: productSlug(product) }));

  return NextResponse.json({ count: products.length, products });
}
