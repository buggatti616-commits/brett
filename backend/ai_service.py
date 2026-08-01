"""AI service: Claude (claude-sonnet-4-6) via emergentintegrations.
Provides task-specific helpers with JSON parsing + retry, plus streaming generators.
"""
import os
import re
import json
import asyncio
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
PROVIDER = "anthropic"
MODEL = "claude-sonnet-4-6"


def _today_str():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d (%A)")


def _new_chat(system_message: str, session_id: str) -> LlmChat:
    return LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_message,
    ).with_model(PROVIDER, MODEL)


async def _ask(system_message: str, user_text: str, session_id: str, retries: int = 3) -> str:
    """Non-streaming call with retry/backoff (handles transient rate limits)."""
    last_err = None
    for attempt in range(retries):
        try:
            chat = _new_chat(system_message, session_id)
            resp = await chat.send_message(UserMessage(text=user_text))
            return resp
        except Exception as e:  # noqa
            last_err = e
            await asyncio.sleep(2.5 * (attempt + 1))
    raise last_err


def _extract_json(text: str):
    if not text:
        raise ValueError("Empty model response")
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(.*?)```", text, re.DOTALL)
    if fence:
        text = fence.group(1).strip()
    start = None
    for i, ch in enumerate(text):
        if ch in "{[":
            start = i
            break
    if start is None:
        raise ValueError("No JSON found in response")
    snippet = text[start:]
    # Try to balance braces if trailing text exists
    try:
        return json.loads(snippet)
    except json.JSONDecodeError:
        # Attempt to trim to last closing brace/bracket
        for end in range(len(snippet), start, -1):
            try:
                return json.loads(snippet[:end])
            except Exception:
                continue
        raise


# ---------------- Email draft (streaming) ----------------
async def stream_email_draft(prompt: str, tone: str = "professional", length: str = "medium"):
    system = (
        "You are an expert email writing assistant. Write clear, well-structured, ready-to-send emails. "
        "Always include a 'Subject:' line followed by the body. Do not add commentary before or after the email."
    )
    user = f"Write an email. Tone: {tone}. Length: {length}.\nRequest: {prompt}"
    chat = _new_chat(system, f"email-{datetime.now().timestamp()}")
    async for event in chat.stream_message(UserMessage(text=user)):
        if isinstance(event, TextDelta):
            yield event.content
        elif isinstance(event, StreamDone):
            break


# ---------------- Agent chat (streaming) ----------------
async def stream_agent_chat(message: str, history: list, user_name: str = "there"):
    system = (
        f"You are 'Auto', a friendly, highly capable personal automation assistant for {user_name}. "
        "You help with scheduling, writing emails, tracking bills, budgeting, reminders, and filling forms. "
        "Be concise, warm, and practical. When the user asks you to create something (an event, bill, reminder, "
        "email, or budget), give a clear, actionable answer and, when helpful, tell them which tab/feature in the "
        "app to use (Calendar, Bills, Budget, Email Writer, Form Autofill). Use short paragraphs and bullet points."
    )
    # Build a context string from recent history
    convo = ""
    for h in history[-8:]:
        role = "User" if h.get("role") == "user" else "Assistant"
        convo += f"{role}: {h.get('content','')}\n"
    user_text = f"{convo}User: {message}\nAssistant:" if convo else message
    chat = _new_chat(system, f"agent-{datetime.now().timestamp()}")
    async for event in chat.stream_message(UserMessage(text=user_text)):
        if isinstance(event, TextDelta):
            yield event.content
        elif isinstance(event, StreamDone):
            break


# ---------------- Budget (JSON) ----------------
async def generate_budget(income: float, currency: str, fixed_bills: list, variable_expenses: list, goal: str = ""):
    system = (
        "You are a personal finance assistant. You ALWAYS respond with a single valid JSON object and nothing else. "
        "Schema: {\"monthly_income\": number, \"total_fixed\": number, \"total_variable\": number, "
        "\"recommended_savings\": number, \"leftover\": number, "
        "\"categories\": [{\"name\": string, \"allocated\": number, \"type\": \"fixed\"|\"variable\"|\"savings\"}], "
        "\"tips\": [string]}. Ensure categories sum is reasonable vs income and include a savings category."
    )
    user = (
        f"Currency: {currency}. Monthly income: {income}.\n"
        f"Fixed bills: {json.dumps(fixed_bills)}.\n"
        f"Variable expenses: {json.dumps(variable_expenses)}.\n"
        f"Financial goal: {goal or 'balanced budget with healthy savings'}.\n"
        "Create a realistic monthly budget with category allocations and 3-4 actionable tips."
    )
    for attempt in range(2):
        resp = await _ask(system, user, f"budget-{datetime.now().timestamp()}")
        try:
            data = _extract_json(resp)
            if "categories" in data and "tips" in data:
                return data
        except Exception:
            pass
    raise ValueError("Failed to generate valid budget")


# ---------------- Parse event (JSON) ----------------
async def parse_event(text: str, tz: str = "UTC"):
    system = (
        f"You are a scheduling parser. Today is {_today_str()}. Timezone: {tz}. "
        "Convert the user's natural language into a single valid JSON object and nothing else. "
        "Schema: {\"title\": string, \"start\": ISO8601 datetime, \"end\": ISO8601 datetime, "
        "\"location\": string|null, \"attendees\": [string], \"needs_clarification\": boolean, \"note\": string}. "
        "If no duration given, assume 1 hour. If no time given, assume 9:00 AM."
    )
    for attempt in range(2):
        resp = await _ask(system, text, f"parse-{datetime.now().timestamp()}")
        try:
            data = _extract_json(resp)
            if data.get("title") and data.get("start"):
                return data
        except Exception:
            pass
    raise ValueError("Failed to parse event")


# ---------------- Reminder suggestions (JSON list) ----------------
async def suggest_reminders(context: str):
    system = (
        f"You are a reminder assistant. Today is {_today_str()}. "
        "Respond with a single valid JSON array and nothing else. "
        "Each item: {\"title\": string, \"due_at\": ISO8601 date, \"priority\": \"low\"|\"medium\"|\"high\", \"source\": string}."
    )
    for attempt in range(2):
        resp = await _ask(system, context, f"remind-{datetime.now().timestamp()}")
        try:
            data = _extract_json(resp)
            if isinstance(data, list) and len(data) >= 1:
                return data
        except Exception:
            pass
    raise ValueError("Failed to suggest reminders")


# ---------------- Form autofill (JSON) ----------------
async def autofill_form(profile: dict, questions: list):
    system = (
        "You are a form-filling assistant. Given a user profile and a list of form questions, "
        "respond with a single valid JSON object and nothing else. "
        "Schema: {\"answers\": [{\"question\": string, \"answer\": string, \"confidence\": number}]}. "
        "Use only info from the profile. If unknown, answer \"\" with confidence 0."
    )
    user = f"Profile: {json.dumps(profile)}\nForm questions: {json.dumps(questions)}"
    for attempt in range(2):
        resp = await _ask(system, user, f"autofill-{datetime.now().timestamp()}")
        try:
            data = _extract_json(resp)
            if "answers" in data and isinstance(data["answers"], list):
                return data
        except Exception:
            pass
    raise ValueError("Failed to autofill form")
