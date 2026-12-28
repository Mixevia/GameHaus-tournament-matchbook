import { describe, expect, it } from "vitest";
import { bookingDetailsHref, bookingRequestHref, canOpenSprintEntries, gameRequestHref, sprintRules, sprintRulesHref } from "@/data/hub";

describe("WhatsApp game requests", () => {
  it("sends a trimmed game name to the official number, without requiring a visitor name", () => {
    const url = new URL(gameRequestHref("  My requested game  "));
    expect(url.pathname).toBe("/256789671833");
    expect(url.searchParams.get("text")).toBe("GameHaus game request: My requested game.\nA request does not guarantee the game will be available.");
  });
  it("includes an optional trimmed name and safely encodes punctuation", () => {
    expect(new URL(gameRequestHref("Game A & B", " Alex ")).searchParams.get("text")).toContain("GameHaus game request: Game A & B.\nName: Alex.");
  });
  it("rejects blank and whitespace-only game names", () => {
    expect(() => gameRequestHref("")).toThrow("Enter a game name.");
    expect(() => gameRequestHref("  ")).toThrow("Enter a game name.");
  });
  it("includes optional games in a booking without changing its price", () => {
    const text = new URL(bookingDetailsHref({ rateId: "half", name: "Alex", day: "2027-01-02", time: "15:30", players: "2", gamesWanted: " Game A " })).searchParams.get("text");
    expect(text).toContain("Option: Half hour (UGX 5,000)");
    expect(text).toContain("Games wanted: Game A");
  });
});

describe("Sprint launch prerequisite", () => {
  it("keeps entries closed until every published rule is nonblank", () => {
    expect(canOpenSprintEntries(sprintRules)).toBe(false);
    const complete = { houseCut: "Owner supplied", lateArrivals: "Owner supplied", draws: "Owner supplied", disconnections: "Owner supplied" };
    expect(canOpenSprintEntries(complete)).toBe(true);
    for (const key of Object.keys(complete) as (keyof typeof complete)[]) expect(canOpenSprintEntries({ ...complete, [key]: " " })).toBe(false);
  });
  it("does not generate an entry request while rules are missing", () => {
    expect(bookingRequestHref({ rateId: "sprint", name: "Alex", day: "2027-01-02", time: "15:30", players: "2" })).toBe(sprintRulesHref);
    expect(new URL(sprintRulesHref).searchParams.get("text")).not.toContain("I want to enter");
  });
});