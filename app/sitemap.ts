import type { MetadataRoute } from "next";
import { ROUTES, sectionPath } from "@/lib/workspace";
import { siteOrigin } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  return ROUTES.flatMap((section) => {
    const languages = { "ar-EG": origin + sectionPath("ar", section), "en-EG": origin + sectionPath("en", section) };
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
