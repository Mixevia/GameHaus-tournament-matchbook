import { describe, expect, it } from "vitest";
import { rates } from "@/data/hub";

describe("Paer Haus Hub prices in UGX", () => {
  it("charges 5,000 for half an hour", () => {
    expect(rates.find((rate) => rate.id === "half")?.price).toBe(5000);
  });
  it("charges 10,000 for a full hour", () => {
    expect(rates.find((rate) => rate.id === "hour")?.price).toBe(10000);
  });
  it("charges 10,000 for sprint entry", () => {
    expect(rates.find((rate) => rate.id === "sprint")?.price).toBe(10000);
  });
});
