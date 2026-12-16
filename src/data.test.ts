import { describe, expect, it } from "vitest";
import { PRODUCTS, productSlug } from "./data";

describe("productSlug", () => {
  it("builds a slug from a product name", () => {
    expect(productSlug(PRODUCTS[0])).toBe("ceramic-dinner-set-for-six");
    expect(productSlug(PRODUCTS[2])).toBe("herbal-face-wash-150-ml");
  });

  it("collapses punctuation and spacing into single hyphens", () => {
    expect(productSlug("Glass Storage Jars, Set of Four")).toBe("glass-storage-jars-set-of-four");
    expect(productSlug("  Non Slip Yoga Mat 6 mm  ")).toBe("non-slip-yoga-mat-6-mm");
  });

  it("gives every sample product a unique slug", () => {
    const slugs = PRODUCTS.map((product) => productSlug(product));
    expect(new Set(slugs).size).toBe(PRODUCTS.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });
});
