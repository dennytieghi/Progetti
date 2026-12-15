import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ClasseHub", short_name: "ClasseHub", lang: "it",
    start_url: "/", display: "standalone",
    background_color: "#ffffff", theme_color: "#3730a3",
    icons: [192, 512].map(size => ({
      src: `/classehub-${size}.png`, sizes: `${size}x${size}`, type: "image/png",
    })),
  };
}
