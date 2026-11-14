#!/usr/bin/env bash
# Put a fresh Meta user token into ~/marketing/ads/meta/.env.local as META_ACCESS_TOKEN.
# The token comes from the CLIPBOARD (copy it in the Graph API Explorer first), is checked
# against Meta (/me, /me/permissions, debug_token) and only then written. Nothing prints the
# token; the old file is kept as .env.local.bak.
#   usage: ~/marketing/ads/meta/set-token.sh
set -euo pipefail
ALLOW_SHORT=0; [ "${1:-}" = "--allow-short" ] && ALLOW_SHORT=1; export ALLOW_SHORT
ENV="$HOME/marketing/ads/meta/.env.local"
NEED="ads_management ads_read business_management pages_read_engagement"
TOKEN="$(pbpaste | tr -d '[:space:]')"
[ -n "$TOKEN" ] || { echo "clipboard is empty: copy the token first"; exit 1; }
case "$TOKEN" in EAA*) ;; *) echo "clipboard does not hold a Meta token (should start with EAA)"; exit 1;; esac

python3 - "$TOKEN" "$ENV" "$NEED" <<'PY'
import json, os, re, sys, shutil, urllib.request, urllib.parse, datetime
tok, env, need = sys.argv[1], sys.argv[2], sys.argv[3].split()
def get(path, **q):
    q["access_token"] = tok
    url = f"https://graph.facebook.com/v23.0/{path}?{urllib.parse.urlencode(q)}"
    try:
        with urllib.request.urlopen(url, timeout=20) as r: return json.load(r)
    except urllib.error.HTTPError as e: return json.load(e)
me = get("me", fields="id,name")
if "error" in me: sys.exit(f"Meta refuses the token: {me['error'].get('message')}")
perms = {p["permission"] for p in get("me/permissions").get("data", []) if p.get("status") == "granted"}
dbg = get("debug_token", input_token=tok).get("data", {})
exp = dbg.get("expires_at") or 0
app = dbg.get("application") or dbg.get("app_id")
missing = [p for p in need if p not in perms]
print(f"user: {me.get('name')} · app: {app} · expires: {'never' if not exp else datetime.datetime.fromtimestamp(exp).strftime('%Y-%m-%d %H:%M')}")
print(f"permissions: {', '.join(sorted(p for p in perms if p in need)) or '-'}")
if missing: sys.exit(f"MISSING: {', '.join(missing)} -> add them in the Explorer, generate again, copy, rerun. Nothing written.")
# uploads run on versipellix (890337967464761, Live); intellixOne is in development mode and Meta refuses ad creatives (2026-11-12)
if str(dbg.get("app_id")) != "890337967464761":
    sys.exit(f"WRONG APP: this token is from '{app}' (app {dbg.get('app_id')}). In the Graph API Explorer pick 'Meta App' = versipellix (890337967464761), generate, extend, copy, rerun. Nothing written.")
# a short-lived token is EXCHANGED here for a ~60-day one with the app secret in the env file
# (fb_exchange_token, the same thing the Debugger's Extend button does; 2026-11-13: copying the extended token by hand failed twice)
if exp and (exp - datetime.datetime.now().timestamp()) < 24 * 3600:
    envs = dict(re.findall(r"(?m)^([A-Z_]+)=(.*)$", open(env).read())) if os.path.exists(env) else {}
    if envs.get("META_APP_ID") == str(dbg.get("app_id")) and envs.get("META_APP_SECRET"):
        q = urllib.parse.urlencode({"grant_type": "fb_exchange_token", "client_id": envs["META_APP_ID"],
                                    "client_secret": envs["META_APP_SECRET"].strip().strip('"'), "fb_exchange_token": tok})
        try:
            with urllib.request.urlopen(f"https://graph.facebook.com/v23.0/oauth/access_token?{q}", timeout=20) as r: res = json.load(r)
        except urllib.error.HTTPError as e: res = json.load(e)
        if res.get("access_token"):
            tok = res["access_token"]
            dbg = get("debug_token", input_token=tok).get("data", {})
            exp = dbg.get("expires_at") or 0
            print(f"extended: new token expires {'never' if not exp else datetime.datetime.fromtimestamp(exp).strftime('%Y-%m-%d %H:%M')}")
        else:
            print(f"extend failed: {(res.get('error') or {}).get('message')}")
# a short-lived token is refused unless --allow-short (2026-11-12: an "extended" token turned out to expire the same hour)
if exp and (exp - datetime.datetime.now().timestamp()) < 24 * 3600 and os.environ.get("ALLOW_SHORT") != "1":
    sys.exit("REFUSED: this token expires within 24 h, so it is NOT extended. Access Token Debugger -> Debug -> 'Extend Access Token' at the bottom -> copy the NEW token shown below the button -> rerun. (Use --allow-short to save it anyway.) Nothing written.")
os.makedirs(os.path.dirname(env), exist_ok=True)
s = open(env).read() if os.path.exists(env) else ""
if s: shutil.copy2(env, env + ".bak")
line = "META_ACCESS_TOKEN=" + tok
s = re.sub(r"(?m)^META_ACCESS_TOKEN=.*$", line, s) if re.search(r"(?m)^META_ACCESS_TOKEN=", s) else (s.rstrip("\n") + "\n" + line + "\n")
fd = os.open(env + ".tmp", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f: f.write(s)
os.replace(env + ".tmp", env)
print(f"written to {env} (old file kept as .env.local.bak) · token length {len(tok)}")
if exp and (exp - datetime.datetime.now().timestamp()) < 3 * 3600:
    print("note: short-lived token (~1 h). For ~60 days: Explorer -> (i) -> Open in Access Token Tool -> Extend, copy, rerun.")
PY
printf '' | pbcopy   # clear the clipboard so the token does not linger
echo "clipboard cleared"
