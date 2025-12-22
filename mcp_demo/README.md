# 🐾 MCP Demo: Puppy Image Server + ADK Agent

This demo pairs a lightweight Model Context Protocol (MCP) image server with a Google ADK-style agent/tooling flow. The server serves a tiny base64 PNG of a puppy; the agent asks how many you want, seeks approval for multiples, and prints the images.

## 📂 Contents
- `image_mcp_server/` — MCP server (Node/TypeScript) exposing `get_puppy_image`.
- `adk_puppy_agent/` — ADK-style tool + agent + CLI app that talks to the MCP server.

## 🚀 Quick Start
1) **Install deps**  
   ```bash
   cd mcp_demo/image_mcp_server && npm install
   cd ../adk_puppy_agent && npm install
   ```
2) **Environment**  
   - Set your Gemini key: `export GOOGLE_API_KEY="your-key"`  
   - Optional: choose a model if the default isn’t available to your key: `export GOOGLE_MODEL="gemini-1.0-pro"`
3) **Run the app** (spawns the MCP server automatically)  
   ```bash
   cd mcp_demo/adk_puppy_agent
   npm start -- "Fetch 2 puppy images."
   ```
   - If you request >1 image, the tool will prompt: approve (`y`) or reject (`n`).

## 🛠️ Components
### 🖼️ MCP Image Server (`image_mcp_server`)
- Tool: `get_puppy_image` → returns base64 PNG (`mimeType: image/png`).
- Transport: MCP over stdio (`StdioServerTransport`).
- Start manually: `npm start` (from `image_mcp_server`).

### 🤖 ADK Agent/App (`adk_puppy_agent`)
- Tool client (`src/mcpTool.ts`): connects via MCP stdio, requests N images, asks human approval when N>1.
- Agent (`src/agent.ts`): Gemini model with a function-declaration tool to decide image count.
- App (`src/app.ts`): CLI wrapper that runs the agent and prints returned images.

## ✅ Testing the tool without Gemini
From `adk_puppy_agent`:
```bash
node --loader ts-node/esm - <<'NODE'
import { fetchPuppyImages } from './src/mcpTool.ts';
const imgs = await fetchPuppyImages(1, async () => true);
console.log(imgs);
NODE
```
You should see an array with a single `{ mimeType, data }` entry (base64 PNG).

## 🔗 How it all fits together (high level)
- CLI app (`adk_puppy_agent/src/app.ts`) asks the agent to fetch puppies and passes the user prompt + Gemini key.
- Agent (`src/agent.ts`) uses a function-declaration tool to pick an image count; if the count > 1, the tool layer will seek human approval.
- Tool client (`src/mcpTool.ts`) spawns the MCP image server via stdio, calls `get_puppy_image` N times, enforces the approval rule, and returns base64 PNG blocks.
- MCP server (`image_mcp_server/src/server.ts`) exposes `get_puppy_image`, which returns an embedded puppy PNG.
- Data flow: App ➜ Agent (Gemini) ➜ Tool client ➜ MCP server ➜ images ➜ back to Agent ➜ App prints results.

## ⚙️ Notes & Tips
- The MCP server path is resolved relative to the tool, so you can run the app from any working directory.
- If you hit a 404 model error, set `GOOGLE_MODEL` to a model your key supports (e.g., `gemini-1.0-pro` or `gemini-pro`).
- Node warnings about `--experimental-loader` are from ts-node; safe to ignore for this demo.

Enjoy the puppy pics! 🐶
