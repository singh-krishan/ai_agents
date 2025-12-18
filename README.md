# AI Agents – Weather Tools

Small collection of weather-focused agent scripts that use OpenAI (Responses API) and Google Gemini for search-assisted answers and simple activity suggestions.

## Project layout
- `weather_agent/weather_agent.py`: Gemini weather lookup using Google Search tool.
- `weather_agent/chatgpt_weather_agent.py`: OpenAI Responses API weather lookup using `web_search`.
- `weather_agent/orchestrator.py`: Chains weather lookup + activity suggestions via OpenAI Responses API.

## Requirements
- Python 3.10+ (tested locally with a virtualenv).
- API keys:
  - `OPENAI_API_KEY` for OpenAI (used by `chatgpt_weather_agent.py` and `orchestrator.py`).
  - `GOOGLE_API_KEY` for Google AI Studio (used by `weather_agent.py`).
- Recommended: `python-dotenv` for local env loading.

Install deps:
```bash
pip install --upgrade openai google-genai python-dotenv
```

## Setup
1) Create a virtualenv (optional but recommended):
```bash
python -m venv .venv
source .venv/bin/activate  # on Windows: .venv\Scripts\activate
```
2) Add a `.env` file (not committed; see `.gitignore`) with your keys:
```bash
OPENAI_API_KEY="sk-..."
GOOGLE_API_KEY="AIza..."
```

## Usage
- Quick OpenAI weather lookup:
```bash
python weather_agent/chatgpt_weather_agent.py
```
- Gemini weather lookup with Google Search:
```bash
python weather_agent/weather_agent.py
```
- End-to-end orchestration (weather + 5 activities):
```bash
python weather_agent/orchestrator.py "New York City"
```
If no city is provided, the default is "New York City".

## Notes
- The OpenAI `web_search` tool is in beta and may not be enabled on all accounts; remove the `tools` argument in the scripts if your account lacks access.
- Secrets: `.env` and `.venv/` are ignored. Rotate any exposed keys before pushing further changes.***
