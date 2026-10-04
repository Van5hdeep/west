import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "@/components/landing/LandingPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WEST — Find your next opportunity" },
      {
        name: "description",
        content:
          "WEST is a calmer way to discover open hackathons, developer events, competitions and open-source programs.",
      },
      { property: "og:title", content: "WEST — Find your next opportunity" },
      {
        property: "og:description",
        content: "Open registrations, in one focused opportunity index.",
      },
    ],
  }),
  component: LandingPage,
});
