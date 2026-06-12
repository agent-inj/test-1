"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type MessageRole = "user" | "assistant";

type Message = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
};

type Conversation = {
  id: string;
  title: string;
  updatedAt: number;
  messages: Message[];
};

type PersistedState = {
  conversations: Conversation[];
  activeConversationId: string | null;
};

const APP_STATE_KEY = "chatgpt-style-app-state";
const APP_THEME_KEY = "chatgpt-style-theme";

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

function buildConversationTitle(messages: Message[]) {
  const firstUserMessage = messages.find((message) => message.role === "user");
  if (!firstUserMessage) {
    return "New conversation";
  }

  const normalized = firstUserMessage.content.replace(/\s+/g, " ").trim();
  return normalized.length > 42
    ? `${normalized.slice(0, 42).trim()}...`
    : normalized;
}

function createStarterConversation(): Conversation {
  const now = Date.now();
  return {
    id: createId(),
    title: "Welcome",
    updatedAt: now,
    messages: [
      {
        id: createId(),
        role: "assistant",
        content:
          "Hi! I am your AI assistant. Ask me anything to start a conversation.",
        createdAt: now,
      },
    ],
  };
}

function sortByLastUpdated(conversations: Conversation[]) {
  return [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [prompt, setPrompt] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const activeConversation = useMemo(
    () =>
      conversations.find(
        (conversation) => conversation.id === activeConversationId,
      ) ?? null,
    [conversations, activeConversationId],
  );

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(APP_THEME_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }

      const rawState = localStorage.getItem(APP_STATE_KEY);
      if (!rawState) {
        const starterConversation = createStarterConversation();
        setConversations([starterConversation]);
        setActiveConversationId(starterConversation.id);
        setHasHydrated(true);
        return;
      }

      const parsed = JSON.parse(rawState) as Partial<PersistedState>;
      const savedConversations = Array.isArray(parsed.conversations)
        ? parsed.conversations
        : [];
      const normalizedConversations = savedConversations
        .filter(
          (conversation) =>
            typeof conversation?.id === "string" &&
            Array.isArray(conversation?.messages),
        )
        .map((conversation) => {
          const messages = conversation.messages
            .filter(
              (message) =>
                typeof message?.id === "string" &&
                (message.role === "user" || message.role === "assistant") &&
                typeof message.content === "string",
            )
            .map((message) => ({
              id: message.id,
              role: message.role,
              content: message.content,
              createdAt:
                typeof message.createdAt === "number"
                  ? message.createdAt
                  : Date.now(),
            }));

          const updatedAt =
            typeof conversation.updatedAt === "number"
              ? conversation.updatedAt
              : Date.now();

          return {
            id: conversation.id,
            title:
              typeof conversation.title === "string" &&
              conversation.title.trim().length > 0
                ? conversation.title
                : buildConversationTitle(messages),
            updatedAt,
            messages,
          };
        })
        .filter((conversation) => conversation.messages.length > 0);

      if (normalizedConversations.length === 0) {
        const starterConversation = createStarterConversation();
        setConversations([starterConversation]);
        setActiveConversationId(starterConversation.id);
      } else {
        setConversations(sortByLastUpdated(normalizedConversations));
        const requestedActiveId =
          typeof parsed.activeConversationId === "string"
            ? parsed.activeConversationId
            : null;
        const hasRequestedConversation = normalizedConversations.some(
          (conversation) => conversation.id === requestedActiveId,
        );
        setActiveConversationId(
          hasRequestedConversation
            ? requestedActiveId
            : normalizedConversations[0].id,
        );
      }
    } catch {
      const starterConversation = createStarterConversation();
      setConversations([starterConversation]);
      setActiveConversationId(starterConversation.id);
    } finally {
      setHasHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }
    localStorage.setItem(APP_THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme, hasHydrated]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    const state: PersistedState = {
      conversations,
      activeConversationId,
    };
    localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
  }, [conversations, activeConversationId, hasHydrated]);

  useEffect(() => {
    if (!activeConversation) {
      return;
    }
    messageEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [activeConversation]);

  function handleCreateConversation() {
    const conversation = createStarterConversation();
    setConversations((previous) => [conversation, ...previous]);
    setActiveConversationId(conversation.id);
    setIsSidebarOpen(false);
  }

  async function submitPrompt() {
    const content = prompt.trim();
    if (!content || isStreaming || !activeConversation) {
      return;
    }

    const conversationId = activeConversation.id;
    const now = Date.now();
    const userMessage: Message = {
      id: createId(),
      role: "user",
      content,
      createdAt: now,
    };
    const assistantMessage: Message = {
      id: createId(),
      role: "assistant",
      content: "",
      createdAt: now,
    };

    const nextMessages = [...activeConversation.messages, userMessage, assistantMessage];
    const nextTitle = buildConversationTitle(nextMessages);
    setPrompt("");
    setIsStreaming(true);

    setConversations((previous) =>
      sortByLastUpdated(
        previous.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                title: nextTitle,
                updatedAt: Date.now(),
                messages: nextMessages,
              }
            : conversation,
        ),
      ),
    );

    const apiMessages = [...activeConversation.messages, userMessage].map(
      (message) => ({
        role: message.role,
        content: message.content,
      }),
    );

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: apiMessages,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Unable to generate a response.");
      }

      if (!response.body) {
        throw new Error("Streaming is not supported by this browser.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        fullResponse += decoder.decode(value, { stream: true });

        setConversations((previous) =>
          sortByLastUpdated(
            previous.map((conversation) => {
              if (conversation.id !== conversationId) {
                return conversation;
              }
              return {
                ...conversation,
                updatedAt: Date.now(),
                messages: conversation.messages.map((message) =>
                  message.id === assistantMessage.id
                    ? {
                        ...message,
                        content: fullResponse,
                      }
                    : message,
                ),
              };
            }),
          ),
        );
      }

      fullResponse += decoder.decode();
      const finalResponse =
        fullResponse.trim().length > 0
          ? fullResponse
          : "I was unable to generate a response.";

      setConversations((previous) =>
        sortByLastUpdated(
          previous.map((conversation) => {
            if (conversation.id !== conversationId) {
              return conversation;
            }
            return {
              ...conversation,
              updatedAt: Date.now(),
              messages: conversation.messages.map((message) =>
                message.id === assistantMessage.id
                  ? {
                      ...message,
                      content: finalResponse,
                    }
                  : message,
              ),
            };
          }),
        ),
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? `Error: ${error.message}`
          : "Error: unable to generate a response.";

      setConversations((previous) =>
        sortByLastUpdated(
          previous.map((conversation) => {
            if (conversation.id !== conversationId) {
              return conversation;
            }
            return {
              ...conversation,
              updatedAt: Date.now(),
              messages: conversation.messages.map((message) =>
                message.id === assistantMessage.id
                  ? {
                      ...message,
                      content: errorMessage,
                    }
                  : message,
              ),
            };
          }),
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  }

  if (!hasHydrated) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-[var(--app-muted)]">Loading chats...</p>
      </main>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-[var(--app-bg)] text-[var(--app-text)]">
      {isSidebarOpen && (
        <button
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-30 h-screen w-72 border-r border-[var(--app-border)] bg-[var(--app-surface)] p-3 transition-transform duration-200 md:static md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          className="mb-3 w-full rounded-md bg-[var(--app-primary)] px-3 py-2 text-sm font-medium text-white transition hover:bg-[var(--app-primary-hover)]"
          onClick={handleCreateConversation}
        >
          + New conversation
        </button>

        <div className="space-y-2 overflow-y-auto pb-4">
          {conversations.map((conversation) => {
            const isActive = conversation.id === activeConversationId;
            return (
              <button
                key={conversation.id}
                type="button"
                className={`w-full rounded-md border px-3 py-2 text-left transition ${
                  isActive
                    ? "border-[var(--app-primary)] bg-[var(--app-surface-muted)]"
                    : "border-[var(--app-border)] hover:bg-[var(--app-surface-muted)]"
                }`}
                onClick={() => {
                  setActiveConversationId(conversation.id);
                  setIsSidebarOpen(false);
                }}
              >
                <p className="truncate text-sm font-medium">{conversation.title}</p>
                <p className="mt-1 text-xs text-[var(--app-muted)]">
                  {formatTimestamp(conversation.updatedAt)}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-md border border-[var(--app-border)] px-2 py-1 text-sm md:hidden"
              onClick={() => setIsSidebarOpen((previous) => !previous)}
            >
              Menu
            </button>
            <h1 className="text-sm font-semibold md:text-base">
              ChatGPT-style Assistant
            </h1>
          </div>

          <button
            type="button"
            className="rounded-md border border-[var(--app-border)] px-3 py-1.5 text-sm transition hover:bg-[var(--app-surface-muted)]"
            onClick={() => setTheme((previous) => (previous === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto px-3 py-4 md:px-6">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            {activeConversation?.messages.map((message) => (
              <article
                key={message.id}
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap md:max-w-[80%] ${
                  message.role === "user"
                    ? "ml-auto bg-[var(--app-user-bubble)] text-[var(--app-user-text)]"
                    : "mr-auto border border-[var(--app-border)] bg-[var(--app-assistant-bubble)] text-[var(--app-assistant-text)]"
                }`}
              >
                {message.content || (isStreaming ? "Thinking..." : "")}
              </article>
            ))}
            <div ref={messageEndRef} />
          </div>
        </main>

        <footer className="border-t border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-3 md:px-6">
          <form
            className="mx-auto flex w-full max-w-3xl flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void submitPrompt();
            }}
          >
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void submitPrompt();
                }
              }}
              placeholder="Type your message..."
              className="h-24 resize-none rounded-xl border border-[var(--app-border)] bg-transparent px-3 py-2 text-sm outline-none ring-[var(--app-primary)] focus:ring-2"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-[var(--app-muted)]">
                Enter to send, Shift+Enter for new line.
              </p>
              <button
                type="submit"
                disabled={isStreaming || prompt.trim().length === 0}
                className="rounded-md bg-[var(--app-primary)] px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-[var(--app-primary-hover)]"
              >
                {isStreaming ? "Streaming..." : "Send"}
              </button>
            </div>
          </form>
        </footer>
      </section>
    </div>
  );
}
