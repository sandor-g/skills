# `dev-mode.json`

One file configures Dev mode for a prototype: the component map, the token map, and any controls, with pointers to the design system catalog and the handoff. The script reads it from beside itself. To keep it elsewhere, set `data-config="/path/to/file.json"` on the script tag; for a prototype without a server, set `window.DEV_MODE = { …same fields… }` before the script loads.

Malformed entries are dropped, not fatal: check the console for `[Dev mode]` messages and confirm in the panel that each entry is recognised.

## Top level

| Field | Type | Purpose |
|---|---|---|
| `version` | `1` | Format version. |
| `project` | string | The prototype's name. |
| `title` | string | The floating card's title. Default `Controls`. |
| `stage` | selector | The element holding the prototype. Default: `#root`, `#app`, or `#__next`, else `body`. |
| `components` | entry[] | The component map. First matching entry wins, so put specific entries first. |
| `tokens` | object | Local custom property → system token, e.g. `"--brand-ink": "--acme-color-primary"`. |
| `systemStylesheets` | string[] | Parts of stylesheet paths whose tokens are the design system's, over the catalog's `tokens.stylesheets`, e.g. `"vendor/acme/"`. |
| `controls` | control[] | The tuning controls below Review / Dev. See `controls.md`. |
| `designSystem` | path, URL, or object | The design system catalog (`dev-mode-catalog/1`). Default: `design-system.json` beside this file, if there is one. See `catalog-format.md`. |
| `handoff` | path, URL, or object | The handoff (`dev-handoff/1`). Default: `handoff.json` beside this file, if there is one. See `handoff.md`. |
| `implementationCandidates` | path, URL, or object | This repository's implementation table, merged over the catalog's builds. See `handoff.md`. |

## Component entry

```json
{
  "name": "PrimaryButton",
  "source": "src/components/PrimaryButton.tsx",
  "match": { "selector": ".pb" },
  "system": "Button",
  "confidence": "close",
  "props": {
    "variant": { "classes": { "pb--ghost": "ghost", "pb--quiet": "secondary" }, "default": "primary" },
    "size": { "prop": "size", "values": { "small": "sm", "medium": "md", "large": "lg" }, "default": "md" },
    "disabled": { "attr": "disabled", "default": "false" },
    "label": { "text": ".pb__text" }
  },
  "parts": { "label": ".pb__text", "icon": ".pb__icon" },
  "notes": "Pill radius is local; Acme UI Button sizes by height, so confirm sm against the 30 px button."
}
```

| Field | Required | Meaning |
|---|---|---|
| `name` | yes | The local component's name, as a developer would search for it. |
| `match` | yes | `selector`, `component`, or both (both must hold). |
| `system` | yes | A component key from the catalog, or `null` when nothing fits. |
| `confidence` | no | `exact`, `close`, or `partial`. Anything but `exact` raises an open question in the panel. |
| `props` | no | Catalog configuration name → where its value comes from (below). |
| `parts` | no | Catalog anatomy part → selector inside the root. Unmapped parts show as "Not mapped to a local part". |
| `implementation` | no | This local component's build in the implementation library, over the catalog's default: any of `components`, `parity`, `verification`, `differences`, `guidance`, `api`, `source` (see `catalog-format.md`). Only when the default does not fit, or there is none. |
| `notes` | no | Gaps and decisions. Shown in the panel and raised as an open question. |
| `source` | no | Where the local component is defined. |

### Matching

- `selector`: the root element matches this CSS selector. Works in every build and framework.
- `component`: the root is the outermost element the named React component renders — `PrimaryButton` matches the `<button>` it returns, not the `<span>` inside. `memo` and `forwardRef` wrappers count, under the name React DevTools shows for them: an anonymous `forwardRef((props, ref) => …)` has no name unless it sets `displayName`, and bundlers sometimes rename a function that shadows its variable (`Badge2`). Needs readable names: development builds keep them, production builds usually minify them.

### Reading configuration

Each `props` value is one of:

| Source | Reads | Example |
|---|---|---|
| `{ "prop": "variant" }` | A prop the React component received. Needs `match.component`. | `{ "prop": "variant", "values": { "ghost": "outline" } }` |
| `{ "attr": "aria-pressed" }` | An attribute on the root, or with `in` on the first element inside it that matches. Present with no value reads `"true"`. | `{ "attr": "aria-checked", "in": "[role=switch]", "default": "false" }` |
| `{ "classes": { … } }` | The first listed class the root has, or with `in` the element inside it. | `{ "classes": { "chip--on": "true" }, "default": "false" }` |
| `{ "text": true }` or `{ "text": ".sel" }` | Text of the root, or of a node inside it. | `{ "text": ".pb__text" }` |
| `{ "value": "filled" }` | A constant: the local component always is this. Write one only for a non-default value. | `{ "value": "outline" }` |

- `values` translates local values to the catalog's options. A value mapped to `null` has no catalog option and is left out (`"warning": null`); anything not listed passes through unchanged, so list every local value that differs from the catalog's.
- `default` applies when the source has no value. With neither, the configuration is simply not shown.
- Booleans read as `"true"` / `"false"`.
- A value equal to the catalog default shows as "default" and is left out of the system code tab.

## Parts

Each key in `parts` is an anatomy part from the catalog; its selector finds the element inside the root. Two parts may share a selector when one element plays both roles (a button that is both the switch's action and its track). Leave out parts with no element of their own, such as text directly inside the root: the panel lists them as "Not mapped to a local part", which says the map does not point at them, not that they are missing from the design.

## Controls

`controls` are the Review panel's tuning controls and variants: sliders, toggles, segmented and select pickers, colour, number, and text fields, grouped in sections, each applying through a custom property, an attribute or class, or a URL parameter. See `controls.md`.

## Script options

- `data-config="…"` — config URL, instead of `dev-mode.json` beside the script.
- `data-auto="false"` — do not mount on load; call `window.devMode.mount()` later, optionally with `{ config }` (an object or a URL). `window.devMode.unmount()` removes it. `window.devMode.version` is the script's version and `window.devMode.controlEvent` the event name.
- The URL keeps `mode=dev` and `inspect=<selector>`, so a copied link reopens Dev mode on the same element.
