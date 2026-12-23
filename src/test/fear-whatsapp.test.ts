import { describe, expect, it } from "vitest";
import { whatsappHref } from "@/data/hub";

describe("Paer Haus Hub WhatsApp booking", () => {
  it("targets the official booking number", () => {
    const url = new URL(whatsappHref("Book a Paer Haus Hub slot"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/256789671833");
  });

  it("preserves the visitor's prefilled message", () => {
    const message = "A Paer Haus Hub session & sprint?";
    expect(new URL(whatsappHref(message)).searchParams.get("text")).toBe(message);
  });
});