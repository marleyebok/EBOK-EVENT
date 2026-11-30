#!/bin/bash
# Remet la base de test à zéro, crée la démo Ligue C, puis capture les écrans.
SP=/tmp/claude-0/-home-user-EBOK-EVENT/d16d27bb-2421-5cb3-8420-47df50a0b437/scratchpad
PR="$SP/promo"
"$SP/pg-start.sh" >/dev/null 2>&1
(cd "$SP/harness" && node --import ./register.mjs test.mjs >/dev/null 2>&1)
node "$PR/capture/seed.mjs" > "$PR/capture/seed.json" || exit 1
cd "$SP" && node "$PR/capture/capture.js" "$PR/public/tex" "$PR/capture/seed.json" 2>&1 | grep -v '^    at'
