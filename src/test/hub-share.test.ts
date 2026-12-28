import { describe, expect, it } from "vitest";
import {
  businessName,
  referralOptions,
  referralText,
  referralWhatsAppHref,
  socialHandles,
} from "@/data/hub";

describe("GameHaus referral sharing", () => {
  it("offers all three selectable share options with GameHaus and the canonical URL", () => {
    expect(referralOptions.map((o) => o.id)).toEqual(["challenge", "crew", "curiosity"]);
    for (const option of referralOptions) {
      const text = referralText("https://game-haus.vercel.app", option.id);
      expect(text).toContain(businessName);
      expect(text).toContain("https://game-haus.vercel.app");
    }
    expect(referralText(undefined, "challenge")).toMatch(/beat me/i);
    expect(referralText(undefined, "crew")).toMatch(/locking in/i);
    expect(referralText(undefined, "curiosity")).toMatch(/Zero mercy/i);
  });

  it("defaults to https://game-haus.vercel.app and encodes the selected option for WhatsApp", () => {
    const url = new URL(referralWhatsAppHref(undefined, "crew"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/");
    expect(url.searchParams.get("text")).toContain(businessName);
    expect(url.searchParams.get("text")).toContain("https://game-haus.vercel.app");
    expect(url.searchParams.get("text")).toMatch(/bragging rights/i);
  });

  it("lists social platforms with real WhatsApp link and no fake placeholder URLs", () => {
    expect(socialHandles.map((s) => s.id)).toEqual([
      "whatsapp",
      "instagram",
      "tiktok",
      "x",
      "youtube",
      "facebook",
    ]);
    const whatsapp = socialHandles.find((s) => s.id === "whatsapp");
    expect(whatsapp?.url).toContain("https://wa.me/256789671833");
    for (const social of socialHandles) {
      if (social.id !== "whatsapp") {
        expect(social.url).toBe("");
        expect(social.handle).toBe("");
      }
    }
  });
});
