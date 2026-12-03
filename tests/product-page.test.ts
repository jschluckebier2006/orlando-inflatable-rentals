import { describe, it, expect } from "vitest";
import { productTitle, productDescription, parseHighlights } from "../src/lib/productSeo";

describe("product page SEO + highlights", () => {
  it("builds the title and keeps it within 60 chars", () => {
    expect(productTitle("Popcorn Machine")).toBe("Popcorn Machine Rental in Orlando, FL");
    const t = productTitle("Tropical Crush Bounce House Combo (Wet/Dry)");
    expect(t).toBe("Tropical Crush Bounce House Combo Rental in Orlando, FL");
  });
  it("uses fallback description when none", () => {
    expect(productDescription({ name: "Snow Cone Machine", size: "2x2 ft", price: 75 })).toBe(
      "Rent the Snow Cone Machine (2x2 ft) in East Orlando. $75/day with delivery, setup and pickup included. Call (407) 497-1840.",
    );
  });
  it("trims long descriptions", () => {
    expect(productDescription({ name: "x", price: 1, description: "word ".repeat(80) }).length).toBeLessThanOrEqual(151);
  });
  it("parses highlights one per line", () => {
    expect(parseHighlights(" A \n\n B\n  ")).toEqual(["A", "B"]);
    expect(parseHighlights("  \n ")).toBeNull();
  });
});
