#!/bin/bash
# Remet la base à zéro, crée la démo camp, puis capture les écrans (vidéo v3).
SP=/tmp/claude-0/-home-user-EBOK-EVENT/d16d27bb-2421-5cb3-8420-47df50a0b437/scratchpad
PR="$SP/promo"
OUT="$PR/public/tex3"
mkdir -p "$OUT"
"$SP/pg-start.sh" >/dev/null 2>&1
(cd "$SP/harness" && node --import ./register.mjs test.mjs >/dev/null 2>&1)
node "$PR/capture/seed-camp.mjs" > "$PR/capture/seed-camp.json" || exit 1
printf '%%PDF-1.4\n%% autorisation de démonstration\n' > "$PR/capture/demo.pdf"
cd "$SP" && node "$PR/capture/capture-camp.js" "$OUT" "$PR/capture/seed-camp.json" "$PR/capture/demo.pdf" 2>&1 | grep -v '^    at'
cp /home/user/EBOK-EVENT/public/assets/logo.png "$OUT/logo.png"
