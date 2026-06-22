import { tool } from "ai";
import { z } from "zod";

function safeEvaluate(expression: string): number {
  const sanitized = expression.replace(/\s+/g, "");
  if (!/^[0-9+\-*/().%^]+$/.test(sanitized)) {
    throw new Error("Expression contains invalid characters");
  }

  const result = Function(`"use strict"; return (${sanitized})`)();
  if (typeof result !== "number" || !Number.isFinite(result)) {
    throw new Error("Expression did not evaluate to a finite number");
  }
  return result;
}

export const calculatorTool = tool({
  description:
    "Evaluate a mathematical expression. Supports +, -, *, /, parentheses, decimals, and %.",
  inputSchema: z.object({
    expression: z
      .string()
      .describe('The math expression to evaluate, e.g. "(2 + 3) * 4"'),
  }),
  execute: async ({ expression }) => {
    try {
      const result = safeEvaluate(expression);
      return { expression, result };
    } catch (error) {
      return {
        expression,
        error:
          error instanceof Error ? error.message : "Failed to evaluate expression",
      };
    }
  },
});
