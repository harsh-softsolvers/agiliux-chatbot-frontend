import { NextRequest } from "next/server";
import { withApiLogger } from "@/lib/api-logger-middleware";

async function handler(request: NextRequest) {
  return new Response('Hello, this is the API route response!', {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
}

export const GET = withApiLogger(handler, { routeName: "api-root" });