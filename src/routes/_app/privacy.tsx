import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — WEST" },
      {
        name: "description",
        content:
          "WEST needs a free account. Your list and settings are stored in your account; location and notification history stay on your device.",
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
        Using WEST needs a free account (Google or email). Your saved events, stars, preferences and
        recently viewed list are kept in that account, with a cached copy in this browser.
      </>
    ),
  },
  {
    title: "What your account stores",
    body: (
      <>
        WEST stores your name and email (and, with Google, your Google profile picture), your saved
        and starred hackathons with a small copy of each (title, link and closing date), your
        settings and theme, and your recently viewed list. They are kept in a Supabase database and
        are readable only by you: every row is locked to your account. Google sign-in shares only
        your name, email and picture with WEST, never your Google password. You can export all of
        it, or delete your account and everything in it, under Settings. Your location, notification
        history and sidebar state are never uploaded; they stay on your device.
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
