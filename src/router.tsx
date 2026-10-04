import { QueryClient } from "@tanstack/react-query";
import { createRouter, stringifySearchWith } from "@tanstack/react-router";
import { stringifySearchValue } from "./lib/explore-search";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Lists read as `region=India,Free` instead of a URL-encoded JSON array.
    stringifySearch: stringifySearchWith(stringifySearchValue),
  });

  return router;
};
