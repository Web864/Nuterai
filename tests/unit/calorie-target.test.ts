import { describe, expect, it } from "vitest";

import { isCalorieTargetHit } from "@/lib/nutrition";

describe("isCalorieTargetHit", () => {
  it("is true within 5% of the target", () => {
    expect(isCalorieTargetHit(2000, 2000)).toBe(true);
    expect(isCalorieTargetHit(1900, 2000)).toBe(true);
    expect(isCalorieTargetHit(2100, 2000)).toBe(true);
  });

  it("is false when well under or far over the target", () => {
    expect(isCalorieTargetHit(1700, 2000)).toBe(false);
    expect(isCalorieTargetHit(14305, 2176)).toBe(false);
  });

  it("is false without a positive target", () => {
    expect(isCalorieTargetHit(500, 0)).toBe(false);
  });
});
