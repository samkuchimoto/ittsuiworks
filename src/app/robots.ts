import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * The API stays out of crawls, except what tells agents how to call it and what they can read freely (9 Dec 2026; the
 * OpenAPI file and the record since 16 Dec 2026): the schemas, the OpenAPI file and the record, all read-only and
 * cached. Endpoints that compute, register or validate stay disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/v1/contact$", "/api/v1/model$", "/api/v1/dk$", "/api/v1/impact$", "/api/v1/openapi.json$", "/api/v1/record$", "/api/v1/record/"],
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
