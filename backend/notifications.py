"""In-app Smart Notifications + background scheduler.
Premium ("Full Automation Mode") users get auto-generated nudges:
  - Bills due within 3 days (unpaid)
  - Events starting within 1 hour
Delivery is in-app (bell + notifications center). Email/web-push can be
layered on later by calling _create_notification from a delivery worker.
"""
import uuid
import logging
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from apscheduler.schedulers.asyncio import AsyncIOScheduler

import auth

logger = logging.getLogger(__name__)

BILL_LEAD_DAYS = 3
EVENT_LEAD_MINUTES = 60


def _parse_dt(s):
    if not s:
        return None
    try:
        dt = datetime.fromisoformat(str(s).replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except Exception:
        return None


async def _exists(db, user_id, ref_id, ntype):
    return await db.notifications.find_one({"user_id": user_id, "ref_id": ref_id, "type": ntype}) is not None


async def _create(db, user_id, ntype, title, body, ref_id):
    doc = {
        "id": str(uuid.uuid4()), "user_id": user_id, "type": ntype,
        "title": title, "body": body, "ref_id": ref_id, "read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.notifications.insert_one(doc)
    return doc


async def scan_and_notify(db):
    """Scan bills + events for premium users and create in-app notifications."""
    now = datetime.now(timezone.utc)
    try:
        users = await db.users.find({"automation_mode": True}, {"_id": 0, "id": 1}).to_list(5000)
        for u in users:
            uid = u["id"]
            # Bills due within lead window (unpaid)
            bills = await db.bills.find({"user_id": uid, "paid": {"$ne": True}}, {"_id": 0}).to_list(1000)
            for b in bills:
                due = _parse_dt(b.get("due_date"))
                if not due:
                    continue
                days = (due.date() - now.date()).days
                if 0 <= days <= BILL_LEAD_DAYS:
                    if not await _exists(db, uid, b["id"], "bill_due"):
                        when = "today" if days == 0 else (f"in {days} day" + ("s" if days != 1 else ""))
                        await _create(db, uid, "bill_due",
                                      f"Bill due {when}: {b.get('name','Bill')}",
                                      f"${b.get('amount',0):,.2f} is due {when}.", b["id"])
            # Events starting within lead minutes
            events = await db.events.find({"user_id": uid}, {"_id": 0}).to_list(2000)
            for e in events:
                start = _parse_dt(e.get("start"))
                if not start:
                    continue
                delta = (start - now).total_seconds() / 60.0
                if 0 <= delta <= EVENT_LEAD_MINUTES:
                    if not await _exists(db, uid, e["id"], "event_soon"):
                        mins = int(round(delta))
                        await _create(db, uid, "event_soon",
                                      f"Starting soon: {e.get('title','Event')}",
                                      f"Begins in ~{mins} min" + (f" at {e['location']}" if e.get('location') else "") + ".",
                                      e["id"])
    except Exception:
        logger.exception("scan_and_notify failed")


def start_scheduler(db):
    scheduler = AsyncIOScheduler(timezone="UTC")
    scheduler.add_job(lambda: scan_and_notify(db), "interval", minutes=2, id="scan_notify",
                      next_run_time=datetime.now(timezone.utc) + timedelta(seconds=10))
    scheduler.start()
    logger.info("Notification scheduler started (every 2 min)")
    return scheduler


def register_notifications(api_router: APIRouter, db):
    @api_router.get("/notifications")
    async def list_notifications(user_id: str = Depends(auth.get_current_user_id)):
        items = await db.notifications.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
        unread = sum(1 for n in items if not n.get("read"))
        return {"notifications": items, "unread": unread}

    @api_router.post("/notifications/{notification_id}/read")
    async def mark_read(notification_id: str, user_id: str = Depends(auth.get_current_user_id)):
        await db.notifications.update_one({"id": notification_id, "user_id": user_id}, {"$set": {"read": True}})
        return {"ok": True}

    @api_router.post("/notifications/read-all")
    async def mark_all_read(user_id: str = Depends(auth.get_current_user_id)):
        await db.notifications.update_many({"user_id": user_id, "read": {"$ne": True}}, {"$set": {"read": True}})
        return {"ok": True}

    @api_router.delete("/notifications/{notification_id}")
    async def delete_notification(notification_id: str, user_id: str = Depends(auth.get_current_user_id)):
        await db.notifications.delete_one({"id": notification_id, "user_id": user_id})
        return {"ok": True}

    @api_router.post("/notifications/scan-now")
    async def scan_now(user_id: str = Depends(auth.get_current_user_id)):
        """Trigger a scan immediately (used after adding a bill/event or for testing)."""
        await scan_and_notify(db)
        items = await db.notifications.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
        unread = sum(1 for n in items if not n.get("read"))
        return {"notifications": items, "unread": unread}
