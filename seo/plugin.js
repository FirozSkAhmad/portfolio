// Build-time SEO for the portfolio. Everything here is generated from
// src/data/profile.js, so search results always match what the site shows:
// - <head> tags: title, description, canonical, Open Graph, Twitter card
// - JSON-LD structured data (WebSite, ProfilePage, Person)
// - a plain HTML version of the page inside #root, for crawlers that don't
//   run JavaScript (React replaces it as soon as the app starts)
// - robots.txt, sitemap.xml and site.webmanifest
import {
  about,
  caseStudies,
  duration,
  education,
  experience,
  moreWork,
  profile,
  projects,
  skills,
} from "../src/data/profile.js";

export const SITE_URL = "https://firozshaik.in";

const TITLE = `${profile.firstName} ${profile.lastName} (${profile.fullName}) | ${profile.role}`;
const DESCRIPTION =
  `${profile.firstName} ${profile.lastName} (${profile.fullName}), software developer from India ` +
  "building full applications with Node.js, React and MongoDB: FuelGenie, DressCode and MAC.";
const OG_IMAGE = `${SITE_URL}/og-image.png`;
const PHOTO = `${SITE_URL}/firoz-shaik.png`;
const links = {
  linkedin: `https://www.${profile.contact.linkedin}/`, // LinkedIn's canonical form
  github: `https://${profile.contact.github}`,
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function headTags() {
  const tags = [
    `<title>${esc(TITLE)}</title>`,
    `<meta name="description" content="${esc(DESCRIPTION)}" />`,
    `<meta name="author" content="${esc(profile.fullName)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${SITE_URL}/" />`,
    `<link rel="me" href="${links.linkedin}" />`,
    `<link rel="me" href="${links.github}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:site_name" content="${esc(profile.firstName)} ${esc(profile.lastName)}" />`,
    `<meta property="og:title" content="${esc(TITLE)}" />`,
    `<meta property="og:description" content="${esc(DESCRIPTION)}" />`,
    `<meta property="og:url" content="${SITE_URL}/" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(profile.fullName)}, ${esc(profile.role)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="profile:first_name" content="Firoz Ahmad" />`,
    `<meta property="profile:last_name" content="Shaik" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(TITLE)}" />`,
    `<meta name="twitter:description" content="${esc(DESCRIPTION)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">${JSON.stringify(structuredData())}</script>`,
  ];
  return tags.join("\n    ");
}

function structuredData() {
  const person = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: profile.fullName,
    alternateName: [`${profile.firstName} ${profile.lastName}`, "Firoz Ahmad Shaik", "Firoz"],
    givenName: "Firoz Ahmad",
    familyName: "Shaik",
    jobTitle: profile.role,
    hasOccupation: { "@type": "Occupation", name: profile.role },
    description: profile.intro,
    url: `${SITE_URL}/`,
    image: PHOTO,
    email: `mailto:${profile.contact.email}`,
    sameAs: [links.linkedin, links.github],
    knowsAbout: skills,
    alumniOf: education
      .filter((e) => e.place)
      .map((e) => ({ "@type": e.place.includes("College") ? "CollegeOrUniversity" : "Organization", name: e.place })),
    address: { "@type": "PostalAddress", addressCountry: "IN" },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: `${profile.firstName} ${profile.lastName}`,
        alternateName: [profile.fullName, "firozshaik.in"],
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: `${SITE_URL}/`,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/#person` },
        primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE, width: 1200, height: 630 },
        dateModified: new Date().toISOString(),
      },
      person,
    ],
  };
}

// Same content as the React page, as plain semantic HTML.
function crawlableContent() {
  const li = (items) => items.map((i) => `<li>${i}</li>`).join("");
  return `<div class="seo-fallback">
      <header>
        <img src="/firoz-shaik.png" alt="${esc(profile.fullName)}" width="160" height="160" />
        <p>${esc(profile.role)}</p>
        <h1>${esc(profile.firstName)} ${esc(profile.lastName)} <small>(${esc(profile.fullName)})</small></h1>
        <p>${esc(profile.intro)}</p>
        <p>Based in ${esc(profile.location)}.</p>
      </header>
      <section>
        <h2>Selected projects</h2>
        ${projects
          .map((p) => `<article><h3>${esc(p.title)}: ${esc(p.kind)}</h3><p>${esc(p.summary)}</p></article>`)
          .join("")}
        <h3>More work</h3>
        <ul>${li(moreWork.map((w) => `<strong>${esc(w.title)}</strong>: ${esc(w.note)}`))}</ul>
      </section>
      <section>
        <h2>Inside FuelGenie</h2>
        <ul>${li(caseStudies.map((c) => `<strong>${esc(c.title)}</strong> (${esc(c.area)}): ${esc(c.body)}`))}</ul>
      </section>
      <section>
        <h2>About</h2>
        <p>${esc(about.heading)}</p>
        ${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      </section>
      <section>
        <h2>Experience</h2>
        ${experience
          .map(
            (job) =>
              `<article><h3>${esc(job.company)} (${duration(job.from, job.to)})</h3><p>${job.roles
                .map((r) => esc(r.title) + (r.from ? ` (${duration(r.from, r.to)})` : ""))
                .join(", ")}</p><ul>${li(job.points.map(esc))}</ul></article>`
          )
          .join("")}
      </section>
      <section>
        <h2>Education</h2>
        <ul>${li(education.map((e) => `${esc(e.title)}, ${esc(e.place)} (${duration(e.from, e.to)})`))}</ul>
        <h2>Skills</h2>
        <ul>${li(skills.map(esc))}</ul>
      </section>
      <section>
        <h2>Contact</h2>
        <ul>
          <li><a href="mailto:${esc(profile.contact.email)}">${esc(profile.contact.email)}</a></li>
          <li><a href="${links.linkedin}">LinkedIn</a></li>
          <li><a href="${links.github}">GitHub</a></li>
        </ul>
      </section>
    </div>`;
}

function sitemap() {
  const today = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <image:image><image:loc>${PHOTO}</image:loc></image:image>
  </url>
</urlset>
`;
}

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

const manifest = JSON.stringify(
  {
    name: `${profile.firstName} ${profile.lastName} | ${profile.role}`,
    short_name: profile.firstName,
    start_url: "/",
    display: "standalone",
    background_color: "#080606",
    theme_color: "#080606",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
  null,
  2
);

export default function seo() {
  return {
    name: "portfolio-seo",
    transformIndexHtml(html) {
      return html.replace("<!--seo-head-->", headTags()).replace("<!--seo-content-->", crawlableContent());
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
      this.emitFile({ type: "asset", fileName: "site.webmanifest", source: manifest });
    },
  };
}
