import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://lilaetkaiou.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/shop", "/stories", "/game", "/game/tresor", "/game/course", "/Legal"];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));
}
