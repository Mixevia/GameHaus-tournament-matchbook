import { describe, expect, it } from "vitest";
import { bookingHref } from "@/data/hub";

const message = (intent: "session" | "sprint", rateId?: string) =>
  new URL(bookingHref(intent, rateId)).searchParams.get("text");

describe("GameHaus booking intents", () => {
  it("prefills a session booking without a selected price", () => {
    expect(message("session")).toBe("I want to book a GameHaus session. Please send the day, time and location pin.");
  });
  it("includes the half-hour option and UGX 5,000", () => {
    expect(message("session", "half")).toBe("I want to book a GameHaus session half hour (UGX 5,000). Please send the day, time and location pin.");
  });
  it("includes the full-hour option and UGX 10,000", () => {
    expect(message("session", "hour")).toBe("I want to book a GameHaus session full hour (UGX 10,000). Please send the day, time and location pin.");
  });
  it("prefills sprint entry with UGX 10,000 and asks for the house cut", () => {
    expect(message("sprint", "sprint")).toBe("I want to enter the GameHaus weekend sprint (UGX 10,000). Please send the day, time, location pin and house cut details.");
  });
});