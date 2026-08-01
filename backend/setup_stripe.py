"""Idempotent Stripe catalog setup for Auto's $9.99/mo Full Automation Mode."""
import os
import stripe
from dotenv import load_dotenv

load_dotenv("/app/backend/.env")
stripe.api_key = os.environ["STRIPE_SECRET_KEY"]

acct = stripe.Account.retrieve()
print("Account country:", acct.get("country"))

CATALOG = [
    {
        "emergent_product_id": "full_automation",
        "name": "Full Automation Mode",
        "tax_code": "txcd_10103001",  # SaaS
        "prices": [
            {"lookup_key": "automation_monthly", "amount": 999, "currency": "usd", "interval": "month"},
        ],
    },
]


def get_or_create_product(entry):
    for p in stripe.Product.list(active=True).auto_paging_iter():
        if p.to_dict().get("metadata", {}).get("emergent_product_id") == entry["emergent_product_id"]:
            return p
    return stripe.Product.create(
        name=entry["name"], tax_code=entry.get("tax_code"),
        metadata={"managed_by": "emergent", "emergent_product_id": entry["emergent_product_id"]},
    )


for entry in CATALOG:
    product = get_or_create_product(entry)
    print("Product:", product.id, product.name)
    for p in entry["prices"]:
        existing = stripe.Price.list(lookup_keys=[p["lookup_key"]], active=True, limit=1).data
        if existing and (existing[0].unit_amount != p["amount"] or existing[0].currency != p["currency"]):
            stripe.Price.modify(existing[0].id, active=False)
            existing = []
        if not existing:
            kwargs = dict(product=product.id, unit_amount=p["amount"], currency=p["currency"],
                          lookup_key=p["lookup_key"], transfer_lookup_key=True)
            if p.get("interval"):
                kwargs["recurring"] = {"interval": p["interval"]}
            price = stripe.Price.create(**kwargs)
            print("  Created price:", price.id, p["lookup_key"], p["amount"])
        else:
            print("  Price exists:", existing[0].id, p["lookup_key"])

print("Catalog setup complete.")
