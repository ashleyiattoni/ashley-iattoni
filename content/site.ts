import type { Metadata } from "next";

/**
 * Public URL of the site. Set NEXT_PUBLIC_SITE_URL once a custom domain exists; on Vercel the production
 * domain is picked up automatically, and local builds fall back to localhost.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const site = {
  url: siteUrl,
  name: "Ashley Iattoni",
  title: "Ashley Iattoni | Product Designer",
  description:
    "Ashley Iattoni is a multidisciplinary product designer studying Cognitive Science and Data Science at UC Berkeley.",
  email: "aiattoni@berkeley.edu",
  linkedin: "https://www.linkedin.com/in/ashley-iattoni",
  resume: "/Ashley-Iattoni-Resume.pdf",
} as const;

/** Title, description and social-card text for a page, so search results and link previews match. */
export function pageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { title: `${title} | ${site.name}`, description, type: "article" },
    twitter: { title: `${title} | ${site.name}`, description },
  };
}
