import { published, site } from "@/data/site";

export default function sitemap() {
  return ["", "/projects", "/services", "/about", "/contact", ...published.map((p) => `/projects/${p.slug}`)].map((path) => ({ url: site + path }));
}
