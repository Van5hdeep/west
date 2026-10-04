import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/shell/ComingSoon";
import { SOON_FEATURES } from "@/components/shell/nav-config";

export const Route = createFileRoute("/_app/soon/$feature")({
  head: ({ params }) => ({
    meta: [{ title: `${SOON_FEATURES[params.feature]?.title ?? "Coming soon"} — WEST` }],
  }),
  component: SoonPage,
});

function SoonPage() {
  const { feature } = Route.useParams();
  return <ComingSoon feature={feature} />;
}
