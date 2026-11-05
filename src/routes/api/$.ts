import { createFileRoute } from "@tanstack/react-router";
import { proxyApi } from "@/lib/mirror";

// Checkout endpoints (criar-pix, status, meta-event, broadcast) forwarded to the original backend.
export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: ({ request }) => proxyApi(request),
      POST: ({ request }) => proxyApi(request),
    },
  },
});
