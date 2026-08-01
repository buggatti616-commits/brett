# plan.md — Personal AI Automation Assistant (Mobile-First Web App)

## 1) Objectives
- ✅ Prove the **AI core workflow** works reliably with Anthropic Claude (`claude-sonnet-4-6`) via `emergentintegrations` + `EMERGENT_LLM_KEY`.
- ✅ Build a **mobile-first responsive web app (FARM)** around the proven AI core: scheduling, reminders, bills, budgets, email drafts, form autofill, and a streaming agent hub.
- ✅ Deliver a v1 UX that supports a $9.99/mo “Full Automation Mode” upgrade screen (**mocked upgrade** in v1; real billing later).
- 🔜 Prepare next iteration: reliability hardening, polish, then real monetization (Stripe) and real Gmail/Google Calendar integration.

---

## 2) Implementation Steps

### Phase 1 — Core AI POC (Isolation; must pass before app) ✅ COMPLETE
**Goal:** Single script `test_core.py` validates 5 AI task types + structured outputs.

**Implemented**
1. ✅ Added backend `.env` key: `EMERGENT_LLM_KEY=...`; ensured `load_dotenv()` usage.
2. ✅ Created `test_core.py` (standalone, runnable) using `emergentintegrations.llm.chat`:
   - Configured chat: `with_model("anthropic", "claude-sonnet-4-6")`.
   - Used deterministic JSON prompting + parsing helpers.
3. ✅ Implemented 5 tasks + validations:
   - `draft_email(prompt, tone, length) -> text`
   - `budget_json(income, bills, variable_expenses) -> JSON`
   - `parse_schedule_nl(text, tz) -> JSON`
   - `reminder_suggestions(context) -> JSON[]`
   - `autofill_form(profile, form_questions) -> JSON`
4. ✅ Added retry/backoff to handle transient provider limits.
5. ✅ Ran and iterated until all 5 tasks pass reliably.

**Exit criteria:** ✅ Met — all 5 tasks succeed with consistent parsing/validation.

---

### Phase 2 — V1 App Development (FARM) ✅ COMPLETE
**Goal:** Build app around proven AI core; v1 generates drafts and manages in-app scheduling/reminders. (Real Gmail/Calendar later.)

**Backend (FastAPI + MongoDB)** ✅ Implemented
1. ✅ Data models/collections: Users, Profile, Events, Bills, Budgets, Reminders, EmailDrafts, AgentChats.
2. ✅ Core CRUD APIs:
   - Events: create/list/update/delete
   - Bills: create/list/update/mark paid/delete
   - Budgets: persist AI result snapshot + retrieve latest
   - Reminders: create/list/update/complete/delete
   - Email drafts: create/list/delete
   - Profile: get/update
3. ✅ AI endpoints (Claude-backed):
   - `POST /api/ai/email-draft/stream` (SSE streaming)
   - `POST /api/ai/budget-suggest` (JSON)
   - `POST /api/ai/parse-event` (JSON)
   - `POST /api/ai/reminders-suggest` (JSON list)
   - `POST /api/ai/form-autofill` (JSON)
   - `POST /api/agent-chat/stream` (SSE streaming)
4. ✅ Streaming support: SSE with `X-Accel-Buffering: no`; chat persisted in Mongo.
5. ✅ Auth included in Phase 2 (moved up from original plan): email/password + JWT.
6. ✅ Seeded demo account for testing:
   - `demo@auto.app / demo1234` (created at backend startup; can be removed before production).

**Frontend (React, mobile-first)** ✅ Implemented
1. ✅ Mobile-native app shell: fixed 5-tab bottom nav (Home, Calendar, Assistant, Money, More) + sticky top bar.
2. ✅ Login/Signup (email/password) + demo login.
3. ✅ Dashboard: upcoming events, bills due, budget snapshot, reminders, quick actions.
4. ✅ Assistant: streaming chat UI + suggested prompts + lightweight `**bold**` rendering.
5. ✅ Calendar: month view + agenda list + “Add with AI” parse preview + save.
6. ✅ Money:
   - Bills: add/edit/mark paid/delete, due-soon states
   - Budget: inputs + AI generate + donut chart + tips
7. ✅ Email Writer: streaming draft generation + copy/save + draft history.
8. ✅ Form Autofill: uses stored profile + generates answer list with confidence.
9. ✅ Reminders: add/manual + AI suggestions, complete/dismiss.
10. ✅ Pricing: “Full Automation Mode $9.99/mo” screen + feature comparison + mocked upgrade (toggles `automation_mode`).
11. ✅ Settings: automation toggle + theme (dark mode) + sign out.
12. ✅ Profile editor for autofill.

**Testing (End of Phase 2)** ✅ Complete
- ✅ `testing_agent_v3` passed:
  - Backend: **100% (32/32)**
  - Frontend: core flows verified end-to-end

**User stories (V1)** ✅ All supported
1. Draft an email and save it.
2. Natural-language scheduling → calendar event.
3. Bills tracked + due soon + mark paid.
4. Income/expenses → AI budget plan (persisted).
5. Profile → one-click form autofill.

---

### Phase 3 — Hardening + Monetization Prep (Next) 🔜
**Goal:** Improve production readiness, reliability, and the paywall/feature gating.

1. Reliability + resilience
   - Add request rate limiting and per-user quotas (especially AI streaming endpoints).
   - Add robust server-side validation + stricter schemas.
   - Improve retry/timeout behavior and user-facing error states.
2. UX + polish
   - Markdown rendering enhancements (lists/links) or adopt a safe minimal renderer.
   - Accessibility review (focus states, ARIA for icon buttons, keyboard navigation).
   - Better empty states + onboarding tips.
3. Feature gating
   - Enforce free vs “Full Automation Mode” limits (server-side), not only UI.
4. Observability
   - Add structured logs + request IDs; basic analytics/events.
5. Data safety
   - Add export/delete-account endpoints.

**User stories (Phase 3)**
1. As a user, I get consistent AI results and clear guidance when something is ambiguous.
2. As a user, I can clearly see what’s included in free vs paid.
3. As a user, I can export or delete my data.
4. As a user, the app feels faster/more polished (better loading and error states).
5. As a user, I can trust the app with bills/budget info (privacy + controls).

**End of Phase 3:** re-run `testing_agent_v3` with load/latency checks.

---

### Phase 4+ — Integrations & Payments (Later) 🔜
1. Stripe subscriptions + webhooks (real $9.99/mo, enforce entitlements).
2. Real Gmail integration (OAuth) for sending approved drafts.
3. Real Google Calendar integration (OAuth) for sync.
4. Notifications
   - Push/email notifications + background jobs (bill due, upcoming events, reminders).
5. Audit log
   - Activity feed: “what the assistant did” and when.

**User stories (Phase 4+)**
1. As a user, I can subscribe and unlock Full Automation Mode automatically.
2. As a user, I can connect Google Calendar and sync events.
3. As a user, I can connect Gmail and send an approved draft.
4. As a user, I receive notifications for due bills and upcoming events.
5. As a user, I can audit assistant actions.

---

## 3) Next Actions
1. ✅ (Done) POC + schemas validated; integrated into backend AI service.
2. ✅ (Done) Build and ship v1 app + streaming endpoints.
3. ✅ (Done) End-to-end test with `testing_agent_v3`.
4. 🔜 Remove/guard demo seed account before production release.
5. 🔜 Implement Phase 3 hardening (quotas, feature gating, observability).
6. 🔜 Build Phase 4 monetization + Google integrations.

---

## 4) Success Criteria
- ✅ **Phase 1:** `test_core.py` passes all 5 AI tasks with consistent JSON parsing + validation.
- ✅ **Phase 2:** Mobile-first app supports end-to-end flows (schedule → event, bills → reminders, income → budget, prompt → email draft, profile → form autofill, agent chat streaming).
- 🔜 **Phase 3:** App is production-hardened: stable AI endpoints, enforced feature gating, strong UX/error handling, and privacy controls.
- 🔜 **Phase 4+:** Real subscriptions + OAuth integrations + notifications + audit log operating reliably in production-like conditions.
