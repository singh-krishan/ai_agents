# Image MCP Server (ADK)

Minimal Model Context Protocol server built with the Google Agent Development Kit (Node SDK) that returns a static puppy image via a single tool.

## Setup
- `npm install`
- `npm start`

The server speaks MCP over stdio, so you can wire it into your agent host (e.g., your orchestrator) by launching `npm start` as the MCP process and registering it with the host configuration.

## Exposed tool
- `get_puppy_image` — returns a base64-encoded PNG (`mimeType: image/png`). No input parameters.

## Notes
- The puppy graphic is lightweight 16x16 PNG pixel art embedded directly in the server (no external assets or network calls).
- If you prefer a different image, replace `PUPPY_BASE64` in `src/server.ts` with your own base64 PNG data.
