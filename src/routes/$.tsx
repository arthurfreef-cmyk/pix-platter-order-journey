import { createFileRoute } from "@tanstack/react-router";
import { htmlResponse } from "@/lib/mirror";

export const Route = createFileRoute("/$")({
  server: { handlers: { GET: ({ request }) => htmlResponse(new URL(request.url).pathname) } },
  component: () => null,
});
