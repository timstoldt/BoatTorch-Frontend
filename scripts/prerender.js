// prerender.js
// Runs after `react-scripts build`. Saves each page as finished HTML so search
// engines and AI tools that don't run JavaScript still see the content. Also
// adds business and FAQ data for search, a sitemap and robots.txt.
//
// Visitors get the same site: the React app starts as usual and takes over.

const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const root = path.join(__dirname, "..");
const buildDir = path.join(root, "build");

// Same REACT_APP_* values the app was built with (.env, overridden by the environment).
function loadEnv() {
  const env = {};
  const file = path.join(root, ".env");
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*(REACT_APP_[A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith("REACT_APP_")) env[k] = v;
  }
  return env;
}

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

function setMeta(html, attr, name, content) {
  const re = new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`);
  return re.test(html) ? html.replace(re, `$1${escapeHtml(content)}$2`) : html;
}

async function main() {
  const env = loadEnv();
  const siteUrl = (env.REACT_APP_URL || "").replace(/\/+$/, "");

  const define = { "process.env.NODE_ENV": '"production"' };
  for (const [k, v] of Object.entries(env)) define[`process.env.${k}`] = JSON.stringify(v);

  const bundle = path.join(buildDir, ".prerender.js");
  await esbuild.build({
    entryPoints: [path.join(__dirname, "prerender-entry.js")],
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node18",
    jsx: "automatic",
    loader: { ".js": "jsx", ".css": "empty" },
    define,
    outfile: bundle,
    logLevel: "warning",
  });
  const app = require(bundle);
  fs.unlinkSync(bundle);

  const template = fs.readFileSync(path.join(buildDir, "index.html"), "utf8");
  const phone = String(env.REACT_APP_PHONE || "").replace(/\D/g, "");

  const business = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    name: "BoatTorch",
    legalName: "BoatTorch, LLC",
    description:
      "Family owned tritoon boat rentals on Torch Lake in Rapid City, Michigan. Open seasonally, typically May through September. Delivery available on multi-day rentals.",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/img/logo-192.png`,
    image: `${siteUrl}/img/hero-1200.jpg`,
    telephone: phone ? `+1-${phone.replace(/(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3")}` : undefined,
    email: env.REACT_APP_EMAIL || undefined,
    priceRange: "From $300 per day",
    address: {
      "@type": "PostalAddress",
      streetAddress: "6132 Crystal Beach Rd NW",
      addressLocality: "Rapid City",
      addressRegion: "MI",
      postalCode: "49676",
      addressCountry: "US",
    },
    areaServed: { "@type": "Place", name: "Torch Lake, Michigan" },
    makesOffer: app.boats.map((boat) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Product",
        name: `${boat.name} rental`,
        description: `Up to ${boat.capacity} passengers. ${boat.specs || ""}`.trim(),
      },
    })),
  };

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: app.faqs
      .filter((f) => f.body && !/terms and conditions/i.test(f.title))
      .map((f) => ({
        "@type": "Question",
        name: f.title,
        acceptedAnswer: { "@type": "Answer", text: f.body },
      })),
  };

  for (const [route, meta] of Object.entries(app.pages)) {
    let html = template;
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
    html = setMeta(html, "name", "description", meta.description);
    html = setMeta(html, "property", "og:title", meta.title);
    html = setMeta(html, "property", "og:description", meta.description);

    const canonical = `${siteUrl}${route === "/" ? "/" : route}`;
    let head = `<link rel="canonical" href="${escapeHtml(canonical)}"/>`;
    head += jsonLd(business);
    if (route === "/faq") head += jsonLd(faqPage);
    html = html.replace("</head>", `${head}</head>`);

    html = html.replace('<div id="root"></div>', `<div id="root">${app.render(route)}</div>`);

    const out = route === "/" ? "index.html" : `${route.slice(1)}.html`;
    fs.writeFileSync(path.join(buildDir, out), html);
    console.log(`Pre-rendered ${route} -> build/${out}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.keys(app.pages)
    .map((route) => `  <url><loc>${siteUrl}${route}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n");
  fs.writeFileSync(
    path.join(buildDir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
  fs.writeFileSync(
    path.join(buildDir, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
  );
  console.log("Wrote build/sitemap.xml and build/robots.txt");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
