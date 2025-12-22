import { Server } from "@modelcontextprotocol/sdk/server";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

// 16x16 PNG pixel art of a puppy (base64, no data URL prefix).
const PUPPY_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAXElEQVR42mP4+uzSf0owA9UMmJYXAMe4FGNTQxsDru9bgBXT1gAQxqURHeOMBWRFcpIiOPn0MQCEn13aCcZkeQFmgLKcJIZBJLvgTkUTGBM0ABeGGUDbvDBgBgAAWXxfy6hrrSEAAAAASUVORK5CYII=";

const transport = new StdioServerTransport();
const server = new Server(
  {
    name: "image-mcp-server",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_puppy_image",
      description: "Return a base64-encoded PNG of a puppy.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== "get_puppy_image") {
    throw new McpError(ErrorCode.MethodNotFound, `Tool ${request.params.name} not found`);
  }

  return {
    content: [
      {
        type: "image",
        data: PUPPY_BASE64,
        mimeType: "image/png",
      },
    ],
  };
});

async function main() {
  try {
    await server.connect(transport);
  } catch (error) {
    // Log and bubble failures to help the calling agent debug startup issues.
    console.error("Failed to start MCP server:", error);
    process.exit(1);
  }
}

void main();
