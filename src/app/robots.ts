import type { MetadataRoute } from "next";
import { SITE_URL } from "@/site";

/** Everything is open to search engines except the form's mailbox. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
