# AI Agent

An autonomous AI agent built with Next.js and the Vercel AI SDK. The agent can reason, call tools, and stream responses in a ChatGPT-style interface.

## Features

- **Autonomous agent loop** — Uses `ToolLoopAgent` to reason and call tools in multiple steps
- **Built-in tools**:
  - `calculator` — Evaluate math expressions
  - `getCurrentTime` — Get current date/time in any timezone
  - `webSearch` — Search the web via DuckDuckGo
- **Streaming UI** — Real-time response streaming with tool call visualization
- **Dark mode** — Toggle between light and dark themes

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- [Vercel AI SDK](https://ai-sdk.dev/) (`ToolLoopAgent`, `createAgentUIStreamResponse`)
- [OpenAI](https://openai.com/) via `@ai-sdk/openai`
- TypeScript + Tailwind CSS

## Project Structure

```text
src/
  app/
    api/agent/route.ts    # Agent streaming endpoint
    page.tsx              # Chat UI
  components/
    ToolInvocation.tsx    # Tool call visualization
  lib/
    agent/
      index.ts            # ToolLoopAgent definition
      prompts.ts          # System prompt
    tools/
      calculator.ts       # Math evaluation tool
      datetime.ts         # Current time tool
      web-search.ts       # Web search tool
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp .env.example .env.local
```

Required:

- `OPENAI_API_KEY` — Your OpenAI API key

Optional:

- `OPENAI_MODEL` — Defaults to `gpt-4o-mini`

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage Examples

Try asking the agent:

- "What is 15% of 2,400?"
- "What time is it in Tokyo right now?"
- "Search for the latest news about AI agents"

The agent will automatically decide which tools to use and show you each tool call in the chat.

## Build

```bash
npm run build
npm run start
```

## Deployment

Deploy to [Vercel](https://vercel.com) or any Node.js host. Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) in your environment variables.
