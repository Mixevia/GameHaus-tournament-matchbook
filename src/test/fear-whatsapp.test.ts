import { describe, expect, it } from "vitest";
import { whatsappHref } from "@/data/hub";

describe("FEAR WhatsApp booking", () => {
  it("targets the official booking number", () => {
    const url = new URL(whatsappHref("Book a FEAR slot"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/256789671833");
  });

  it("preserves the visitor's prefilled message", () => {
    const message = "A FEAR session & sprint?";
    expect(new URL(whatsappHref(message)).searchParams.get("text")).toBe(message);
  });
});