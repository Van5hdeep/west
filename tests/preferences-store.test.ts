import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_PREFS, htmlAttributes, parsePrefs } from "../src/lib/preferences-store";

describe("preferences", () => {
  it("returns the defaults for empty or garbage input", () => {
    assert.deepEqual(parsePrefs(undefined), DEFAULT_PREFS);
    assert.deepEqual(parsePrefs("nope"), DEFAULT_PREFS);
    assert.deepEqual(parsePrefs({}), DEFAULT_PREFS);
  });

  it("accepts older data that has no version", () => {
    const prefs = parsePrefs({ density: "compact", defaults: { region: "India" } });
    assert.equal(prefs.version, 1);
    assert.equal(prefs.density, "compact");
    assert.equal(prefs.defaults.region, "India");
    assert.equal(prefs.defaults.sort, "Closing Soon");
  });

  it("drops invalid values field by field", () => {
    const prefs = parsePrefs({
      density: "huge",
      textSize: "large",
      motion: "sometimes",
      landingAnimation: "yes",
      defaults: {
        region: "Mars",
        sort: "Newest",
        themes: ["AI / ML", "Basket weaving"],
        view: "cube",
      },
    });
    assert.equal(prefs.density, "comfortable");
    assert.equal(prefs.textSize, "large");
    assert.equal(prefs.motion, "system");
    assert.equal(prefs.landingAnimation, true);
    assert.equal(prefs.defaults.region, "Any");
    assert.equal(prefs.defaults.sort, "Newest");
    assert.deepEqual(prefs.defaults.themes, ["AI / ML"]);
    assert.equal(prefs.defaults.view, "grid");
  });

  it("round-trips through JSON", () => {
    const original = parsePrefs({
      density: "compact",
      textSize: "large",
      motion: "reduce",
      landingAnimation: false,
      defaults: { region: "Online", sort: "Biggest Prize", themes: ["Fintech"], view: "list" },
    });
    assert.deepEqual(parsePrefs(JSON.parse(JSON.stringify(original))), original);
  });

  it("maps preferences to html attributes, leaving motion unset for the system default", () => {
    assert.deepEqual(htmlAttributes(DEFAULT_PREFS), {
      density: "comfortable",
      text: "default",
      motion: null,
    });
    assert.equal(htmlAttributes(parsePrefs({ motion: "reduce" })).motion, "reduce");
  });
});
