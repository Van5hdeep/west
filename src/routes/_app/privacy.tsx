import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — WEST" },
      {
        name: "description",
        content:
          "WEST has no accounts. Saved hackathons, preferences and history stay in your browser.",
      },
      { property: "og:title", content: "Privacy — WEST" },
      {
        property: "og:description",
        content: "What WEST stores, where, and how to remove it.",
      },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Your data",
    body: (
      <>
        WEST has no accounts. Your saved events, preferences and recently viewed list live only in
        this browser. Clearing your browser data removes them. Nothing about them is sent to a
        server.
      </>
    ),
  },
  {
    title: "Location",
    body: (
      <>
        Your location is used only when you press “Use my location”. We send the coordinates to
        OpenStreetMap to find your city and don't store them.
      </>
    ),
  },
  {
    title: "The listings",
    body: (
      <>
        WEST indexes publicly available listing pages and APIs. It does not read private, gated or
        login-protected content, respects robots.txt when it discovers pages on the open web, and
        always links back to the original source.
      </>
    ),
  },
  {
    title: "Removal requests",
    body: (
      <>
        Source owners can ask for a listing to be removed at{" "}
        <a href="mailto:hello@west.dev" className="text-signal underline underline-offset-4">
          hello@west.dev
        </a>
        .
      </>
    ),
  },
  {
    title: "Your controls",
    body: (
      <>
        Export everything WEST keeps, or clear it, under{" "}
        <Link
          to="/settings"
          search={{ tab: "privacy" }}
          className="text-signal underline underline-offset-4"
        >
          Settings → Privacy &amp; data
        </Link>
        .
      </>
    ),
  },
];

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.05] tracking-[-0.03em]">
        Privacy
      </h1>
      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-[20px] font-normal tracking-[-0.02em]">
              {section.title}
            </h2>
            <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
