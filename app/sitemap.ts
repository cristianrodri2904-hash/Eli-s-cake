import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/tienda", "/promociones"].map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly", priority: p ? 0.8 : 1 }));
}
