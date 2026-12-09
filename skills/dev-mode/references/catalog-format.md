# `design-system.json` (`dev-mode-catalog/1`)

The catalog describes one design system as data: what its components are, how they are configured, what parts they have, how its tokens are named, and, optionally, the code library designs in it are built with. Dev mode reads it at runtime, so one script serves every system. Start from `assets/design-system.example.json`.

Where Dev mode looks, in order:

1. `designSystem` in `dev-mode.json`: a path relative to the config, a URL, or the catalog object itself.
2. `design-system.json` beside the config.

A missing catalog is not an error: Dev mode runs without a system mapping and says so in the console. A malformed entry is dropped, not fatal.

## Top level

| Field | Type | Purpose |
|---|---|---|
| `schema` | `"dev-mode-catalog/1"` | Format version. |
| `name` | string | The system's name, as the panel shows it: `Acme UI Button`, `No Acme UI components inside this element`. Required. |
| `version` | string | The system release the catalog describes. |
| `classPrefix` | string | When native components render `<prefix><kebab-key>` as their root class (`acme-` → `acme-button`, `acme-text-field`), Dev mode recognises them without a map. Overridden per component by `rootClass` or `selector`. |
| `code` | object | `package`: where native components are imported from in the React code tab (`@acme/ui`). |
| `components` | component[] | The components (below). A record keyed by component key also works. |
| `tokens` | object | Token naming, values, and where they are defined (below). |
| `icons` | object | How the system marks up icons, so assets are named by glyph (below). |
| `implementation` | object | The code library builds go into, when it is not the system itself (below). |

## Components

```json
{
  "key": "Button",
  "title": "Button",
  "purpose": "Starts an action. One primary button per view.",
  "rootClass": "acme-button",
  "configurations": [
    { "name": "variant", "type": "enum", "options": ["primary", "secondary", "ghost"], "default": "primary" },
    { "name": "disabled", "type": "boolean", "default": false },
    { "name": "label", "type": "string" }
  ],
  "parts": [
    { "name": "label", "kind": "text" },
    { "name": "icon", "kind": "glyph", "selector": "svg" }
  ],
  "implementation": { "components": ["AcmeButton"], "parity": "exact", "verification": "source-observed", "source": "src/AcmeButton.tsx" }
}
```

| Field | Required | Meaning |
|---|---|---|
| `key` | yes | The component's name in code and docs. A map entry's `system` is this key. Unique. |
| `title` | no | How the panel names it. Default: the key. |
| `purpose` | no | One sentence on what it is for. Agents match local components by purpose; write it from the system's documentation. |
| `rootClass` | no | The class a native root carries. Parts are then found as `<rootClass>__<kebab-part>` unless a part has its own `selector`. |
| `selector` | no | A CSS selector a native root matches, for systems without a root class (`[data-component="button"]`). |
| `family` | no | A sub-family shown beside components outside the core set (`Acme Labs`). |
| `exportName` | no | The name in code when it differs from the title in PascalCase. |
| `configurations` | no | What it can be set to (below). A record keyed by name also works. |
| `parts` | no | Its anatomy (below). A list of names, or a record of name → selector, also works. |
| `implementation` | no | Its default build in the implementation library (see the implementation section). |

### Configurations

| Field | Meaning |
|---|---|
| `name` | The prop or variant name. |
| `type` | `enum`, `boolean`, `string`, `number`, or `slot`. Default: `enum` with options, else from the default's type. |
| `options` | The allowed values, as strings. The map's translated values must be one of these. |
| `default` | The default value. Values equal to it show as "default" and are left out of code snippets. |
| `attribute` | Where a native root exposes the value. Default: `data-<kebab-name>` (`labelPosition` → `data-label-position`). |

Configurations named `label` and `a11yLabel` are read as text: `label` from a `…__label` element, `a11yLabel` from `aria-label`. A configuration named `state` lists interactive states rather than a setting. Leave out event handlers, `children`, `className`, and `style`.

### Parts

| Field | Meaning |
|---|---|
| `name` | The part as the documentation names it (`label`, `startIcon`, `track`). |
| `kind` | `container`, `text`, `slot`, `glyph`, `instance` (another component), or `other`. Sets how the panel labels it. |
| `selector` | Where the part is inside a native root, when not `<rootClass>__<kebab-name>`. |

## Tokens

```json
"tokens": {
  "prefixes": { "color": "--acme-color-", "spacing": "--acme-space-", "radius": "--acme-radius-", "typography": "--acme-type-" },
  "stylesheets": ["acme-tokens.css", "node_modules/@acme/ui/"],
  "values": [
    { "name": "--acme-color-primary", "value": "#4f46e5", "dark": "#a5b4fc", "role": "color", "description": "Actions and selection" },
    { "name": "--acme-space-4", "value": "16px", "role": "spacing" }
  ]
}
```

| Field | Meaning |
|---|---|
| `prefixes` | How each role's tokens are named: a prefix or a list of prefixes per `color`, `spacing`, `radius`, and `typography`. Typography tokens are read as `<prefix><style>-font-size`, `-font-weight`, and `-line-height`. Without prefixes, Dev mode guesses from common names (`--…color-`, `--…spacing-`, `--…radius-`). |
| `stylesheets` | Parts of stylesheet paths that define the system's tokens. Tokens defined there count as **System**; everything else is **Local**. The config's `systemStylesheets` adds more. |
| `values` | The tokens: `name` (a custom property), `value`, `role` (`color`, `spacing`, `radius`, `typography`, `shadow`, `other`; guessed from `prefixes` when left out), `dark` (the dark-mode value), `description`. |

What the values are for: on a page that does not load the system's stylesheets, spacing and radius values are still checked against the system's scale, and colours are still matched to tokens by value. Dark values are shown as the token's modes. The checker uses the names to confirm the config's token map.

## Icons

```json
"icons": { "holder": ".acme-icon", "nameAttribute": "data-icon", "prefix": "acme-icon-" }
```

`holder` is the element the system wraps glyphs in, `nameAttribute` the attribute on it (or on the `svg`) that names the glyph, and `prefix` what to strip from that name. Assets are then exported as `search.svg` rather than `icon.svg`.

## Implementation library

Some systems are designed in one place and built with another: a Figma library and its React package, or a new major version while products still build with the previous one. The implementation library is that second library. With it, every system component also shows the library's build, how close it is, and how sure that claim is; the screen shows how much of it maps; and "Copy for agent" tells the engineer's agent what to build with. Leave it out when the system's components are the code.

```json
"implementation": {
  "name": "Acme React",
  "package": "@acme/react",
  "repository": "github.com/acme/acme-react",
  "revision": "1a2b3c4d…",
  "elements": { "button": "Button", "input": "TextField" }
}
```

| Field | Meaning |
|---|---|
| `name` | How the panel names it: `Acme React build`, `Acme React coverage`. Required. |
| `package` | What code snippets import from. |
| `repository`, `revision` | The codebase and version parity claims were checked against. |
| `elements` | HTML element → component key, for elements nothing else claims. Shown as guesses; never counted as coverage. |
| `candidates` | Builds keyed by component key, as an alternative to `implementation` on each component. |

Each component's `implementation`:

| Field | Meaning |
|---|---|
| `components` | Library components that build it; empty for a gap. |
| `parity` | `exact`, `close` (list the `differences`), `composition` (several components), or `gap` (nothing builds it). Default: from the number of components. |
| `verification` | `candidate` (not checked), `source-observed` (read in the library's source), `api-verified` (props checked against the installed package). Tie a verified claim to `revision`, and give `source`. |
| `differences` | What the engineer must adjust. |
| `guidance`, `api`, `defaults`, `source` | How to build it, its props, their defaults, and where it is defined. |
| `variants` | Per configuration value, fields that replace the entry's: `{ "variant": { "ghost": { "parity": "close", "differences": ["…"] } } }`. |

## Writing a catalog

Write it once per system and keep it with the team's other system files; every prototype reuses it. Use the most authoritative source you have, and say in the handover which parts rest on what.

| Source | What it gives | How to read it |
|---|---|---|
| The system's documentation site | `purpose`, anatomy part names, configuration names and options, token names and roles | Read each component page. Purpose is usually the first sentence or the "when to use" section; anatomy diagrams name the parts. |
| Storybook | Components, configurations, options, defaults | `index.json` (or `stories.json`) lists components. Each story's `argTypes` gives the props: `options` or `control.options` are the options, `table.defaultValue.summary` the default. A running Storybook also shows the rendered root class for `rootClass`. |
| Figma variables | Token names, values, light and dark modes | Export variables (or read them with a Figma tool): collections map to roles, modes to `value` and `dark`. Convert names to the custom properties the code uses (`color/primary` → `--acme-color-primary`), from the token package's output. |
| Figma components | Components, variant properties and their values, part layer names | Component sets list variant properties as configurations; their values are the options. Layer names inside are anatomy parts. |
| Package types | Configurations, options, defaults, `exportName` | Read the package's `.d.ts`: a prop typed `'primary' \| 'secondary'` is an enum with those options; default values are in the component source or JSDoc `@default`. |
| Token package or CSS | Token names, values, `prefixes`, `stylesheets` | Read the CSS custom properties the package ships; their common prefixes are `prefixes`, its file path is `stylesheets`. |
| The library's rendered markup | `classPrefix`, `rootClass`, part selectors | Render a component and read its classes. Record `rootClass` only if it is stable across builds (not a hashed CSS-module or CSS-in-JS class). |

Rules:

- Include only components, options, parts, and tokens the system actually ships. A catalog that invents a component makes every mapping to it wrong.
- Do not guess `rootClass`. Hashed classes (`css-1x2y3z`, `Button_root__a1b2`) change between builds; leave it out and let the map recognise components.
- Keep option values as the code spells them, since the map translates local values to these.
- An implementation `verification` above `candidate` needs a `source` someone checked.
- Run `scripts/check-config.mjs` with `--catalog` after every change.
