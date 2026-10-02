import { refreshIngestion } from "../src/server/ingestion/service";
import { databaseFromBindings } from "../src/server/ingestion/storage";

type ScheduledController = unknown;
type ExecutionContext = { waitUntil: (task: Promise<unknown>) => void };
type CrawlerEnvironment = {
  EVENTS_DB?: unknown;
  CRAWL_TRIGGER_TOKEN?: string | undefined;
};

/**
 * A small, dedicated Worker that writes to the same D1 database as the app.
 * Keep this separate from the Lovable/Nitro app output: that output owns fetch
 * handling and does not expose application-defined scheduled handlers.
 */
export default {
  async scheduled(
    _controller: ScheduledController,
    env: CrawlerEnvironment,
    ctx: ExecutionContext,
  ) {
    ctx.waitUntil(refreshIngestion({ database: databaseFromBindings(env) }));
  },

  /**
   * Allows an operator to start a crawl immediately after deploy. This route is
   * intentionally unavailable until a secret token has been configured.
   */
  async fetch(request: Request, env: CrawlerEnvironment) {
    const url = new URL(request.url);
    const authorized =
      env.CRAWL_TRIGGER_TOKEN &&
      request.headers.get("authorization") === `Bearer ${env.CRAWL_TRIGGER_TOKEN}`;
    if (request.method !== "POST" || url.pathname !== "/crawl" || !authorized) {
      return new Response("Not found", { status: 404 });
    }

    const snapshot = await refreshIngestion({ database: databaseFromBindings(env) });
    return Response.json({
      indexed: snapshot.stats.indexed,
      state: snapshot.stats.state,
      sources: snapshot.sources.map(({ name, state, discovered }) => ({ name, state, discovered })),
    });
  },
};
