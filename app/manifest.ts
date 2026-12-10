import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Yuvraj Soni | Full Stack Web Developer & AI/ML Portfolio",
    short_name: "Yuvraj Soni",
    description:
      "Portfolio of Yuvraj Soni — Full Stack Web Developer & AI/ML Engineer at VIT Bhopal.",
    start_url: "/",
    display: "standalone",
    background_color: "#050509",
    theme_color: "#050509",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
