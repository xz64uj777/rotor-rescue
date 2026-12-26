# Why app.js / flight.js may need a local apply step

The GitHub write tools used by the agent send the **entire file body** in one request.

| File | Size | Result |
|------|------|--------|
| wildfire-crew.mjs, notes, tests | few KB | Pushed fine |
| app.js | ~67 KB | Borderline / often needs apply script |
| flight.js | ~220 KB | Exceeds tool payload — cannot push whole file from agent |

**Workaround (on your machine with repo clone):**

```bash
git checkout mission/wildfire-crew-extract
node apply-mission17-app.mjs
# then apply flight.js via FLIGHT-CREW-WIRE.md search/replace
# or copy a patched flight.js if you have one from the agent session
git add app.js flight.js
git commit -m "Wire Mission 17 into app and flight"
git push
```

This is a tooling limit, not a missing design. Mission logic is complete in `wildfire-crew.mjs`.
