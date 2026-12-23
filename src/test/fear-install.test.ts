import { describe, expect, it } from "vitest";
import { Route } from "@/routes/index";

describe("legacy Paer Haus Hub installation query", () => {
  const validate = Route.options.validateSearch;
  if (typeof validate !== "function") throw new Error("Missing install query validation");

  it("preserves numeric install=1 parsed from a URL", () => {
    expect(validate({ install: 1, platform: "ios" })).toEqual({ install: "1", platform: "ios" });
  });

  it("preserves boolean install=true parsed from a URL", () => {
    expect(validate({ install: true, platform: "ios" })).toEqual({ install: "true", platform: "ios" });
  });

  it("does not add an install request for a plain homepage", () => {
    expect(validate({})).toEqual({});
  });
});
