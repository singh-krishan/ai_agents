# ADK Puppy Agent Workflow

Google ADK-style flow that calls the puppy MCP server:

- **Tool** (`src/mcpTool.ts`): connects to `mcp_demo/image_mcp_server` via MCP stdio and fetches a base64 puppy image. If more than one image is requested, it prompts for human approval; denial rejects the request.
- **Agent** (`src/agent.ts`): Gemini-backed agent that decides how many images to fetch via a function-call tool declaration, then invokes the MCP tool.
- **App** (`src/app.ts`): CLI that runs the agent and prints returned images.

## Setup
1) From `mcp_demo/adk_puppy_agent`: `npm install`
2) Set `GOOGLE_API_KEY` in your environment.
3) Ensure `mcp_demo/image_mcp_server` is present (same repo) and `npm install`ed.

## Run the workflow
```bash
cd mcp_demo/adk_puppy_agent
npm start -- "Fetch 3 puppy images."
```
- If the agent asks for >1 image, you’ll be prompted to approve before multiple MCP calls are made.

## Flow
App ➜ Agent (Gemini + tool declaration) ➜ MCP tool (`mcpTool.ts`) ➜ MCP server (`get_puppy_image`) ➜ images returned to app.
