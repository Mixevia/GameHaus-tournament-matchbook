import { afterEach, describe, expect, it, vi } from "vitest";
import { pressBookingOption } from "@/hooks/use-gamehaus-motion";

const motion = vi.hoisted(() => ({ animate: vi.fn(), remove: vi.fn() }));
vi.mock("animejs", () => ({ animate: motion.animate, utils: { remove: motion.remove } }));
afterEach(() => { vi.restoreAllMocks(); vi.clearAllMocks(); document.body.replaceChildren(); });
describe("booking option motion respects visitor preferences", () => {
  it("never runs an animation when reduced motion is requested", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const label = document.createElement("label"); document.body.append(label);
    await pressBookingOption(label);
    expect(motion.animate).not.toHaveBeenCalled();
  });
  it("runs a brief single response for a selected connected option", async () => {
    const label = document.createElement("label"); document.body.append(label);
    await pressBookingOption(label);
    expect(motion.animate).toHaveBeenCalledOnce();
    expect(motion.animate).toHaveBeenCalledWith(label, expect.objectContaining({ duration: 180 }));
  });
  it("does not animate a selection removed while the library loads", async () => {
    await pressBookingOption(document.createElement("label"));
    expect(motion.animate).not.toHaveBeenCalled();
  });
});
