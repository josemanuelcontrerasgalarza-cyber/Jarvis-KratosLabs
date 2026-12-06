import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "J.A.R.V.I.S. · KratosLabs",
    short_name: "Jarvis",
    description: "Tu asistente personal de IA con Mistral Large 4.",
    start_url: "/",
    display: "standalone",
    background_color: "#03070d",
    theme_color: "#03070d",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
