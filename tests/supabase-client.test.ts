import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getSupabase, isSupabaseConfigured } from "../src/integrations/supabase/client";

describe("supabase client factory", () => {
  it("returns null outside the browser", () => {
    assert.equal(getSupabase(), null);
  });

  it("reports whether env values exist without throwing", () => {
    assert.equal(typeof isSupabaseConfigured, "boolean");
  });
});
