# Controls

The Review panel tunes the prototype. Each entry in `controls` in `dev-mode.json` is one parameter of the screen's visual structure, or one set of variants. Each says how it applies, so most need no app code.

```json
"controls": [
  { "type": "slider", "section": "Spacing", "label": "Card gap", "cssVar": "--card-gap", "min": 8, "max": 32, "step": 4, "unit": "px", "default": 16 },
  { "type": "slider", "section": "Layout", "label": "Columns", "cssVar": "--columns", "min": 1, "max": 4, "step": 1, "unit": "", "default": 3 },
  { "type": "toggle", "section": "Layout", "label": "Compact density", "attribute": "data-density", "on": "compact", "off": "comfortable" },
  { "type": "toggle", "section": "Layout", "label": "Show promo", "className": "has-promo", "target": ".results", "default": true },
  { "type": "segmented", "section": "Variants", "label": "Layout", "param": "layout", "options": [{ "value": "list", "label": "List" }, { "value": "grid", "label": "Grid" }] }
]
```

## Types

| `type` | For | Fields |
|---|---|---|
| `select` | Variants and choices with many options. The default when `type` is left out (or `slider` when `min` and `max` are given). | `options`: `{ value, label }[]`. The first is the default unless `default` names another. |
| `segmented` | Two to four choices, all visible at once. | `options`, as `select`. |
| `toggle` | On and off. | `on` and `off`: the values set (default `true` and `false`). `default`: `true`, or the `on` value, to start on. |
| `slider` | Lengths, counts, ratios. The live value shows beside the label. | `min`, `max`, `step` (default 1), `unit` (appended for `cssVar`: `px`, `rem`, `%`, or `""` for a bare number such as a column count), `default` (snapped to the step and range; default `min`). |
| `number` | A number typed rather than dragged. | As `slider`. |
| `color` | A colour, as a hex value. | `default`: `#rrggbb`. |
| `text` | Free text, such as a heading's copy. | `default`. |

Every control needs a `label`: what it changes, in sentence case ("Card gap", "Show promo"). `section` groups controls under a heading; sections appear in the order the config first names them, with unsectioned controls first. Use a few: Layout, Spacing, Type, Variants.

## How a control applies

A control uses one or more of these. Without any, Dev mode drops it.

| Field | What happens on change | Use for |
|---|---|---|
| `cssVar` | Sets the custom property on `target`, live, with `unit` appended for sliders and numbers. | Most visual structure: spacing, gaps, padding, radius, widths, column counts, type scale. |
| `attribute` | Sets the attribute on `target` to the value. | Modes styled by attribute: `[data-density="compact"]`, `[data-layout="split"]`. |
| `className` | Adds the class to `target` while a toggle is on. | Regions shown or hidden: `.has-promo .promo { display: block }`. |
| `param` | Writes the URL parameter, fires `dev-mode:control` on `window` with `{ param, value }`, then `popstate` so client-side routers re-read the address, or reloads the page when `reload` is true. | Anything the app's code reads: variants that render different components, data states. |

`target` is a CSS selector for `cssVar`, `attribute`, and `className`; the default is `:root`. Custom properties are written into one stylesheet the panel adds to the page, marked `!important` so they win over the prototype's own defaults; attributes and classes are set again when the app re-renders their targets.

So a parameter needs no app code when the prototype's CSS already reads it:

```css
.results { display: grid; gap: var(--card-gap, 16px); grid-template-columns: repeat(var(--columns, 3), 1fr); }
[data-density="compact"] .card { padding: 8px; }
```

Where the value is hard-coded instead, propose moving it into a custom property with the current value as the fallback, and ask before refactoring the styles. Do not tune values that belong to the design system's components themselves; tune the prototype's own layout and pass system configuration through the component's props.

## URL state

Every value is in the URL under the control's key: its `param`, else its `id`, else the `cssVar` without `--` (`--card-gap` → `card-gap`), the `attribute` without `data-` (`data-density` → `density`), or the `className`. Values equal to the default stay out of the URL, and values out of range or not among the options fall back to the default, so a copied link reproduces the tuned screen and an old one still opens. `mode` and `inspect` are Dev mode's own; a control cannot use them. Keys must be unique.

**Reset** in the panel footer puts every value back to its default and clears them from the URL.

## What Dev mode and the handoff see

- The inspector reads tuned custom properties like any other: computed sizes, spacing, and token traces show the value in effect, and the stylesheet the panel writes appears as the declaration that set it.
- "Copy for agent" lists every control under `parameters`: its label, section, value and default as shown (`24 px`, `On`, an option's label), `changed` when it differs from the default, and how it applies (`cssVar` with the `cssValue` set, `attribute`, `className`, `target`, `param`). The brief tells the engineer's agent to build to the reviewed values.
- `select` and `segmented` controls are also `designOptions`: versions of the screen, with the link that opens each. An option with the value `current-state` is named as today's product, the screen to build against.

## Older configs

A control with `param`, `label`, and `options` and no `type` is a `select` that writes its parameter, as before.
