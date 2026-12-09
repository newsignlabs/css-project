# @newbrush/js

Optional behaviours for newBrush. Nothing in newBrush needs JavaScript (constitution §III): this only adds the
keyboard models and ARIA that CSS cannot, and a few conveniences. Under 5 kB brotli, no dependencies.

## Component behaviours

```html
<!-- Script tag: exposes window.newbrush and enhances the page when the DOM is ready. -->
<script src="https://cdn.jsdelivr.net/npm/@newbrush/js/dist/newbrush.iife.js" defer></script>
```

```js
// Bundlers: enhance the page yourself, and again after adding content.
import { initAll, toast, transition } from "@newbrush/js";
initAll();            // the whole document
initAll(container);   // only new content; elements already enhanced are skipped
```

| Component | Without JS | With `initAll()` |
| --------- | ---------- | ---------------- |
| `nb-tabs` | Radio group: arrows move between tabs | ARIA tabs: `tablist`/`tab`/`tabpanel`, one tab stop, ←/→ (flipped in RTL), Home/End |
| `nb-menu[popover]` | Buttons and links in a popover | ARIA `menu`: focus moves in on open, ↑/↓, Home/End; inline menus stay navigation |
| `nb-command` | Static list | Combobox: typing filters items and groups, ↑/↓ pick, Enter runs, empty state |
| `<dialog>`, popovers | Opened by `command`/`popovertarget` | Focus returns to the opener on close; `data-nb-open="id"` opens, `data-nb-close` closes |
| `nb-tooltip` | Shows on hover and focus | Esc hides it until focus or the pointer leaves (WCAG 1.4.13) |
| `nb-alert`, `nb-chip`, `nb-toast` | — | `data-nb-dismiss` (or `.nb-toast__close`) removes it, after a cancellable `nb-dismiss` event |
| Toolbars | — | `data-nb-roving="horizontal\|vertical\|both"`: one tab stop, arrows move |

### Toasts

```js
const t = toast({ title: "Saved", body: "Your theme is live.", variant: "success" });
toast({ title: "File deleted", action: { label: "Undo", onClick: restore } });
t.dismiss();
```

Toasts go into the page's `.nb-toast-region` (created, labelled "Notifications", when missing). At most `max` (3)
show at once; the rest wait and appear in order. Each dismisses itself after `duration` ms (5000; `0` keeps it),
paused while hovered or focused. `variant: "danger"` uses `role="alert"`, the others `role="status"`.

### View transitions

```js
await transition(() => renderNextStep(), { slide: true });
```

Runs a DOM update inside a View Transition that newbrush.css animates: a cross-fade, or a slide with `slide: true`.
Name elements with `class="nb-vt" style="--nb-vt-name: …"` to morph them between states. Without the API, or with
`prefers-reduced-motion: reduce`, the update just runs. Resolves once the DOM is updated.

Everything is a no-op on a server: importing the package during SSR is safe.

## Design styles at runtime

```js
import { setStyle, getStyle, restoreStyle } from "@newbrush/js";

restoreStyle();                                   // apply the visitor's remembered style, if any
await setStyle("neon", { transition: true, persist: true });
getStyle();                                       // "neon"
await setStyle(null);                             // back to the default style
await setStyle("default", { target: section });   // default style for one subtree inside a styled page
```

`setStyle(name, options)` swaps the style class on `target` (default `<body>`, which styles the whole page): it removes
any style class (bare, `nb-` or alias) and `data-nb-style`, then adds the new one. Aliases work (`neumorph`, `pixel`). Options:

| Option | Default | |
| ------ | ------- | - |
| `target` | `document.body` | Element that carries the style |
| `transition` | `false` | Animate with the View Transitions API; skipped with `prefers-reduced-motion` or without the API |
| `persist` | `false` | Remember the choice in `localStorage` (`nb-style`) for `restoreStyle()` |
| `styles` | built-ins | Your custom styles (`[{ name, aliases }]`) from `customStyles` |
| `prefix` | `""` | Your `prefix.styles` |

`getStyle(target)` returns the style in effect at an element: the `--nb-style` marker the stylesheet sets, or, before
styles load, the nearest style class or `data-nb-style` in the markup; `"default"` under `.style-default`; `null` when
none applies.
