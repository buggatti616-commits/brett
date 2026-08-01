"""
POC: Validate Anthropic Claude core AI tasks via emergentintegrations.
Tests 5 task types the app depends on:
  1) Email draft generation
  2) Budget JSON generation (structured)
  3) Natural-language schedule parsing -> event JSON
  4) Reminder suggestions (JSON list)
  5) Form autofill from profile (JSON map)
Run: python test_core.py
"""
import os
import json
import asyncio
import re
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage

load_dotenv()

KEY = os.environ.get("EMERGENT_LLM_KEY")
MODEL_PROVIDER = "anthropic"
MODEL_NAME = "claude-sonnet-4-6"


def new_chat(system_message, session_id):
    return LlmChat(
        api_key=KEY,
        session_id=session_id,
        system_message=system_message,
    ).with_model(MODEL_PROVIDER, MODEL_NAME)


async def ask(system_message, user_text, session_id, retries=3):
    last_err = None
    for attempt in range(retries):
        try:
            chat = new_chat(system_message, session_id)
            resp = await chat.send_message(UserMessage(text=user_text))
            return resp
        except Exception as e:
            last_err = e
            await asyncio.sleep(3 * (attempt + 1))
    raise last_err


def extract_json(text):
    """Extract first JSON object/array from a model response."""
    if text is None:
        raise ValueError("Empty response")
    text = text.strip()
    # strip code fences
    fence = re.search(r"```(?:json)?\s*(.*?)```", text, re.DOTALL)
    if fence:
        text = fence.group(1).strip()
    # find first { or [
    start = None
    for i, ch in enumerate(text):
        if ch in "{[":
            start = i
            break
    if start is None:
        raise ValueError(f"No JSON found in: {text[:200]}")
    # try progressively
    return json.loads(text[start:])


# ---------- Task 1: Email draft ----------
async def test_email():
    system = "You are an expert email writing assistant. Write clear, well-structured emails. Return only the email text (subject line + body), no extra commentary."
    prompt = "Write a polite, professional email asking my manager Sarah for a 30-minute meeting next week to discuss my project timeline. Tone: professional. Length: medium."
    resp = await ask(system, prompt, "poc-email")
    ok = resp and len(resp) > 40 and ("Subject" in resp or "meeting" in resp.lower())
    print("\n[1] EMAIL DRAFT:\n", resp[:400])
    assert ok, "Email draft failed"
    return ok


# ---------- Task 2: Budget JSON ----------
async def test_budget():
    system = ("You are a personal finance assistant. You ALWAYS respond with a single valid JSON object and nothing else. "
              "Schema: {\"monthly_income\": number, \"total_fixed\": number, \"recommended_savings\": number, "
              "\"categories\": [{\"name\": string, \"allocated\": number, \"type\": \"fixed\"|\"variable\"|\"savings\"}], "
              "\"tips\": [string]}")
    prompt = ("Create a monthly budget. Monthly income: 5000 USD. Fixed bills: Rent 1500, Car 300, Insurance 150, Phone 60. "
              "Estimated variable expenses: Groceries 500, Dining 300, Entertainment 150. Recommend a savings amount and give 3 tips.")
    resp = await ask(system, prompt, "poc-budget")
    data = extract_json(resp)
    assert "categories" in data and len(data["categories"]) >= 3, "Budget categories missing"
    assert "tips" in data and len(data["tips"]) >= 1, "Budget tips missing"
    assert isinstance(data.get("monthly_income"), (int, float)), "monthly_income not numeric"
    print("\n[2] BUDGET JSON keys:", list(data.keys()), "| categories:", len(data["categories"]), "| tips:", len(data["tips"]))
    return True


# ---------- Task 3: Schedule NL parse ----------
async def test_schedule():
    system = ("You are a scheduling parser. Convert the user's natural language into a single valid JSON object and nothing else. "
              "Today is 2026-01-15 (Thursday). Timezone America/New_York. "
              "Schema: {\"title\": string, \"start\": ISO8601 datetime, \"end\": ISO8601 datetime, "
              "\"location\": string|null, \"attendees\": [string], \"needs_clarification\": boolean, \"note\": string}")
    prompt = "Dentist appointment next Tuesday at 3pm for 1 hour on Main Street"
    resp = await ask(system, prompt, "poc-sched")
    data = extract_json(resp)
    assert data.get("title"), "Event title missing"
    assert data.get("start"), "Event start missing"
    assert data.get("end"), "Event end missing"
    print("\n[3] SCHEDULE JSON:", {k: data.get(k) for k in ["title", "start", "end", "location"]})
    return True


# ---------- Task 4: Reminder suggestions ----------
async def test_reminders():
    system = ("You are a reminder assistant. Respond with a single valid JSON array and nothing else. "
              "Each item: {\"title\": string, \"due_at\": ISO8601 date, \"priority\": \"low\"|\"medium\"|\"high\", \"source\": string}. "
              "Today is 2026-01-15.")
    prompt = ("Create reminders for these upcoming bills: Rent due Jan 31 ($1500), Credit card due Jan 25 ($400), "
              "Netflix due Jan 20 ($15). Add a reminder 3 days before each due date.")
    resp = await ask(system, prompt, "poc-remind")
    data = extract_json(resp)
    assert isinstance(data, list) and len(data) >= 3, "Reminders list too short"
    assert all("title" in r and "due_at" in r for r in data), "Reminder fields missing"
    print("\n[4] REMINDERS count:", len(data), "| first:", data[0])
    return True


# ---------- Task 5: Form autofill ----------
async def test_autofill():
    system = ("You are a form-filling assistant. Given a user profile and a list of form questions, "
              "respond with a single valid JSON object mapping each question to the best answer from the profile. "
              "Schema: {\"answers\": [{\"question\": string, \"answer\": string, \"confidence\": number}]}. "
              "If unknown, answer \"\" with confidence 0.")
    profile = {"full_name": "Alex Johnson", "email": "alex.j@example.com", "phone": "+1-555-123-4567",
               "address": "42 Oak Street, Springfield, IL 62704", "dob": "1990-05-14", "occupation": "Software Engineer"}
    questions = ["What is your full name?", "Email address?", "Phone number?", "Home address?", "What is your favorite color?"]
    prompt = f"Profile: {json.dumps(profile)}\nForm questions: {json.dumps(questions)}"
    resp = await ask(system, prompt, "poc-autofill")
    data = extract_json(resp)
    assert "answers" in data and len(data["answers"]) == len(questions), "Autofill answers count mismatch"
    print("\n[5] AUTOFILL answers:", [(a["question"][:20], a["answer"][:25]) for a in data["answers"]])
    return True


async def main():
    print(f"Using {MODEL_PROVIDER}/{MODEL_NAME}, key present: {bool(KEY)}")
    results = {}
    for name, fn in [("email", test_email), ("budget", test_budget), ("schedule", test_schedule),
                     ("reminders", test_reminders), ("autofill", test_autofill)]:
        try:
            await fn()
            results[name] = "PASS"
        except Exception as e:
            results[name] = f"FAIL: {e}"
        await asyncio.sleep(2)
    print("\n\n===== POC RESULTS =====")
    for k, v in results.items():
        print(f"  {k}: {v}")
    all_pass = all(v == "PASS" for v in results.values())
    print("\nOVERALL:", "ALL PASS ✅" if all_pass else "SOME FAILED ❌")


if __name__ == "__main__":
    asyncio.run(main())
