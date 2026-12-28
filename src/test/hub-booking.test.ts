import { describe, expect, it } from "vitest";
import {
  bookingHref,
  bookingDetailsHref,
  bookingRequestHref,
  houseCutRule,
  sprintRulesAgreementText,
  transferFeeRule,
  type BookingDetails,
} from "@/data/hub";

const message = (intent: "session" | "sprint", rateId?: string) =>
  new URL(bookingHref(intent, rateId)).searchParams.get("text");

describe("GameHaus booking intents", () => {
  it("prefills a session booking without a selected price", () => {
    expect(message("session")).toBe("I want to book a GameHaus session. Please send the day, time and location pin.");
  });
  it("includes the 1-hour option and UGX 10,000", () => {
    expect(message("session", "1h")).toBe("I want to book a GameHaus session 1 hour (UGX 10,000). Please send the day, time and location pin.");
  });
  it("includes the 2-hour option and UGX 15,000", () => {
    expect(message("session", "2h")).toBe("I want to book a GameHaus session 2 hours (UGX 15,000). Please send the day, time and location pin.");
  });
  it("includes the 3-hour option and UGX 25,000", () => {
    expect(message("session", "3h")).toBe("I want to book a GameHaus session 3 hours (UGX 25,000). Please send the day, time and location pin.");
  });
  it("prefills sprint entry with UGX 15,000, 14.5% cut and transfer fee terms", () => {
    expect(message("sprint", "sprint")).toBe(
      `I want to enter the GameHaus weekend sprint (UGX 15,000). ${houseCutRule} ${transferFeeRule} Please send the day, time and location pin.`,
    );
  });
});

describe("GameHaus booking panel messages", () => {
  const details: BookingDetails = { rateId: "1h", name: "  Alex & Jo  ", day: "2027-01-02", time: "15:30", players: "2" };
  it("includes the 1-hour rate, name, preferences, players and confirmation requirement", () => {
    const url = new URL(bookingDetailsHref(details));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/256789671833");
    expect(url.searchParams.get("text")).toBe([
      "I want to book a GameHaus session.",
      "Option: 1 hour (UGX 10,000)",
      "Name: Alex & Jo",
      "Preferred day: 2027-01-02",
      "Preferred time: 15:30",
      "Players: 2",
      "Please confirm availability, the day, time and location pin.",
      "I understand my slot is booked only once you confirm it on WhatsApp.",
    ].join("\n"));
  });
  it("includes the 2-hour and 3-hour options and prices", () => {
    expect(new URL(bookingDetailsHref({ ...details, rateId: "2h" })).searchParams.get("text")).toContain("Option: 2 hours (UGX 15,000)");
    expect(new URL(bookingDetailsHref({ ...details, rateId: "3h" })).searchParams.get("text")).toContain("Option: 3 hours (UGX 25,000)");
  });
  it("includes the sprint entry fee, 14.5% house cut rule and transfer fee rule without players", () => {
    const text = new URL(bookingDetailsHref({ ...details, rateId: "sprint", players: "99" })).searchParams.get("text");
    expect(text).toBe([
      "I want to enter the GameHaus weekend sprint.",
      "Option: Sprint entry (UGX 15,000)",
      "Name: Alex & Jo",
      "Preferred day: 2027-01-02",
      "Preferred time: 15:30",
      houseCutRule,
      transferFeeRule,
      "Please confirm availability, the day, time and location pin.",
      "I understand my slot is booked only once you confirm it on WhatsApp.",
    ].join("\n"));
    expect(text).not.toContain("Players:");
  });
  it("includes the sprint rules agreement line when confirmed and rejects unconfirmed sprint requests", () => {
    expect(() =>
      bookingRequestHref({ ...details, rateId: "sprint", sprintRulesAccepted: false }),
    ).toThrow(/sprint rules/i);
    const confirmedText = new URL(
      bookingRequestHref({ ...details, rateId: "sprint", sprintRulesAccepted: true }),
    ).searchParams.get("text");
    expect(confirmedText).toContain(sprintRulesAgreementText);
  });
});