# plan.md — Personal AI Automation Assistant (Mobile-First Web App)

## 1) Objectives
- Prove the **AI core workflow** works reliably with Anthropic Claude (`claude-sonnet-4-6`) via `emergentintegrations` + `EMERGENT_LLM_KEY`.
- Build a **mobile-first responsive web app (FARM)** around the proven AI core: scheduling, reminders, bills, budgets, email drafts, form autofill, and a streaming agent hub.
- Deliver a v1 UX that supports a $9.99/mo “Full Automation Mode” upgrade screen (mocked upgrade in v1; real billing later).

---

## 2) Implementation Steps

### Phase 1 — Core AI POC (Isolation; must pass before app)
**Goal:** Single script `test_core.py` validates 5 AI task types + structured outputs.

**Build**
1. Add backend `.env` key: `EMERGENT_LLM_KEY=...`; ensure `load_dotenv()` usage.
2. Create `test_core.py` (standalone, runnable) using `emergentintegrations.llm.chat`:
   - Configure chat: `with_model("anthropic", "claude-sonnet-4-6")`.
   - Use **streaming** (`stream_message`) but also capture full text to validate.
3. Implement 5 functions + validations:
   - `draft_email(prompt, tone, length) -> text`
   - `budget_json(income, bills, variable_expenses) -> JSON` (strict schema; parse + validate required keys)
   - `parse_schedule_nl(text, tz) -> JSON` (title, start, end, location, attendees?, recurrence?)
   - `reminder_suggestions(context) -> JSON[]` (items with due_at, priority, source)
   - `autofill_form(profile, form_questions) -> JSON` (question->answer mapping + confidence)
4. Add robust prompting for **JSON-only** outputs (no prose), plus retry-on-parse-fail (max 2).
5. Run the script with sample inputs; iterate prompts until:
   - JSON parses consistently
   - fields are complete + reasonable
   - schedule parsing handles ambiguous inputs (asks clarifying question OR returns `needs_clarification=true`).

**User stories (POC)**
1. As a user, I can input “Write a polite email asking for a meeting” and get a usable draft.
2. As a user, I can enter income + bills and get a budget plan as valid JSON.
3. As a user, I can type “Dentist next Tue 3pm for 1 hour” and get structured event JSON.
4. As a user, I can paste my upcoming bills and receive reminder suggestions.
5. As a user, I can paste form questions and get autofilled answers from my saved profile.

**Exit to Phase 2 only if:** all 5 tasks succeed with deterministic parsing/validation.

---

### Phase 2 — V1 App Development (FARM) 
**Goal:** Build app around proven AI core; delay payments + real Gmail/Calendar integrations.

**Backend (FastAPI + MongoDB)**
1. Data models/collections: Users, Profile, Events, Bills, Budgets, Reminders, EmailDrafts, AgentChats.
2. Core CRUD APIs:
   - Events: create/list/update/delete
   - Bills: create/list/update/pay/unpay
   - Budgets: store user inputs + AI result snapshot
   - Reminders: create/list/complete
   - Email drafts: create/list
   - Profile: get/update
3. AI endpoints (wrap Phase-1 proven prompts/schemas):
   - `/ai/email-draft` (stream result)
   - `/ai/budget-suggest` (returns JSON)
   - `/ai/parse-event` (returns JSON)
   - `/ai/reminders-suggest` (returns JSON list)
   - `/ai/form-autofill` (returns JSON)
   - `/ai/agent-chat/stream` (agent hub; routes to the right tool/prompt)
4. Streaming: SSE with `X-Accel-Buffering: no`; store chat history in Mongo.

**Frontend (React, mobile-first)**
1. App shell: bottom nav (Dashboard, Calendar, Bills, Assistant, Profile).
2. Dashboard: upcoming events, bills due soon, budget snapshot, active reminders, quick actions.
3. Calendar: event list + add/edit; “Add with AI” NL input.
4. Bills: add recurring/non-recurring bills, due dates, mark paid; auto-generate reminders.
5. Budget: income + expense entry; “Generate budget” uses AI; show allocations + tips.
6. Email Writer: prompt + tone/length → streamed draft; save/copy; draft history.
7. Form Autofill: profile editor + paste form questions → answers table + copy.
8. Assistant (Agent Hub): chat UI with streaming; can create event/budget/email/reminders/autofill.
9. Pricing screen: “Full Automation Mode $9.99/mo” (UI + feature comparison; mocked upgrade state).

**User stories (V1)**
1. As a user, I can ask the Assistant to draft an email and save it to my draft history.
2. As a user, I can type a natural-language schedule request and see it become a calendar event.
3. As a user, I can enter bills and see which are due soon with reminders I can complete.
4. As a user, I can enter income/expenses and receive an AI budget plan I can revisit later.
5. As a user, I can maintain a profile and auto-fill pasted form questions in one click.

**End of Phase 2:** run `testing_agent_v3` for end-to-end flows across all tabs.

---

### Phase 3 — Auth + Hardening + Monetization Prep
**Goal:** Add JWT auth and tighten reliability/UX.

1. Implement email/password auth + JWT; migrate all data to user-scoped queries.
2. Add rate limits + request validation; better error/empty/loading states.
3. Add “automation mode” feature flags (free vs full) to support the paywall logic.
4. Improve agent hub routing: detect intent (email/budget/event/reminder/form) + run correct schema.
5. Add reminder scheduling logic (in-app) + recurring bill handling improvements.

**User stories (Phase 3)**
1. As a user, I can create an account and my data stays private across sessions.
2. As a user, I can log in on a new device and see my events/bills/budgets.
3. As a user, I can see clear errors when AI output is ambiguous and be prompted to clarify.
4. As a user, I can toggle “Full Automation Mode” and see what features unlock.
5. As a user, I can rely on consistent reminders for recurring bills.

**End of Phase 3:** run `testing_agent_v3` again.

---

### Phase 4+ — Integrations & Payments (Later)
1. Stripe subscriptions + webhooks (real $9.99/mo).
2. Real Gmail + Google Calendar integration (OAuth) for send + sync.
3. Push/email notifications; background jobs.

**User stories (Phase 4+)**
1. As a user, I can subscribe and automatically unlock Full Automation Mode.
2. As a user, I can connect Google Calendar and have events sync both ways.
3. As a user, I can connect Gmail and send an approved draft.
4. As a user, I can receive push notifications for due bills and upcoming events.
5. As a user, I can audit what the assistant did (activity log).

---

## 3) Next Actions
1. Create `test_core.py` and iterate prompts until JSON outputs validate reliably.
2. Freeze schemas/prompts from POC into backend AI service module.
3. Build Phase-2 app (frontend + backend) around those proven AI calls; implement SSE streaming.
4. Run `testing_agent_v3`; fix UX/data-flow issues.
5. Add JWT auth (Phase 3) only after core UX is stable.

---

## 4) Success Criteria
**Phase 1:** `test_core.py` passes all 5 AI tasks with consistent JSON parsing + validation.
**Phase 2:** Mobile-first app supports end-to-end flows (schedule → event, bills → reminders, income → budget, prompt → email draft, profile → form autofill, agent chat streaming).
**Phase 3:** Auth works, data is isolated per user, and assistant behavior is reliable with graceful clarification.
**Phase 4+:** Payments + Google integrations work in production-like testing with robust webhook/OAuth handling.
