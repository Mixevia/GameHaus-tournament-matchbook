import { describe, expect, it } from "vitest";
import { bookingHref, bookingDetailsHref, type BookingDetails } from "@/data/hub";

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

describe("GameHaus booking panel messages", () => {
  const details: BookingDetails = { rateId: "half", name: "  Alex & Jo  ", day: "2027-01-02", time: "15:30", players: "2" };
  it("includes the half-hour rate, name, preferences, players and confirmation requirement", () => {
    const url = new URL(bookingDetailsHref(details));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/256789671833");
    expect(url.searchParams.get("text")).toBe([
      "I want to book a GameHaus session.",
      "Option: Half hour (UGX 5,000)",
      "Name: Alex & Jo",
      "Preferred day: 2027-01-02",
      "Preferred time: 15:30",
      "Players: 2",
      "Please confirm availability, the day, time and location pin.",
      "I understand my slot is booked only once you confirm it on WhatsApp.",
    ].join("\n"));
  });
  it("includes the full-hour option and price", () => {
    expect(new URL(bookingDetailsHref({ ...details, rateId: "hour" })).searchParams.get("text")).toContain("Option: Full hour (UGX 10,000)");
  });
  it("includes the sprint entry fee and exact house cut rule without players", () => {
    const text = new URL(bookingDetailsHref({ ...details, rateId: "sprint", players: "99" })).searchParams.get("text");
    expect(text).toBe([
      "I want to enter the GameHaus weekend sprint.",
      "Option: Sprint entry (UGX 10,000)",
      "Name: Alex & Jo",
      "Preferred day: 2027-01-02",
      "Preferred time: 15:30",
      "Entry money, minus a house cut announced before the first match, is paid to the winners the same day.",
      "Please confirm availability, the day, time and location pin.",
      "I understand my slot is booked only once you confirm it on WhatsApp.",
    ].join("\n"));
    expect(text).not.toContain("Players:");
  });
});