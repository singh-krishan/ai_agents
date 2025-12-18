"""
Basic example of using Google's agent/GenAI library with the built-in Google Search
tool to answer a weather question.

Setup:
    pip install --upgrade google-genai
    export GOOGLE_API_KEY="your-key-from-ai.google.dev"
"""

import os
import sys

from google import genai
from google.genai import types


def main() -> None:
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        sys.exit("Set GOOGLE_API_KEY env var to your key from Google AI Studio.")

    client = genai.Client(api_key=api_key)

    # Define the task and tell the model to use Google Search for fresh data.
    question = "What's the current weather in New York City?"
    response = client.models.generate_content(
        model="gemini-1.5-flash",
        contents=[
            types.Content(
                role="user",
                parts=[types.Part.from_text(question)],
            )
        ],
        tools=[types.Tool(google_search=types.GoogleSearch())],
    )

    # The library assembles the final answer for you when using the search tool.
    print(response.text)


if __name__ == "__main__":
    main()
