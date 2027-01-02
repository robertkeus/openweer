import { useWeatherTools } from "~/lib/webmcp/use-webmcp";

/** Shows nothing: it lets the AI agent in the browser ask for the weather. */
export function WebMcp() {
  useWeatherTools();
  return null;
}
