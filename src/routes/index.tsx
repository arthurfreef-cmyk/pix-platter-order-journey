import { createFileRoute } from "@tanstack/react-router";
import { htmlResponse } from "@/lib/mirror";

export const Route = createFileRoute("/")({
  server: { handlers: { GET: ({ request }) => htmlResponse(new URL(request.url).pathname) } },
  head: () => ({
    meta: [
      { title: "99 Food — Peça sua comida favorita" },
      { name: "description", content: "Peça comida dos melhores restaurantes com entrega rápida." },
      { property: "og:title", content: "99 Food — Peça sua comida favorita" },
      { property: "og:description", content: "Peça comida dos melhores restaurantes com entrega rápida." },
    ],
  }),
  component: () => null,
});
