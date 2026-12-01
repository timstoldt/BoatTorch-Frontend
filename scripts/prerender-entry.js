// Bundled by scripts/prerender.js to render each page to HTML in Node.

import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppContent } from "../src/App";
import { pages } from "../src/seo";
import faqs from "../src/data/faqs";
import boats from "../src/data/boats";

export { pages, faqs, boats };

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <AppContent />
    </StaticRouter>
  );
}
