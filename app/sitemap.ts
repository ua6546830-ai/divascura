import type { MetadataRoute } from "next";

const paths = ["", "/demo", "/patient", "/caregiver", "/doctor", "/assistant", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: `https://divascura.vercel.app${path}` }));
}
