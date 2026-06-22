import { openai } from "@ai-sdk/openai";
import { ToolLoopAgent, type InferAgentUIMessage } from "ai";
import { AGENT_SYSTEM_PROMPT } from "./prompts";
import { agentTools } from "../tools";

export const aiAgent = new ToolLoopAgent({
  model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
  instructions: AGENT_SYSTEM_PROMPT,
  tools: agentTools,
});

export type AgentUIMessage = InferAgentUIMessage<typeof aiAgent>;
