"""
Orchestrator that chains two lightweight agents:
1) Weather agent: asks ChatGPT (with web_search tool) for current weather.
2) Activities agent: suggests activities based on the weather summary.

Setup:
    pip install --upgrade openai python-dotenv
    Add OPENAI_API_KEY to .env (or export it).

Run:
    python orchestrator.py "New York City"
"""

import os
import sys
from typing import Optional

from dotenv import load_dotenv
from openai import OpenAI


def get_client() -> OpenAI:
    # Load API key from environment and create an OpenAI client.
    load_dotenv()
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        sys.exit("Set OPENAI_API_KEY in .env or environment.")
    return OpenAI(api_key=api_key)


def first_text_or_none(response) -> Optional[str]:
    # Extract best-guess text output from a Responses API result.
    if getattr(response, "output_text", None):
        return response.output_text
    if getattr(response, "output", None):
        # Best-effort fallback for debugging.
        first = response.output[0]
        content = getattr(first, "content", None)
        if content and len(content) and getattr(content[0], "text", None):
            return content[0].text
        return str(first)
    return None


def weather_agent(client: OpenAI, location: str) -> str:
    # Ask the model (with web search) for current weather at a location.
    question = (
        f"What's the current weather in {location}? "
        f"Give temperature in Celsius and include the source."
    )
    resp = client.responses.create(
        model="gpt-4o-mini",
        input=[{"role": "user", "content": question}],
        tools=[{"type": "web_search"}],  # remove if your account lacks web search
    )
    text = first_text_or_none(resp)
    if not text:
        raise RuntimeError("Weather agent returned no text")
    return text


def activity_agent(client: OpenAI, weather_summary: str, location: str) -> str:
    # Suggest activities based on the weather summary.
    prompt = (
        f"Based on this weather update for {location}, suggest 5 activities.\n"
        f"Weather: {weather_summary}\n"
        f"Keep suggestions concise."
    )
    resp = client.responses.create(
        model="gpt-4o-mini",
        input=[{"role": "user", "content": prompt}],
    )
    text = first_text_or_none(resp)
    if not text:
        raise RuntimeError("Activity agent returned no text")
    return text


def orchestrate(location: str) -> None:
    # Run the weather agent, then feed its summary into the activity agent.
    client = get_client()
    print(f"Fetching weather for {location}...")
    weather = weather_agent(client, location)
    print("\n--- Weather Agent ---")
    print(weather)

    print("\nGenerating activity suggestions...")
    activities = activity_agent(client, weather, location)
    print("\n--- Activity Agent ---")
    print(activities)


if __name__ == "__main__":
    # Entry point: accept a location argument or default to New York City.
    loc = "New York City"
    if len(sys.argv) > 1:
        loc = " ".join(sys.argv[1:])
    orchestrate(loc)
