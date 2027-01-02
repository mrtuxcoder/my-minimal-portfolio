import type { MetadataRoute } from "next";

const baseUrl = "https://www.mrtuxcoder.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
      images: [`${baseUrl}/images/guganraj-rengaraju.jpeg`],
    },
  ];
}