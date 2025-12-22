import {
  GoogleGenerativeAI,
  SchemaType,
  Tool,
  type FunctionCall,
} from "@google/generative-ai";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fetchPuppyImages, PuppyImageResult } from "./mcpTool.js";

type AgentConfig = {
  apiKey: string;
};

/**
 * Simple Google ADK-style agent that can call the puppy MCP tool.
 */
export class PuppyAgent {
  private model;

  constructor({ apiKey }: AgentConfig) {
    const client = new GoogleGenerativeAI(apiKey);
    // Allow override via env; default to a widely available v1beta model.
    const modelName = process.env.GOOGLE_MODEL ?? "gemini-2.5-flash-lite";
    this.model = client.getGenerativeModel({ model: modelName });
  }

  /**
   * Runs the agent: decides how many images to fetch and delegates to the MCP tool.
   * This expects a numeric input in the user prompt for simplicity.
   */
  async run(userPrompt: string): Promise<PuppyImageResult[]> {
    const rl = readline.createInterface({ input, output });

    // Minimal tool schema for the LLM to suggest a count.
    const tool: Tool = {
      functionDeclarations: [
        {
          name: "request_puppy_images",
          description:
            "Ask the MCP server for a given number of puppy images (base64).",
          parameters: {
            type: SchemaType.OBJECT,
            properties: {
              count: {
                type: SchemaType.INTEGER,
                description: "Number of images to fetch (>=1).",
              },
            },
            required: ["count"],
          },
        },
      ],
    };

    const chat = this.model.startChat({ tools: [tool] });
    const llmResp = await chat.sendMessage(userPrompt);
    const calls: FunctionCall[] | undefined =
      llmResp.response.functionCalls?.();
    const call = calls?.[0];
    const count = Number(
      (call?.args as Record<string, unknown> | undefined)?.count ?? 1
    );

    const askForApproval = async (n: number) => {
      const answer = await rl.question(
        `Agent wants to fetch ${n} images. Approve? (y/N): `
      );
      return /^y(es)?$/i.test(answer.trim());
    };

    try {
      return await fetchPuppyImages(count, askForApproval);
    } finally {
      rl.close();
    }
  }
}
