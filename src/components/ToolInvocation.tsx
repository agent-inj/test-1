type ToolInvocationProps = {
  toolName: string;
  invocation: {
    state: string;
    input?: unknown;
    output?: unknown;
    errorText?: string;
  };
};

function formatJson(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export function ToolInvocation({ toolName, invocation }: ToolInvocationProps) {
  const displayName = toolName
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (char) => char.toUpperCase())
    .trim();

  switch (invocation.state) {
    case "input-streaming":
    case "input-available":
      return (
        <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-muted)] px-3 py-2 text-xs">
          <div className="mb-1 flex items-center gap-2 font-medium text-[var(--app-primary)]">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[var(--app-primary)]" />
            Using {displayName}...
          </div>
          {"input" in invocation && invocation.input ? (
            <pre className="overflow-x-auto text-[var(--app-muted)]">
              {formatJson(invocation.input)}
            </pre>
          ) : null}
        </div>
      );

    case "output-available":
      return (
        <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-muted)] px-3 py-2 text-xs">
          <div className="mb-1 font-medium text-emerald-600 dark:text-emerald-400">
            {displayName} completed
          </div>
          <pre className="overflow-x-auto text-[var(--app-muted)]">
            {formatJson(invocation.output)}
          </pre>
        </div>
      );

    case "output-error":
      return (
        <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          <div className="mb-1 font-medium">{displayName} failed</div>
          <p>{invocation.errorText}</p>
        </div>
      );

    default:
      return null;
  }
}
