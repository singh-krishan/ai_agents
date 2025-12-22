import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

type ApprovalHandler = (count: number) => Promise<boolean>;

export type PuppyImageResult = {
  mimeType: string;
  data: string; // base64 PNG
};

/**
 * Connects to the image MCP server and returns one or more puppy images.
 * If more than one image is requested, a human approval callback is invoked first.
 */
export async function fetchPuppyImages(
  count: number,
  askForApproval: ApprovalHandler
): Promise<PuppyImageResult[]> {
  if (count < 1) {
    throw new Error("count must be at least 1");
  }

  // Request approval if needed before spinning up the MCP server.
  if (count > 1) {
    const approved = await askForApproval(count);
    if (!approved) {
      throw new Error(`Request for ${count} images was not approved`);
    }
  }

  // Resolve the MCP server directory relative to this file, so it works
  // regardless of the caller's working directory.
  const here = path.dirname(fileURLToPath(import.meta.url));
  const serverCwd = path.resolve(here, "..", "..", "image_mcp_server");

  // Spawn the MCP server via npm start using the SDK's stdio transport.
  const transport = new StdioClientTransport({
    command: "npm",
    args: ["start"],
    cwd: serverCwd,
    stderr: "pipe",
  });

  const client = new Client({
    name: "adk-puppy-tool-client",
    version: "0.1.0",
  });

  try {
    await client.connect(transport);
  } catch (err) {
    throw new Error(`Failed to connect to MCP server: ${err}`);
  }

  try {
    const results: PuppyImageResult[] = [];
    for (let i = 0; i < count; i++) {
      let res;
      try {
        res = await client.callTool({
          name: "get_puppy_image",
          arguments: {},
        });
      } catch (err) {
        throw new Error(`callTool failed: ${err}`);
      }

      const blocks = res.content as Array<{
        type: string;
        data?: string;
        mimeType?: string;
      }> | undefined;
      const first = blocks?.[0];
      if (!first || first.type !== "image" || !first.data) {
        throw new Error("Unexpected response shape from MCP server");
      }
      results.push({ mimeType: first.mimeType ?? "image/png", data: first.data });
    }
    return results;
  } finally {
    await client.close();
  }
}
