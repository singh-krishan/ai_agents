"""
Basic example using OpenAI's Assistants/Chat Completions with the built-in
`gpt-4o-mini` model and the `tools` Google Search plugin equivalent via
`web_search` from the `tools` parameter (if available in your account).

Setup:
    pip install --upgrade openai python-dotenv
    Add OPENAI_API_KEY to a .env file (or export it in your shell)
"""

import os
import sys
from openai import OpenAI
from dotenv import load_dotenv


def main() -> None:
    # Load variables from .env into environment for local runs.
    load_dotenv()

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        sys.exit("Set OPENAI_API_KEY to your OpenAI key.")

    client = OpenAI(api_key=api_key)

    question = "What's the current weather in New York City?"

    # Use the Chat Completions API with the web search tool (beta; requires access).
    response = client.responses.create(
        model="gpt-4o-mini",
        input=[{"role": "user", "content": question}],
        tools=[{"type": "web_search"}],  # remove if your account lacks web search
    )

    # Responses API aggregates tool + model output into `output_text`.
    if response.output_text:
        print(response.output_text)
    else:
        # Fallback: dump the first output element for inspection.
        print(response.output[0])


if __name__ == "__main__":
    main()
