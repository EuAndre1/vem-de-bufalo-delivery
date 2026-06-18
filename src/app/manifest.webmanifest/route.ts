import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "Vem de Búfalo",
    short_name: "Vem de Búfalo",
    description: "Delivery local para Soure e Salvaterra.",
    start_url: "/delivery",
    display: "standalone",
    background_color: "#FFF8F0",
    theme_color: "#E85D04",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable",
      },
    ],
  });
}
