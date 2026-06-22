"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { AgentUIMessage } from "@/lib/agent";
import { ToolInvocation } from "@/components/ToolInvocation";

const APP_THEME_KEY = "ai-agent-theme";

function getInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") {
    return "dark";
  }
  const saved = window.localStorage.getItem(APP_THEME_KEY);
  return saved === "light" || saved === "dark" ? saved : "dark";
}

export default function Home() {
  const [input, setInput] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const { messages, sendMessage, status, error } = useChat<AgentUIMessage>({
    transport: new DefaultChatTransport({ api: "/api/agent" }),
  });

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(APP_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || isBusy) {
      return;
    }
    setInput("");
    void sendMessage({ text });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--app-bg)] text-[var(--app-text)]">
      <header className="flex items-center justify-between border-b border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-3 md:px-6">
        <div>
          <h1 className="text-base font-semibold md:text-lg">AI Agent</h1>
          <p className="text-xs text-[var(--app-muted)]">
            Autonomous agent with calculator, time, and web search tools
          </p>
        </div>
        <button
          type="button"
          className="rounded-md border border-[var(--app-border)] px-3 py-1.5 text-sm transition hover:bg-[var(--app-surface-muted)]"
          onClick={() => setTheme((previous) => (previous === "dark" ? "light" : "dark"))}
        >
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          {messages.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface)] p-6 text-center">
              <h2 className="text-lg font-medium">What can I help you with?</h2>
              <p className="mt-2 text-sm text-[var(--app-muted)]">
                Ask me to calculate something, check the time, or search the web.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {[
                  "What is 15% of 2,400?",
                  "What time is it in Tokyo?",
                  "Search for the latest news about AI agents",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="rounded-full border border-[var(--app-border)] px-3 py-1.5 text-xs transition hover:bg-[var(--app-surface-muted)]"
                    onClick={() => {
                      setInput(suggestion);
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <article
              key={message.id}
              className={`flex flex-col gap-2 ${
                message.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed md:max-w-[80%] ${
                  message.role === "user"
                    ? "bg-[var(--app-user-bubble)] text-[var(--app-user-text)]"
                    : "border border-[var(--app-border)] bg-[var(--app-assistant-bubble)] text-[var(--app-assistant-text)]"
                }`}
              >
                <div className="mb-1 text-xs font-medium opacity-70">
                  {message.role === "user" ? "You" : "Agent"}
                </div>
                <div className="flex flex-col gap-2">
                  {message.parts.map((part, index) => {
                    if (part.type === "text") {
                      return (
                        <p key={index} className="whitespace-pre-wrap">
                          {part.text}
                        </p>
                      );
                    }

                    if (part.type.startsWith("tool-")) {
                      const toolName = part.type.replace(/^tool-/, "");
                      const toolPart = part as {
                        state: string;
                        input?: unknown;
                        output?: unknown;
                        errorText?: string;
                      };
                      return (
                        <ToolInvocation
                          key={index}
                          toolName={toolName}
                          invocation={toolPart}
                        />
                      );
                    }

                    return null;
                  })}
                </div>
              </div>
            </article>
          ))}

          {isBusy && (
            <div className="flex items-center gap-2 text-sm text-[var(--app-muted)]">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[var(--app-primary)]" />
              Agent is thinking...
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
              {error.message}
            </div>
          )}

          <div ref={messageEndRef} />
        </div>
      </main>

      <footer className="border-t border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-3 md:px-6">
        <form
          className="mx-auto flex w-full max-w-3xl flex-col gap-2"
          onSubmit={handleSubmit}
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSubmit(event);
              }
            }}
            placeholder="Ask the agent anything..."
            className="h-24 resize-none rounded-xl border border-[var(--app-border)] bg-transparent px-3 py-2 text-sm outline-none ring-[var(--app-primary)] focus:ring-2"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--app-muted)]">
              Enter to send, Shift+Enter for new line.
            </p>
            <button
              type="submit"
              disabled={isBusy || input.trim().length === 0}
              className="rounded-md bg-[var(--app-primary)] px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-[var(--app-primary-hover)]"
            >
              {isBusy ? "Working..." : "Send"}
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
}
