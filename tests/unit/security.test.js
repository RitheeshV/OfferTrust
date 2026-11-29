import { describe, expect, it } from "vitest";
import { escapeSpreadsheetFormula, neutralizeCSVCell } from "../../assets/js/security.js";

describe("static-site security helpers", () => {
  it("neutralizes formula-prefixed CSV cells", () => {
    expect(neutralizeCSVCell("=HYPERLINK(\"bad\")")).toBe("'=HYPERLINK(\"bad\")");
    expect(neutralizeCSVCell("+1")).toBe("'+1");
    expect(neutralizeCSVCell("@example")).toBe("'@example");
  });

  it("handles leading whitespace and control characters", () => {
    expect(neutralizeCSVCell("  =SUM(A1:A2)")).toBe("'  =SUM(A1:A2)");
    expect(neutralizeCSVCell("\t+1")).toBe("'+1");
  });

  it("escapes quotes for CSV output", () => {
    expect(escapeSpreadsheetFormula('Acme "Tech"')).toBe('Acme ""Tech""');
  });
});
