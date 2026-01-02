import { describe, expect, it } from "vitest";
import { validatePinCode } from "@/lib/services/storefrontService";

describe("Pin code validation", () => {
  it("accepts configured serviceable codes", () => {
    expect(validatePinCode("211001")).toBe(true);
    expect(validatePinCode("221001")).toBe(true);
  });

  it("rejects unsupported codes", () => {
    expect(validatePinCode("999999")).toBe(false);
  });
});
