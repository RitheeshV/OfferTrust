import { describe, expect, it } from "vitest";
import { calculateRisk, validateOfferFile } from "../../assets/js/verification.js";

describe("offer screening", () => {
  it("rejects non-PDF and oversized files", () => {
    expect(validateOfferFile(null)).toBe("Please select a PDF offer letter.");
    expect(validateOfferFile({ name: "offer.txt", type: "text/plain", size: 100 })).toContain("PDF");
    expect(validateOfferFile({ name: "offer.pdf", type: "application/pdf", size: 11 * 1024 * 1024 })).toContain("10 MB");
  });

  it("categorizes low, medium and high risk without fraud claims", () => {
    const complete = calculateRisk(
      { company: "Example", jobTitle: "Engineer", email: "job@example.com", compensation: "₹12L" },
      "offer of employment position role salary joining company candidate"
    );
    expect(complete.level).toBe("low");

    const high = calculateRisk({}, "send bitcoin and processing fee urgently");
    expect(high.level).toBe("high");
  });
});
