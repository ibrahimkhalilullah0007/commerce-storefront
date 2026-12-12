import type { Category, Product } from "../data";

export type SortKey = "featured" | "priceLow" | "priceHigh" | "rating" | "reviews" | "name";
export type PriceBand = "all" | "under1000" | "mid" | "over3000";
export type Zone = "inside" | "outside";

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface CartEntry {
  line: CartLine;
  product: Product;
}

export interface ProductFilters {
  query: string;
  category: "All" | Category;
  priceBand: PriceBand;
  minRating: number;
  onlyOffers: boolean;
  onlyWishlist: boolean;
  wishlist: number[];
  sort: SortKey;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  savings: number;
  discount: number;
  delivery: number;
  total: number;
  freeDeliveryGap: number;
  freeDeliveryProgress: number;
}

export const FREE_DELIVERY_FROM = 3000;
export const PROMO_CODE = "WELCOME10";
export const PROMO_RATE = 0.1;

export function deliveryCharge(amountAfterDiscount: number, zone: Zone): number {
  if (amountAfterDiscount <= 0) return 0;
  if (amountAfterDiscount >= FREE_DELIVERY_FROM) return 0;
  return zone === "inside" ? 60 : 120;
}

export function promoDiscount(subtotal: number, promoApplied: boolean): number {
  return promoApplied ? Math.round(subtotal * PROMO_RATE) : 0;
}

export function isValidPromo(code: string): boolean {
  return code.trim().toUpperCase() === PROMO_CODE;
}

export function cartEntries(cart: CartLine[], products: Product[]): CartEntry[] {
  return cart
    .map((line) => ({ line, product: products.find((p) => p.id === line.productId) }))
    .filter((entry): entry is CartEntry => Boolean(entry.product));
}

export function cartTotals(cart: CartLine[], products: Product[], zone: Zone, promoApplied: boolean): CartTotals {
  const entries = cartEntries(cart, products);
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.product.price * entry.line.quantity, 0);
  const savings = entries.reduce(
    (sum, entry) => sum + ((entry.product.oldPrice ?? entry.product.price) - entry.product.price) * entry.line.quantity,
    0,
  );
  const discount = promoDiscount(subtotal, promoApplied);
  const payable = Math.max(subtotal - discount, 0);
  const delivery = deliveryCharge(payable, zone);
  return {
    itemCount,
    subtotal,
    savings,
    discount,
    delivery,
    total: payable + delivery,
    freeDeliveryGap: Math.max(FREE_DELIVERY_FROM - payable, 0),
    freeDeliveryProgress: Math.min((payable / FREE_DELIVERY_FROM) * 100, 100),
  };
}

export function addLine(cart: CartLine[], product: Product, quantity = 1): CartLine[] {
  const existing = cart.find((line) => line.productId === product.id);
  if (existing) {
    return cart.map((line) =>
      line.productId === product.id ? { ...line, quantity: Math.min(line.quantity + quantity, product.stock) } : line,
    );
  }
  return [...cart, { productId: product.id, quantity: Math.min(quantity, product.stock) }];
}

export function changeLineQuantity(
  cart: CartLine[],
  products: Product[],
  productId: number,
  delta: number,
): CartLine[] {
  const product = products.find((p) => p.id === productId);
  return cart
    .map((line) =>
      line.productId === productId
        ? { ...line, quantity: Math.min(line.quantity + delta, product ? product.stock : line.quantity + delta) }
        : line,
    )
    .filter((line) => line.quantity > 0);
}

export function matchesPriceBand(price: number, band: PriceBand): boolean {
  if (band === "under1000") return price < 1000;
  if (band === "mid") return price >= 1000 && price <= 3000;
  if (band === "over3000") return price > 3000;
  return true;
}

export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const term = filters.query.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchesQuery =
      !term ||
      product.name.toLowerCase().includes(term) ||
      product.brand.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term) ||
      product.description.toLowerCase().includes(term);
    const matchesCategory = filters.category === "All" || product.category === filters.category;
    const matchesRating = product.rating >= filters.minRating;
    const matchesOffer = !filters.onlyOffers || Boolean(product.oldPrice);
    const matchesWish = !filters.onlyWishlist || filters.wishlist.includes(product.id);
    return (
      matchesQuery &&
      matchesCategory &&
      matchesPriceBand(product.price, filters.priceBand) &&
      matchesRating &&
      matchesOffer &&
      matchesWish
    );
  });
  return sortProducts(filtered, filters.sort);
}

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const sorted = [...products];
  if (sort === "priceLow") sorted.sort((a, b) => a.price - b.price);
  if (sort === "priceHigh") sorted.sort((a, b) => b.price - a.price);
  if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
  if (sort === "reviews") sorted.sort((a, b) => b.reviews - a.reviews);
  if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
  return sorted;
}

export function catalogueSummary(products: Product[]) {
  return {
    categories: new Set(products.map((p) => p.category)).size,
    offers: products.filter((p) => p.oldPrice).length,
    average: products.length === 0 ? 0 : products.reduce((sum, p) => sum + p.rating, 0) / products.length,
    reviews: products.reduce((sum, p) => sum + p.reviews, 0),
  };
}

export function isValidMobile(value: string): boolean {
  return /^01[3-9]\d{8}$/.test(value.trim());
}
