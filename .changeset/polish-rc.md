---
"newbrush": patch
"@newbrush/tokens": patch
"@newbrush/engine": patch
---

Release-candidate polish. Printed pages now always use the light palette: the dark theme (and custom themes created
`--from dark`) applies on screen only, because printers drop backgrounds and light text would vanish on white paper.
The arbitrary-value validator rejects `*/` in values and arbitrary variants (found by a 1,000,000-case fuzz). The
package's public API surface is now tracked in `api-surface.json` and checked in CI for unannounced breaking changes.
