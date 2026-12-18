import type { MetadataRoute } from "next";
import { CURATED_DOCUMENTS } from "@/data/documents";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/archive",
    "/reference",
    ...CURATED_DOCUMENTS.map(({ id }) => `/doc/${id}`),
  ];
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
