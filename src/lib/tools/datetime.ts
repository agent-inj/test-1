import { tool } from "ai";
import { z } from "zod";

export const getCurrentTimeTool = tool({
  description:
    "Get the current date and time. Optionally specify a timezone.",
  inputSchema: z.object({
    timezone: z
      .string()
      .optional()
      .describe(
        'IANA timezone name, e.g. "America/New_York". Defaults to UTC.',
      ),
  }),
  execute: async ({ timezone }) => {
    const now = new Date();
    const tz = timezone ?? "UTC";

    try {
      const formatted = now.toLocaleString("en-US", {
        timeZone: tz,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZoneName: "short",
      });

      return {
        timezone: tz,
        iso: now.toISOString(),
        formatted,
        unix: Math.floor(now.getTime() / 1000),
      };
    } catch {
      return {
        error: `Invalid timezone: ${tz}`,
        iso: now.toISOString(),
      };
    }
  },
});
