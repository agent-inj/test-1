import { tool } from "ai";
import { z } from "zod";

type DuckDuckGoResult = {
  Abstract?: string;
  AbstractText?: string;
  AbstractURL?: string;
  Heading?: string;
  RelatedTopics?: Array<{
    Text?: string;
    FirstURL?: string;
  }>;
};

export const webSearchTool = tool({
  description:
    "Search the web for current information on a topic. Use for recent events, facts, or anything requiring up-to-date knowledge.",
  inputSchema: z.object({
    query: z.string().describe("The search query"),
  }),
  execute: async ({ query }) => {
    try {
      const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
      const response = await fetch(url, {
        headers: { "User-Agent": "AI-Agent/1.0" },
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        return { query, error: `Search failed with status ${response.status}` };
      }

      const data = (await response.json()) as DuckDuckGoResult;
      const relatedTopics = (data.RelatedTopics ?? [])
        .slice(0, 5)
        .map((topic) => topic.Text)
        .filter(Boolean);

      const abstract = data.AbstractText || data.Abstract;

      if (!abstract && relatedTopics.length === 0) {
        return {
          query,
          results: `No results found for "${query}". Try rephrasing your search.`,
        };
      }

      return {
        query,
        heading: data.Heading,
        abstract: abstract ?? null,
        source: data.AbstractURL ?? null,
        relatedTopics,
      };
    } catch (error) {
      return {
        query,
        error:
          error instanceof Error ? error.message : "Web search failed",
      };
    }
  },
});
