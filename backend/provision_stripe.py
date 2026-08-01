"""Provision a claimable Stripe sandbox (Flow A) and print the keys + onboarding URL."""
import os, json, urllib.request

base = os.environ["INTEGRATION_PROXY_URL"]
job_id = "a0484128-820c-49c6-8db1-5c794a6b418d"
key = "sk-emergent-90dDe2840Ee2157C57"

req = urllib.request.Request(
    base + "/stripe/sandboxes",
    data=json.dumps({"job_id": job_id}).encode(),
    headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
    method="POST",
)
with urllib.request.urlopen(req) as r:
    sandbox = json.load(r)

print(json.dumps({
    "sandbox_secret_key": sandbox.get("sandbox_secret_key", "")[:14] + "...",
    "sandbox_publishable_key": sandbox.get("sandbox_publishable_key", "")[:14] + "...",
    "sandbox_account_id": sandbox.get("sandbox_account_id"),
    "onboarding_url": sandbox.get("onboarding_url"),
    "has_webhook_secret": bool(sandbox.get("preview_webhook_secret")),
}, indent=2))

# Write env values
env_path = "/app/backend/.env"
lines = open(env_path).read().splitlines()
keys = {
    "STRIPE_SECRET_KEY": sandbox["sandbox_secret_key"],
    "STRIPE_PUBLISHABLE_KEY": sandbox["sandbox_publishable_key"],
    "STRIPE_ACCOUNT_ID": sandbox["sandbox_account_id"],
    "STRIPE_WEBHOOK_SECRET": sandbox["preview_webhook_secret"],
    "STRIPE_MODE": "test",
}
existing = {l.split("=",1)[0]: i for i, l in enumerate(lines) if "=" in l}
for k, v in keys.items():
    line = f"{k}={v}"
    if k in existing:
        lines[existing[k]] = line
    else:
        lines.append(line)
open(env_path, "w").write("\n".join(lines) + "\n")
print("Wrote Stripe env vars.")
