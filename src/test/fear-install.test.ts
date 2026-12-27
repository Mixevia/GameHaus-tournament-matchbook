import { describe, expect, it } from "vitest";
import { Route } from "@/routes/index";
import { installCaptureScript, installInstructions } from "@/lib/install";

describe("GameHaus installation", () => {
  const validate = Route.options.validateSearch;
  if (typeof validate !== "function") throw new Error("Missing search validation");
  it("ignores the retired installation query without redirecting", () => {
    expect(validate({ install: 1, platform: "ios" })).toEqual({});
    expect(Route.options.beforeLoad).toBeUndefined();
  });
  it("keeps bracket navigation query values", () => {
    expect(validate({ format: "elim", round: "semis" })).toEqual({ format: "elim", round: "semis" });
  });
  it("gives iPhone and desktop-mode iPad Share instructions", () => {
    expect(installInstructions("iPhone", 1)).toContain("Share, then Add to Home Screen");
    expect(installInstructions("Macintosh", 5)).toContain("Share, then Add to Home Screen");
  });
  it("gives Android browser-menu instructions", () => {
    expect(installInstructions("Android", 1)).toContain("browser menu");
  });
  it("retains an early prompt and clears it after installation", () => {
    const listeners: Record<string, (event: Event) => void> = {};
    const browser: { gameHausInstallPrompt?: Event; addEventListener: (name: string, listener: (event: Event) => void) => void; dispatchEvent: () => void } = {
      addEventListener: (name, listener) => { listeners[name] = listener; }, dispatchEvent: () => {},
    };
    new Function("window", installCaptureScript)(browser);
    const prompt = new Event("beforeinstallprompt", { cancelable: true });
    listeners["beforeinstallprompt"]!(prompt);
    expect(prompt.defaultPrevented).toBe(true);
    expect(browser.gameHausInstallPrompt).toBe(prompt);
    listeners["appinstalled"]!(new Event("appinstalled"));
    expect(browser.gameHausInstallPrompt).toBeUndefined();
  });
});
