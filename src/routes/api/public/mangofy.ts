import { createFileRoute } from "@tanstack/react-router";
import { mangofyPostback } from "@/lib/mangofy.server";

export const Route = createFileRoute("/api/public/mangofy")({
  server: { handlers: { POST: ({ request }) => mangofyPostback(request) } },
});