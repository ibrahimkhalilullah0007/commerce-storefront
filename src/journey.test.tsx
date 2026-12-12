import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("customer journey section", () => {
  it("renders How it works with who it is for and every journey step", () => {
    const html = renderToString(<App />);
    expect(html).toContain("How it works");
    expect(html).toContain(
      "For online shoppers in Bangladesh who want clear taka prices and payment on delivery, browsing a sample catalogue.",
    );
    for (const title of [
      "Browse and filter",
      "Open a product",
      "Build your cart",
      "Check promo and delivery",
      "Check out and confirm",
    ]) {
      expect(html).toContain(title);
    }
  });
});
