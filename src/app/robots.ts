import type { MetadataRoute } from "next";
import { SEO_SITE_URL } from "@/lib/seo";

const PRIVATE_PATHS = [
  "/account",
  "/admin",
  "/super-admin",
  "/auth",
  "/api",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/legal/confirm-deletion",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "GPTBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
          "Yandex",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${SEO_SITE_URL}/sitemap.xml`,
    host: SEO_SITE_URL,
  };
}
