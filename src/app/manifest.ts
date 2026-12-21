import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jupiter Public School — Portal",
    short_name: "Jupiter School",
    description:
      "Read • Lead • Succeed — Jupiter Public School Management & Parent Portal, Hindaun City",
    start_url: "/",
    display: "standalone",
    background_color: "#fffdf9",
    theme_color: "#991b1b",
    icons: [
      {
        src: "/logo.jpg",
        sizes: "192x192",
        type: "image/jpeg",
      },
      {
        src: "/logo.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}
