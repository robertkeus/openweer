import type { Config } from "@react-router/dev/config";

export default {
  // Keep the original URL so Markdown negotiation can skip router data requests.
  future: { v8_middleware: true, v8_passThroughRequests: true },
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: true,
} satisfies Config;
