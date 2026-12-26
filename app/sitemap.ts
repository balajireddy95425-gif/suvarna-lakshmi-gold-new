import type { MetadataRoute } from "next";
import { COLLECTIONS, listDocuments } from "../db";
import type { BlogPostDocument } from "../db/schema";
import { AREAS, SERVICES } from "./lib/marketing-content";
import { SITE_URL } from "./lib/site-config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/services", "/areas", "/branches", "/blog", "/privacy", "/terms"];
  let posts: BlogPostDocument[] = [];
  try {
    posts = await listDocuments<BlogPostDocument>(COLLECTIONS.blogPosts, {
      filters: [{ field: "status", op: "==", value: "published" }],
      orderBy: { field: "updatedAt", direction: "desc" },
      limit: 500,
    });
  } catch (error) {
    console.error("Unable to add blog posts to sitemap:", error);
  }

  const now = new Date();
  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: now,
      changeFrequency: route === "" ? "daily" as const : route.startsWith("/services") || route.startsWith("/areas") ? "weekly" as const : "monthly" as const,
      priority: route === "" ? 1 : route.startsWith("/services/") || route.startsWith("/areas/") ? 0.8 : route === "/blog" ? 0.7 : 0.4,
    })),
    ...SERVICES.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: service.slug === "todays-gold-selling-rate" ? "daily" as const : "weekly" as const,
      priority: service.slug === "sell-gold-bengaluru" ? 0.95 : 0.8,
    })),
    ...AREAS.map((area) => ({
      url: `${SITE_URL}/areas/${area.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: area.isBranch ? 0.85 : 0.75,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
