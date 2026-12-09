---
"@newbrush/js": minor
"newbrush": patch
---

Component behaviours: `initAll()` upgrades tabs to ARIA tabs, popover menus to ARIA menus and the command palette to a
filtering combobox, returns focus to a dialog's opener, lets Esc dismiss tooltips and `data-nb-dismiss` remove alerts,
chips and toasts, and gives toolbars a roving tab stop. `toast()` shows queued notifications. New script-tag build
`@newbrush/js/iife` (window.newbrush, initialises itself). Safe to import during SSR. Tabs show a focus ring on the
enhanced tab.
