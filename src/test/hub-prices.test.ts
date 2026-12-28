import { describe, expect, it } from "vitest";
import { houseCutRate, rates, sprintPayout, sprintRulebook } from "@/data/hub";

describe("GameHaus prices in UGX", () => {
  it("charges 10,000 for 1 hour", () => {
    expect(rates.find((rate) => rate.id === "1h")?.price).toBe(10000);
  });
  it("charges 15,000 for 2 hours", () => {
    expect(rates.find((rate) => rate.id === "2h")?.price).toBe(15000);
  });
  it("charges 25,000 for 3 hours", () => {
    expect(rates.find((rate) => rate.id === "3h")?.price).toBe(25000);
  });
  it("charges 15,000 for sprint entry", () => {
    expect(rates.find((rate) => rate.id === "sprint")?.price).toBe(15000);
  });
});

describe("GameHaus 14.5% sprint payouts", () => {
  it("uses a 14.5% house cut", () => {
    expect(houseCutRate).toBe(0.145);
  });
  it("cancels and refunds in full below 4 players", () => {
    expect(sprintPayout(3).cancelled).toBe(true);
    expect(sprintPayout(3).prizePool).toBe(0);
  });
  it("gives the full prize pool to 1st for 4 and 5 players", () => {
    expect(sprintPayout(4)).toMatchObject({
      collected: 60000,
      houseCut: 8700,
      prizePool: 51300,
      first: 51300,
      second: 0,
      firstSharePct: 100,
    });
    expect(sprintPayout(5)).toMatchObject({
      collected: 75000,
      houseCut: 10875,
      prizePool: 64125,
      first: 64125,
      second: 0,
      firstSharePct: 100,
    });
  });
  it("splits 70% / 30% for 6, 7 and 8 players and preserves exact pool sum", () => {
    expect(sprintPayout(6)).toMatchObject({
      collected: 90000,
      houseCut: 13050,
      prizePool: 76950,
      first: 53865,
      second: 23085,
      rounded: false,
    });
    const seven = sprintPayout(7);
    expect(seven).toMatchObject({
      collected: 105000,
      houseCut: 15225,
      prizePool: 89775,
      first: 62843,
      second: 26932,
      rounded: true,
    });
    expect(seven.first + seven.second).toBe(seven.prizePool);
    expect(sprintPayout(8)).toMatchObject({
      collected: 120000,
      houseCut: 17400,
      prizePool: 102600,
      first: 71820,
      second: 30780,
      rounded: false,
    });
  });
  it("publishes all nine owner-supplied rules with no licensing claims", () => {
    expect(sprintRulebook).toHaveLength(9);
    const combined = sprintRulebook.map((rule) => `${rule.title} ${rule.text}`).join(" ").toLowerCase();
    expect(combined).toContain("14.5%");
    expect(sprintRulebook[0].text).toContain("85.5%");
    expect(sprintRulebook[0].text).toContain("100%");
    expect(sprintRulebook[0].text).not.toMatch(/UGX|\d{1,3},\d{3}/i);
    expect(combined).toContain("gamehaus pays the transfer fee");
    expect(combined).toContain("10 minutes' grace");
    expect(combined).toContain("no refund once the draw is made");
    expect(combined).toContain("refund everyone in full");
    expect(combined).not.toMatch(/licensed|approved|sanctioned|certified/);
  });
});
