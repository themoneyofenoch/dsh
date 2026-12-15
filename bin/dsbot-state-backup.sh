#!/bin/bash
# Nightly DS Bot state copy into the private repo themoneyofenoch/dsbot.
# Reads only state.json. Never touches secrets.
set -u
W=/Users/nakfaai/Developer/backups/dsbot-state
SRC=/Users/nakfaai/.dsh/bot/state.json
STAMP=$(date '+%Y%m%d-%H%M')
DAY=$(date '+%Y%m%d')
LOG="$W/state/health.log"
cd "$W" || exit 1
mkdir -p state

read -r BOTS ROOMS CHATS <<<"$(python3 - "$SRC" <<'PY' 2>/dev/null || echo "-1 -1 -1"
import json,sys
d=json.load(open(sys.argv[1]))
chats=sum(len(b.get('segments') or []) for b in d.get('bots',{}).values())
print(len(d.get('bots',{})), len(d.get('rooms',{})), chats)
PY
)"

if [ "$BOTS" -lt 0 ] 2>/dev/null; then
  echo "$STAMP UNREADABLE state.json not valid JSON - nothing saved" >>"$LOG"
  git add -A >/dev/null 2>&1; git commit -q -m "state $STAMP unreadable" >/dev/null 2>&1; git push -q >/dev/null 2>&1
  exit 2
fi

if [ "$BOTS" -lt 20 ]; then
  gzip -c "$SRC" >"state/DAMAGED-$STAMP.json.gz"
  echo "$STAMP GUARD only $BOTS bots, $ROOMS rooms, $CHATS chats - saved as DAMAGED, latest untouched" >>"$LOG"
  git add -A >/dev/null 2>&1
  git commit -q -m "state $STAMP damaged guard ($BOTS bots)" >/dev/null 2>&1
  git push -q >/dev/null 2>&1
  exit 3
fi

gzip -c "$SRC" >"state/state-latest.json.gz"
gzip -c "$SRC" >"state/state-$DAY.json.gz"
ls -1t state/state-*.json.gz | grep -v latest | tail -n +31 | xargs -r rm -f
echo "$STAMP ok bots=$BOTS rooms=$ROOMS chats=$CHATS size=$(wc -c <"$SRC")" >>"$LOG"
git add -A >/dev/null 2>&1
if ! git diff --cached --quiet; then
  git commit -q -m "state $STAMP - $BOTS bots, $ROOMS rooms, $CHATS chats"
  git push -q || { sleep 3; git push -q; }
fi
