import { describe, expect, it } from "vitest";
import { jaccardSimilarity, normalizeText, tokenize, tfIdfCosine } from "../../assets/js/duplicate-detection.js";

describe("document duplicate helpers", () => {
  it("normalizes text and extracts unique tokens", () => {
    expect(normalizeText("Offer  Letter!!! Salary")).toBe("offer letter salary");
    expect([...tokenize("offer offer salary")]).toEqual(["offer", "salary"]);
  });

  it("returns full Jaccard similarity for identical token sets", () => {
    expect(jaccardSimilarity("offer letter salary", "offer letter salary")).toBe(1);
  });

  it("handles empty text safely", () => {
    expect(jaccardSimilarity("", "")).toBe(0);
    expect(tfIdfCosine("", "")).toBe(0);
  });

  it("finds strong cosine similarity for similar documents", () => {
    expect(tfIdfCosine(
      "offer of employment role salary joining date",
      "employment offer role and salary joining date"
    )).toBeGreaterThan(.5);
  });
});
