"""Stripe subscription payments (Flow A - claimable sandbox).
Product: Full Automation Mode ($9.99/mo). On successful payment we set the
user's automation_mode=true to unlock premium features.
"""
import os
import stripe
from datetime import datetime, timezone
from fastapi import APIRouter, Request, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional
import logging

import auth

logger = logging.getLogger(__name__)

stripe.api_key = os.environ.get("STRIPE_SECRET_KEY") or "sk_test_emergent"
STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET", "")

# SaaS + US account -> Stripe Managed Payments (full tax handling)
TAX_MODE = "full"

PLAN_LOOKUP_KEY = "automation_monthly"


class CheckoutRequest(BaseModel):
    lookup_key: str = PLAN_LOOKUP_KEY
    origin_url: str


def register_payments(api_router: APIRouter, db):
    async def _unlock_user(user_id: str, session_id: str, subscription_id: str = None):
        if not user_id:
            return
        await db.users.update_one(
            {"id": user_id},
            {"$set": {"automation_mode": True,
                      "subscription_status": "active",
                      "stripe_subscription_id": subscription_id,
                      "subscribed_at": datetime.now(timezone.utc).isoformat()}},
        )
        logger.info(f"Unlocked automation for user {user_id} via session {session_id}")

    @api_router.post("/payments/checkout")
    async def create_checkout(req: CheckoutRequest, user_id: str = Depends(auth.get_current_user_id)):
        prices = stripe.Price.list(lookup_keys=[req.lookup_key], active=True, limit=1).data
        if not prices:
            raise HTTPException(500, f"Price not found: {req.lookup_key}")
        price = prices[0]
        kwargs = dict(
            line_items=[{"price": price.id, "quantity": 1}],
            mode="subscription" if price.recurring else "payment",
            success_url=f"{req.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{req.origin_url}/payment/cancel",
            metadata={"user_id": user_id, "lookup_key": req.lookup_key},
        )
        try:
            if TAX_MODE == "full":
                try:
                    session = stripe.checkout.Session.create(**kwargs, managed_payments={"enabled": True})
                except stripe.error.InvalidRequestError as e:
                    msg = (e.user_message or "").lower()
                    if "managed payments" in msg or "ineligible" in msg:
                        session = stripe.checkout.Session.create(
                            **kwargs, automatic_tax={"enabled": True}, billing_address_collection="required")
                    else:
                        raise
            else:
                session = stripe.checkout.Session.create(**kwargs)
        except stripe.error.StripeError as e:
            logger.exception("checkout create failed")
            raise HTTPException(500, f"Stripe error: {str(e)}")

        await db.payment_transactions.insert_one({
            "session_id": session.id, "user_id": user_id, "lookup_key": req.lookup_key,
            "amount": (price.unit_amount or 0), "currency": price.currency,
            "status": "initiated", "payment_status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        })
        return {"checkout_url": session.url, "session_id": session.id}

    @api_router.get("/payments/status/{session_id}")
    async def get_status(session_id: str):
        record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        if not record:
            raise HTTPException(404, "Transaction not found")
        if record.get("payment_status") != "paid":
            try:
                s = stripe.checkout.Session.retrieve(session_id)
                if s.payment_status == "paid" or s.status == "complete":
                    await db.payment_transactions.update_one(
                        {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                        {"$set": {"status": "completed", "payment_status": "paid",
                                  "stripe_subscription_id": s.subscription,
                                  "updated_at": datetime.now(timezone.utc).isoformat()}},
                    )
                    await _unlock_user(record.get("user_id"), session_id, s.subscription)
                    record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
            except stripe.error.StripeError:
                pass
        return {"session_id": record["session_id"], "status": record["status"],
                "payment_status": record["payment_status"]}

    @api_router.post("/stripe/webhook")
    async def stripe_webhook(request: Request):
        payload = await request.body()
        sig = request.headers.get("stripe-signature", "")
        try:
            event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
        except stripe.error.SignatureVerificationError:
            raise HTTPException(400, "Invalid signature")
        except Exception:
            raise HTTPException(400, "Invalid payload")
        obj, t = event["data"]["object"], event["type"]
        if t == "checkout.session.completed":
            await db.payment_transactions.update_one(
                {"session_id": obj["id"], "payment_status": {"$ne": "paid"}},
                {"$set": {"status": "completed", "payment_status": obj.get("payment_status", "paid"),
                          "stripe_subscription_id": obj.get("subscription"),
                          "updated_at": datetime.now(timezone.utc).isoformat()}},
            )
            uid = (obj.get("metadata") or {}).get("user_id")
            await _unlock_user(uid, obj["id"], obj.get("subscription"))
        elif t == "checkout.session.async_payment_succeeded":
            await db.payment_transactions.update_one({"session_id": obj["id"]},
                {"$set": {"payment_status": "paid", "updated_at": datetime.now(timezone.utc).isoformat()}})
        elif t == "checkout.session.async_payment_failed":
            await db.payment_transactions.update_one({"session_id": obj["id"]},
                {"$set": {"status": "failed", "payment_status": "failed", "updated_at": datetime.now(timezone.utc).isoformat()}})
        elif t == "checkout.session.expired":
            await db.payment_transactions.update_one({"session_id": obj["id"]},
                {"$set": {"status": "expired", "payment_status": "expired", "updated_at": datetime.now(timezone.utc).isoformat()}})
        return {"status": "ok"}
