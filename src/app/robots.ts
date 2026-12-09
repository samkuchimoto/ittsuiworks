import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** The API stays out of crawls, except the public schemas that tell agents how to call it (9 Dec 2026). */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/api/v1/contact$", "/api/v1/model$", "/api/v1/dk$"], disallow: "/api/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
