import dotenv from "dotenv";
import { PuppyAgent } from "./agent.js";

dotenv.config();

async function main() {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error("Set GOOGLE_API_KEY in your environment.");
    process.exit(1);
  }

  const userPrompt =
    process.argv.slice(2).join(" ") ||
    "Fetch 1 puppy image from the MCP server.";

  const agent = new PuppyAgent({ apiKey });
  const images = await agent.run(userPrompt);

  console.log("Received images:");
  images.forEach((img, idx) => {
    console.log(`Image ${idx + 1} (${img.mimeType}): ${img.data}`);
  });
}

main().catch((err) => {
  console.error("App failed:", err);
  process.exit(1);
});
