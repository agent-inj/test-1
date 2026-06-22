import { calculatorTool } from "./calculator";
import { getCurrentTimeTool } from "./datetime";
import { webSearchTool } from "./web-search";

export const agentTools = {
  calculator: calculatorTool,
  getCurrentTime: getCurrentTimeTool,
  webSearch: webSearchTool,
};
