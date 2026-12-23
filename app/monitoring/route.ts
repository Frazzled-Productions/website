// POST /monitoring: passes browser error reports to Sentry EU (logic in app/lib/sentry-tunnel.ts).
import { handleTunnel } from "../lib/sentry-tunnel";

export function POST(request: Request): Promise<Response> {
  return handleTunnel(request, process.env.NEXT_PUBLIC_SENTRY_DSN);
}
