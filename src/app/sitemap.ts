import type { MetadataRoute } from "next";
import { PUBLIC_NAV_ITEMS } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://yggdrasiltechnologies.com").replace(
    /\/$/,
    ""
  );
  const lastModified = new Date();

  return PUBLIC_NAV_ITEMS.map((item, idx) => ({
    url: item.href === "/" ? siteUrl : `${siteUrl}${item.href}`,
    lastModified,
    changeFrequency: item.href === "/" ? "daily" : "weekly",
    priority: idx === 0 ? 1.0 : 0.85,
  }));
}
