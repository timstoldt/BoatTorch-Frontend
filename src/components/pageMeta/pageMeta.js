// pageMeta.js
// Keeps the browser tab title and description in step with the current page.

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageFor } from "../../seo";

const PageMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = pageFor(pathname);
    document.title = page.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", page.description);
  }, [pathname]);

  return null;
};

export default PageMeta;
