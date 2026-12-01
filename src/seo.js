// seo.js
// Title and description for each page. Used in the browser tab and in the
// pre-rendered HTML that search engines and AI tools read.

export const pages = {
  "/": {
    title: "BoatTorch | Tritoon rentals on Torch Lake",
    description:
      "Premium tritoon rentals on beautiful Torch Lake, Michigan. Family owned. Delivery available on multi-day rentals.",
  },
  "/faq": {
    title: "Torch Lake boat rental FAQ | BoatTorch",
    description:
      "Answers about renting a tritoon on Torch Lake: our May to September season, booking, cancellations, licenses, pick-up times, gas, pets and tubing.",
  },
  "/contact": {
    title: "Contact BoatTorch | Torch Lake tritoon rentals",
    description:
      "Call, text or email BoatTorch about renting a tritoon on Torch Lake in Rapid City, Michigan.",
  },
  "/contract": {
    title: "Rental contract | BoatTorch",
    description: "The BoatTorch tritoon rental contract and terms and conditions.",
  },
};

export const pageFor = (pathname) => pages[pathname.replace(/\/+$/, "") || "/"] || pages["/"];
