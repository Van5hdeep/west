import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ADAPTERS } from "../src/server/ingestion/adapters";
import { imageUrl } from "../src/server/ingestion/html";

describe("imageUrl", () => {
  it("accepts https, upgrades http and protocol-relative URLs", () => {
    assert.equal(imageUrl("https://cdn.example/a.png"), "https://cdn.example/a.png");
    assert.equal(imageUrl("http://cdn.example/a.png"), "https://cdn.example/a.png");
    assert.equal(imageUrl("//cdn.example/a.png"), "https://cdn.example/a.png");
  });
  it("resolves paths only when a base is given", () => {
    assert.equal(imageUrl("/a.png"), undefined);
    assert.equal(imageUrl("/a.png", "https://site.example/x"), "https://site.example/a.png");
  });
  it("drops anything unsafe or empty", () => {
    for (const bad of [
      "javascript:alert(1)",
      "data:image/png;base64,AAA",
      "ftp://x/y.png",
      "",
      "  ",
      null,
      5,
    ]) {
      assert.equal(imageUrl(bad), undefined, String(bad));
    }
  });
});

describe("adapters capture the event image", () => {
  it("devpost: upgrades the 200px square to the larger rendition", () => {
    const body = JSON.stringify({
      hackathons: [
        {
          title: "Respawn",
          url: "https://respawn.devpost.com/",
          open_state: "open",
          submission_period_dates: "Oct 01 - 20, 2026",
          displayed_location: { icon: "globe", location: "Online" },
          thumbnail_url:
            "//d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/173/047/datas/medium_square.png",
        },
      ],
    });
    const [event] = ADAPTERS["devpost-api"](body, "https://devpost.com/hackathons");
    assert.equal(
      event?.image,
      "https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/173/047/datas/large.png",
    );
  });

  it("devfolio: uses cover_img", () => {
    const body = JSON.stringify({
      hits: {
        hits: [
          {
            _source: { name: "Hack", slug: "hack", cover_img: "https://assets.devfolio.co/c.png" },
          },
        ],
      },
    });
    const [event] = ADAPTERS["devfolio-api"](body, "https://devfolio.co/hackathons");
    assert.equal(event?.image, "https://assets.devfolio.co/c.png");
  });

  it("unstop: uses the logo", () => {
    const body = JSON.stringify({
      data: {
        data: [
          {
            title: "Vortexa",
            seo_url: "hackathons/vortexa-1",
            logoUrl2: "https://d8it4huxumps7.cloudfront.net/uploads/images/150x150/x.jpeg",
          },
        ],
      },
    });
    const [event] = ADAPTERS["unstop-api"](body, "https://unstop.com/hackathons");
    assert.equal(
      event?.image,
      "https://d8it4huxumps7.cloudfront.net/uploads/images/150x150/x.jpeg",
    );
  });

  it("hackerearth: prefers the cover, falls back to the thumbnail", () => {
    const row = (extra: object) => ({
      title: "HE",
      url: "https://www.hackerearth.com/challenges/hackathon/he/",
      description: "d",
      end_utc_tz: "2026-12-01 00:00:00",
      ...extra,
    });
    const body = JSON.stringify({
      response: [
        row({
          cover_image: "https://m.hackerearth.com/c.jpg",
          thumbnail: "https://m.hackerearth.com/t.jpg",
        }),
      ],
    });
    const [event] = ADAPTERS["hackerearth-api"](body, "https://www.hackerearth.com/");
    assert.equal(event?.image, "https://m.hackerearth.com/c.jpg");
  });

  it("events without an image simply have none", () => {
    const body = JSON.stringify({
      hits: { hits: [{ _source: { name: "Hack", slug: "hack" } }] },
    });
    const [event] = ADAPTERS["devfolio-api"](body, "https://devfolio.co/hackathons");
    assert.equal(event?.image, undefined);
  });
});
