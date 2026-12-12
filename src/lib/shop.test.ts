import { describe, expect, it } from "vitest";
import { PRODUCTS } from "../data";
import {
  addLine,
  cartTotals,
  catalogueSummary,
  changeLineQuantity,
  deliveryCharge,
  filterProducts,
  isValidMobile,
  isValidPromo,
  matchesPriceBand,
  promoDiscount,
  sortProducts,
  type ProductFilters,
} from "./shop";

const baseFilters: ProductFilters = {
  query: "",
  category: "All",
  priceBand: "all",
  minRating: 0,
  onlyOffers: false,
  onlyWishlist: false,
  wishlist: [],
  sort: "featured",
};

describe("delivery charge", () => {
  it("charges by zone below the free delivery threshold", () => {
    expect(deliveryCharge(1000, "inside")).toBe(60);
    expect(deliveryCharge(1000, "outside")).toBe(120);
  });

  it("is free at and above Tk 3,000", () => {
    expect(deliveryCharge(3000, "inside")).toBe(0);
    expect(deliveryCharge(5200, "outside")).toBe(0);
  });

  it("is free for an empty cart", () => {
    expect(deliveryCharge(0, "outside")).toBe(0);
  });
});

describe("promo discount", () => {
  it("takes ten percent off when applied and rounds to whole taka", () => {
    expect(promoDiscount(2450, true)).toBe(245);
    expect(promoDiscount(999, true)).toBe(100);
  });

  it("gives no discount when not applied", () => {
    expect(promoDiscount(2450, false)).toBe(0);
  });

  it("accepts the sample code in any case and rejects others", () => {
    expect(isValidPromo("WELCOME10")).toBe(true);
    expect(isValidPromo(" welcome10 ")).toBe(true);
    expect(isValidPromo("SAVE50")).toBe(false);
  });
});

describe("cart totals", () => {
  it("adds subtotal, savings, discount, delivery and total correctly", () => {
    const dinnerSet = PRODUCTS[0];
    const totals = cartTotals([{ productId: dinnerSet.id, quantity: 2 }], PRODUCTS, "outside", false);
    expect(totals.itemCount).toBe(2);
    expect(totals.subtotal).toBe(dinnerSet.price * 2);
    expect(totals.savings).toBe(((dinnerSet.oldPrice ?? dinnerSet.price) - dinnerSet.price) * 2);
    expect(totals.delivery).toBe(0);
    expect(totals.total).toBe(dinnerSet.price * 2);
    expect(totals.freeDeliveryGap).toBe(0);
  });

  it("applies promo before the free delivery check", () => {
    const totals = cartTotals([{ productId: PRODUCTS[7].id, quantity: 1 }], PRODUCTS, "inside", true);
    expect(totals.subtotal).toBe(3290);
    expect(totals.discount).toBe(329);
    expect(totals.delivery).toBe(60);
    expect(totals.total).toBe(3290 - 329 + 60);
    expect(totals.freeDeliveryGap).toBe(39);
  });

  it("handles an empty cart", () => {
    const totals = cartTotals([], PRODUCTS, "inside", true);
    expect(totals).toMatchObject({ itemCount: 0, subtotal: 0, delivery: 0, total: 0 });
  });

  it("ignores cart lines whose product no longer exists", () => {
    const totals = cartTotals([{ productId: 9999, quantity: 3 }], PRODUCTS, "inside", false);
    expect(totals.subtotal).toBe(0);
  });
});

describe("cart line changes", () => {
  it("adds a new line and merges repeat additions", () => {
    const product = PRODUCTS[2];
    const once = addLine([], product);
    const twice = addLine(once, product, 2);
    expect(twice).toEqual([{ productId: product.id, quantity: 3 }]);
  });

  it("never exceeds sample stock", () => {
    const product = PRODUCTS[11];
    const cart = addLine([], product, product.stock + 10);
    expect(cart[0].quantity).toBe(product.stock);
  });

  it("removes a line when quantity reaches zero", () => {
    const product = PRODUCTS[2];
    const cart = changeLineQuantity([{ productId: product.id, quantity: 1 }], PRODUCTS, product.id, -1);
    expect(cart).toEqual([]);
  });
});

describe("filtering and sorting", () => {
  it("filters by category, price band, rating and offers together", () => {
    const result = filterProducts(PRODUCTS, {
      ...baseFilters,
      category: "Care",
      priceBand: "under1000",
      minRating: 4.6,
      onlyOffers: true,
    });
    expect(result.length).toBeGreaterThan(0);
    for (const product of result) {
      expect(product.category).toBe("Care");
      expect(product.price).toBeLessThan(1000);
      expect(product.rating).toBeGreaterThanOrEqual(4.6);
      expect(product.oldPrice).toBeTruthy();
    }
  });

  it("searches name, brand and category text", () => {
    expect(filterProducts(PRODUCTS, { ...baseFilters, query: "clayhouse" }).length).toBe(4);
    expect(filterProducts(PRODUCTS, { ...baseFilters, query: "serum" }).map((p) => p.name)).toContain(
      "Vitamin C Serum 30 ml",
    );
  });

  it("filters to the wishlist only", () => {
    const result = filterProducts(PRODUCTS, { ...baseFilters, onlyWishlist: true, wishlist: [1, 4] });
    expect(result.map((p) => p.id)).toEqual([1, 4]);
  });

  it("sorts by price, rating and name without mutating the input", () => {
    const original = [...PRODUCTS];
    const byPrice = sortProducts(PRODUCTS, "priceLow");
    expect(byPrice[0].price).toBe(Math.min(...PRODUCTS.map((p) => p.price)));
    const byRating = sortProducts(PRODUCTS, "rating");
    expect(byRating[0].rating).toBe(Math.max(...PRODUCTS.map((p) => p.rating)));
    expect(PRODUCTS).toEqual(original);
  });

  it("places prices in the right bands at the edges", () => {
    expect(matchesPriceBand(999, "under1000")).toBe(true);
    expect(matchesPriceBand(1000, "under1000")).toBe(false);
    expect(matchesPriceBand(3000, "mid")).toBe(true);
    expect(matchesPriceBand(3001, "over3000")).toBe(true);
  });
});

describe("catalogue summary and validation", () => {
  it("computes summary numbers from the catalogue", () => {
    const summary = catalogueSummary(PRODUCTS);
    expect(summary.categories).toBe(5);
    expect(summary.offers).toBe(PRODUCTS.filter((p) => p.oldPrice).length);
    expect(summary.reviews).toBe(PRODUCTS.reduce((sum, p) => sum + p.reviews, 0));
    expect(summary.average).toBeGreaterThan(4);
  });

  it("accepts valid Bangladeshi mobile numbers only", () => {
    expect(isValidMobile("01712345678")).toBe(true);
    expect(isValidMobile("01312345678")).toBe(true);
    expect(isValidMobile("01212345678")).toBe(false);
    expect(isValidMobile("0171234567")).toBe(false);
    expect(isValidMobile("hello")).toBe(false);
  });
});
