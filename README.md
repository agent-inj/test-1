# ChatGPT-Style Web App (Next.js + OpenAI)

This project is a ChatGPT-style assistant built with:

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- OpenAI API (streaming responses)

## Features

- Chat interface with message bubbles
- Conversation history sidebar (persisted to localStorage)
- Dark mode toggle (persisted to localStorage)
- Streaming responses from OpenAI
- Mobile-responsive layout with collapsible sidebar

## Project Structure

```text
src/
  app/
    api/chat/route.ts     # OpenAI streaming endpoint
    globals.css           # Theme variables + global styles
    layout.tsx            # App metadata/layout
    page.tsx              # Chat UI and client logic
```

## Environment Variables

Copy the example file and fill in your key:

```bash
cp .env.example .env.local
```

Required values:

- `OPENAI_API_KEY`: your OpenAI API key
- `OPENAI_MODEL` (optional): defaults to `gpt-4.1-mini`

## Local Development

Install dependencies and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build for Production

```bash
npm run build
npm run start
```

## Deployment Steps

### Option 1: Vercel (recommended)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repo in Vercel.
3. Set environment variables in Vercel Project Settings:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` (optional)
4. Deploy.
5. Every push to your production branch triggers a new deployment.

### Option 2: Docker / Self-Hosted Node.js

1. Build the app:
   ```bash
   npm install
   npm run build
   ```
2. Set environment variables in your host/container:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` (optional)
3. Start the server:
   ```bash
   npm run start
   ```
4. Put a reverse proxy (Nginx/Caddy) in front if needed.

## Notes

- Conversation history is stored in browser localStorage.
- API key is used only on the server route (`/api/chat`), never in client-side code.
