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

  it("uses direct api.whatsapp.com/send with intact single-pass UTF-8 emoji encoding for all options", () => {
    for (const option of referralOptions) {
      const raw = referralWhatsAppHref(undefined, option.id);
      const url = new URL(raw);
      expect(url.origin).toBe("https://api.whatsapp.com");
      expect(url.pathname).toBe("/send/");
      expect(raw).not.toContain("%25F0");
      const decoded = url.searchParams.get("text") ?? "";
      expect(decoded).toContain(businessName);
      expect(decoded).toContain("https://game-haus.vercel.app");
      expect(decoded).not.toContain("\uFFFD");
    }
    const challengeRaw = referralWhatsAppHref(undefined, "challenge");
    expect(challengeRaw).toContain("%F0%9F%8E%AE");
    expect(challengeRaw).toContain("%F0%9F%8F%86");
    expect(challengeRaw).toContain("%F0%9F%91%89");
    const crewRaw = referralWhatsAppHref(undefined, "crew");
    expect(crewRaw).toContain("%F0%9F%91%80");
    expect(new URL(crewRaw).searchParams.get("text")).toMatch(/bragging rights/i);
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
