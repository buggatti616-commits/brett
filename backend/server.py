from fastapi import FastAPI, APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
from pathlib import Path
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import models as M
from models import now_iso, gen_id
import auth
import ai_service
import payments as payments_mod
import notifications as notifications_mod

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Auto - AI Automation Assistant")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

SSE_HEADERS = {"Cache-Control": "no-cache", "X-Accel-Buffering": "no", "Connection": "keep-alive"}


def clean(doc: dict) -> dict:
    """Remove Mongo _id and ensure JSON-serializable."""
    if not doc:
        return doc
    doc.pop("_id", None)
    return doc


# ==================== AUTH ====================
@api_router.post("/auth/signup")
async def signup(data: M.SignupInput):
    existing = await db.users.find_one({"email": data.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    user = {
        "id": gen_id(),
        "email": data.email.lower(),
        "name": data.name or data.email.split("@")[0],
        "password": auth.hash_password(data.password),
        "automation_mode": False,
        "created_at": now_iso(),
    }
    await db.users.insert_one(user)
    # create empty profile
    await db.profiles.insert_one({
        "user_id": user["id"], "full_name": user["name"], "email": user["email"],
        "created_at": now_iso(),
    })
    token = auth.create_token(user["id"])
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"],
                                     "automation_mode": False, "created_at": user["created_at"]}}


@api_router.post("/auth/login")
async def login(data: M.LoginInput):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user or not auth.verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = auth.create_token(user["id"])
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"],
                                     "automation_mode": user.get("automation_mode", False),
                                     "subscription_status": user.get("subscription_status", "inactive"),
                                     "created_at": user["created_at"]}}


@api_router.get("/auth/me")
async def me(user_id: str = Depends(auth.get_current_user_id)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user["id"], "email": user["email"], "name": user["name"],
            "automation_mode": user.get("automation_mode", False),
            "subscription_status": user.get("subscription_status", "inactive"),
            "created_at": user["created_at"]}


@api_router.post("/auth/automation-mode")
async def toggle_automation(payload: dict, user_id: str = Depends(auth.get_current_user_id)):
    enabled = bool(payload.get("enabled", True))
    if enabled:
        # Enabling requires an active subscription (payment). Disabling is always allowed.
        user = await db.users.find_one({"id": user_id})
        if not user or user.get("subscription_status") != "active":
            raise HTTPException(status_code=402, detail="Subscription required to enable Full Automation Mode")
    await db.users.update_one({"id": user_id}, {"$set": {"automation_mode": enabled}})
    return {"automation_mode": enabled}


# ==================== PROFILE ====================
@api_router.get("/profile")
async def get_profile(user_id: str = Depends(auth.get_current_user_id)):
    prof = await db.profiles.find_one({"user_id": user_id})
    if not prof:
        prof = {"user_id": user_id}
        await db.profiles.insert_one(dict(prof))
    return clean(prof)


@api_router.put("/profile")
async def update_profile(data: M.ProfileUpdate, user_id: str = Depends(auth.get_current_user_id)):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    updates["updated_at"] = now_iso()
    await db.profiles.update_one({"user_id": user_id}, {"$set": updates}, upsert=True)
    prof = await db.profiles.find_one({"user_id": user_id})
    return clean(prof)


# ==================== EVENTS ====================
@api_router.get("/events")
async def list_events(user_id: str = Depends(auth.get_current_user_id)):
    events = await db.events.find({"user_id": user_id}, {"_id": 0}).sort("start", 1).to_list(1000)
    return events


@api_router.post("/events", status_code=201)
async def create_event(data: M.EventInput, user_id: str = Depends(auth.get_current_user_id)):
    doc = data.model_dump()
    doc.update({"id": gen_id(), "user_id": user_id, "created_at": now_iso()})
    await db.events.insert_one(dict(doc))
    return clean(doc)


@api_router.put("/events/{event_id}")
async def update_event(event_id: str, data: M.EventInput, user_id: str = Depends(auth.get_current_user_id)):
    updates = data.model_dump()
    res = await db.events.update_one({"id": event_id, "user_id": user_id}, {"$set": updates})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    doc = await db.events.find_one({"id": event_id})
    return clean(doc)


@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str, user_id: str = Depends(auth.get_current_user_id)):
    await db.events.delete_one({"id": event_id, "user_id": user_id})
    return {"ok": True}


@api_router.post("/ai/parse-event")
async def ai_parse_event(data: M.EventParseInput, user_id: str = Depends(auth.get_current_user_id)):
    try:
        parsed = await ai_service.parse_event(data.text, data.tz)
        return parsed
    except Exception as e:
        logger.exception("parse-event failed")
        raise HTTPException(status_code=500, detail=f"Could not parse: {str(e)}")


# ==================== BILLS ====================
@api_router.get("/bills")
async def list_bills(user_id: str = Depends(auth.get_current_user_id)):
    bills = await db.bills.find({"user_id": user_id}, {"_id": 0}).sort("due_date", 1).to_list(1000)
    return bills


@api_router.post("/bills", status_code=201)
async def create_bill(data: M.BillInput, user_id: str = Depends(auth.get_current_user_id)):
    doc = data.model_dump()
    doc.update({"id": gen_id(), "user_id": user_id, "created_at": now_iso()})
    await db.bills.insert_one(dict(doc))
    return clean(doc)


@api_router.put("/bills/{bill_id}")
async def update_bill(bill_id: str, data: M.BillUpdate, user_id: str = Depends(auth.get_current_user_id)):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    res = await db.bills.update_one({"id": bill_id, "user_id": user_id}, {"$set": updates})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bill not found")
    doc = await db.bills.find_one({"id": bill_id})
    return clean(doc)


@api_router.delete("/bills/{bill_id}")
async def delete_bill(bill_id: str, user_id: str = Depends(auth.get_current_user_id)):
    await db.bills.delete_one({"id": bill_id, "user_id": user_id})
    return {"ok": True}


# ==================== REMINDERS ====================
@api_router.get("/reminders")
async def list_reminders(user_id: str = Depends(auth.get_current_user_id)):
    rems = await db.reminders.find({"user_id": user_id}, {"_id": 0}).sort("due_at", 1).to_list(1000)
    return rems


@api_router.post("/reminders")
async def create_reminder(data: M.ReminderInput, user_id: str = Depends(auth.get_current_user_id)):
    doc = data.model_dump()
    doc.update({"id": gen_id(), "user_id": user_id, "created_at": now_iso()})
    await db.reminders.insert_one(dict(doc))
    return clean(doc)


@api_router.put("/reminders/{reminder_id}")
async def update_reminder(reminder_id: str, data: M.ReminderUpdate, user_id: str = Depends(auth.get_current_user_id)):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    res = await db.reminders.update_one({"id": reminder_id, "user_id": user_id}, {"$set": updates})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Reminder not found")
    doc = await db.reminders.find_one({"id": reminder_id})
    return clean(doc)


@api_router.delete("/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str, user_id: str = Depends(auth.get_current_user_id)):
    await db.reminders.delete_one({"id": reminder_id, "user_id": user_id})
    return {"ok": True}


@api_router.post("/ai/reminders-suggest")
async def ai_reminders_suggest(data: M.ReminderSuggestInput, user_id: str = Depends(auth.get_current_user_id)):
    try:
        return {"reminders": await ai_service.suggest_reminders(data.context)}
    except Exception as e:
        logger.exception("reminders-suggest failed")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== BUDGET ====================
@api_router.get("/budget")
async def get_budget(user_id: str = Depends(auth.get_current_user_id)):
    doc = await db.budgets.find_one({"user_id": user_id}, {"_id": 0}, sort=[("updated_at", -1)])
    return doc or {}


@api_router.post("/ai/budget-suggest")
async def ai_budget_suggest(data: M.BudgetGenInput, user_id: str = Depends(auth.get_current_user_id)):
    try:
        fixed = [i.model_dump() for i in data.fixed_bills]
        variable = [i.model_dump() for i in data.variable_expenses]
        result = await ai_service.generate_budget(data.income, data.currency, fixed, variable, data.goal)
        # persist snapshot
        doc = {
            "id": gen_id(), "user_id": user_id,
            "inputs": data.model_dump(), "result": result, "updated_at": now_iso(),
        }
        await db.budgets.update_one({"user_id": user_id}, {"$set": doc}, upsert=True)
        return result
    except Exception as e:
        logger.exception("budget-suggest failed")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== EMAIL DRAFTS ====================
@api_router.get("/email-drafts")
async def list_drafts(user_id: str = Depends(auth.get_current_user_id)):
    drafts = await db.email_drafts.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return drafts


@api_router.post("/email-drafts")
async def save_draft(data: M.EmailDraftInput, user_id: str = Depends(auth.get_current_user_id)):
    doc = data.model_dump()
    doc.update({"id": gen_id(), "user_id": user_id, "created_at": now_iso()})
    await db.email_drafts.insert_one(dict(doc))
    return clean(doc)


@api_router.delete("/email-drafts/{draft_id}")
async def delete_draft(draft_id: str, user_id: str = Depends(auth.get_current_user_id)):
    await db.email_drafts.delete_one({"id": draft_id, "user_id": user_id})
    return {"ok": True}


@api_router.post("/ai/email-draft/stream")
async def ai_email_stream(data: M.EmailGenInput, user_id: str = Depends(auth.get_current_user_id)):
    async def gen():
        try:
            async for chunk in ai_service.stream_email_draft(data.prompt, data.tone, data.length):
                yield f"data: {json.dumps({'delta': chunk})}\n\n"
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            logger.exception("email stream failed")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    return StreamingResponse(gen(), media_type="text/event-stream", headers=SSE_HEADERS)


# ==================== FORM AUTOFILL ====================
@api_router.post("/ai/form-autofill")
async def ai_form_autofill(data: M.AutofillInput, user_id: str = Depends(auth.get_current_user_id)):
    prof = await db.profiles.find_one({"user_id": user_id}, {"_id": 0}) or {}
    prof.pop("user_id", None)
    try:
        return await ai_service.autofill_form(prof, data.questions)
    except Exception as e:
        logger.exception("autofill failed")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== AGENT CHAT ====================
@api_router.get("/agent-chat")
async def get_chat_history(user_id: str = Depends(auth.get_current_user_id)):
    msgs = await db.agent_chats.find({"user_id": user_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    return msgs


@api_router.delete("/agent-chat")
async def clear_chat(user_id: str = Depends(auth.get_current_user_id)):
    await db.agent_chats.delete_many({"user_id": user_id})
    return {"ok": True}


@api_router.post("/agent-chat/stream")
async def agent_chat_stream(data: M.AgentChatInput, user_id: str = Depends(auth.get_current_user_id)):
    user = await db.users.find_one({"id": user_id})
    user_name = (user or {}).get("name", "there")
    history = await db.agent_chats.find({"user_id": user_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    # save user message
    await db.agent_chats.insert_one({
        "id": gen_id(), "user_id": user_id, "role": "user",
        "content": data.message, "created_at": now_iso(),
    })

    async def gen():
        full = ""
        try:
            async for chunk in ai_service.stream_agent_chat(data.message, history, user_name):
                full += chunk
                yield f"data: {json.dumps({'delta': chunk})}\n\n"
            await db.agent_chats.insert_one({
                "id": gen_id(), "user_id": user_id, "role": "assistant",
                "content": full, "created_at": now_iso(),
            })
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            logger.exception("agent chat failed")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    return StreamingResponse(gen(), media_type="text/event-stream", headers=SSE_HEADERS)


# ==================== DASHBOARD ====================
@api_router.get("/dashboard")
async def dashboard(user_id: str = Depends(auth.get_current_user_id)):
    now = datetime.now(timezone.utc)
    events = await db.events.find({"user_id": user_id}, {"_id": 0}).sort("start", 1).to_list(1000)
    bills = await db.bills.find({"user_id": user_id}, {"_id": 0}).sort("due_date", 1).to_list(1000)
    reminders = await db.reminders.find({"user_id": user_id, "done": {"$ne": True}}, {"_id": 0}).sort("due_at", 1).to_list(1000)
    budget = await db.budgets.find_one({"user_id": user_id}, {"_id": 0}, sort=[("updated_at", -1)])

    # upcoming events (future)
    upcoming = []
    for e in events:
        try:
            if datetime.fromisoformat(e["start"].replace("Z", "+00:00")) >= now - (now - now):
                pass
        except Exception:
            pass
    upcoming = [e for e in events if _future(e.get("start"), now)][:5]

    unpaid = [b for b in bills if not b.get("paid")]
    due_soon = sorted(unpaid, key=lambda b: b.get("due_date", ""))[:5]
    total_unpaid = sum(float(b.get("amount", 0)) for b in unpaid)

    return {
        "upcoming_events": upcoming,
        "bills_due": due_soon,
        "total_unpaid": total_unpaid,
        "unpaid_count": len(unpaid),
        "active_reminders": reminders[:5],
        "reminder_count": len(reminders),
        "budget": budget or {},
        "event_count": len(events),
        "bill_count": len(bills),
    }


def _future(start_str, now):
    if not start_str:
        return False
    try:
        dt = datetime.fromisoformat(start_str.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt >= now.replace(hour=0, minute=0, second=0, microsecond=0)
    except Exception:
        return True


@api_router.get("/")
async def root():
    return {"message": "Auto API running"}


# Register payment + notification routers, then include everything
payments_mod.register_payments(api_router, db)
notifications_mod.register_notifications(api_router, db)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def seed_demo():
    """Seed a demo account for testing (idempotent)."""
    demo_email = "demo@auto.app"
    existing = await db.users.find_one({"email": demo_email})
    if not existing:
        uid = gen_id()
        await db.users.insert_one({
            "id": uid, "email": demo_email, "name": "Demo User",
            "password": auth.hash_password("demo1234"),
            "automation_mode": True, "subscription_status": "active",
            "created_at": now_iso(),
        })
        await db.profiles.insert_one({
            "user_id": uid, "full_name": "Demo User", "email": demo_email,
            "phone": "+1-555-0100", "address": "100 Market St", "city": "San Francisco",
            "state": "CA", "zip_code": "94105", "country": "USA",
            "occupation": "Product Manager", "company": "Acme Inc", "created_at": now_iso(),
        })
        logger.info("Seeded demo user demo@auto.app / demo1234")
    else:
        # keep demo subscription active across restarts
        await db.users.update_one({"email": demo_email},
                                  {"$set": {"subscription_status": "active", "automation_mode": True}})
    # Start the in-app notification scheduler
    try:
        app.state.scheduler = notifications_mod.start_scheduler(db)
    except Exception:
        logger.exception("Failed to start notification scheduler")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
