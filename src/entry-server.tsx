import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { AppRoutes } from "./App";

/** Renders one route to static HTML at build time, so crawlers and AI assistants can read the page without JavaScript. */
export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </StrictMode>
  );
}
export { ROUTE_META, NOT_FOUND_META, SITE_URL } from "./data/seo";
