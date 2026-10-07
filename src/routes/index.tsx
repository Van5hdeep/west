import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "@/components/landing/LandingPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WEST — Every open hackathon, one index" },
      {
        name: "description",
        content:
          "WEST keeps one index of every open hackathon from platforms and company pages, merged and ordered by when registration closes.",
      },
      { property: "og:title", content: "WEST — Every open hackathon, one index" },
      {
        property: "og:description",
        content: "Open hackathons from across the web, closing soonest first.",
      },
    ],
    // The poster is the LCP image: start fetching it before the page script runs.
    links: [
      { rel: "preload", as: "image", href: "/globe/poster.webp", type: "image/webp" },
      { rel: "preload", as: "image", href: "/globe/earth-mask.webp", type: "image/webp" },
    ],
  }),
  component: LandingPage,
});
