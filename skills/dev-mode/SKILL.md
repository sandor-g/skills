---
name: dev-mode
description: Add Dev mode to a web prototype — a floating Controls panel with a Review / Dev switch, where Dev docks an inspector that documents any element for handover, maps the prototype's own components to your design system (and to a second implementation library, if it has one) with parity and coverage, separates pinned decisions from incidental values, and copies the handoff for an engineer's coding agent. Works with any design system, described as data. Use when asked to add Dev mode, Review / Dev, a handover inspector, Ready for Dev, a handoff, or design-system mapping to a prototype, or to map a codebase's components to a design system.
argument-hint: "[path to the prototype, or the components to map]"
user-invocable: true
---

# Dev mode, for any design system

One script adds the Controls panel to a prototype: **Review / Dev** first, then the prototype's tuning controls. Review is the tuning panel: sliders, toggles, and pickers for the parameters that form the prototype's visual structure — spacing, gaps, radius, density, columns, widths, type scale, layout mode, which regions show — and for its variants, every value kept in the URL so a link reproduces the tuned screen. Dev docks an inspector at the window edge; pick any element to see the design system component it is or stands for, its configuration, tokens, layout, code, anatomy, states, interaction, content, accessibility, breakpoints, and acceptance criteria. A copied link opens on the same element.

The script reads the page from the outside, so it works in any web app and reads a React app's components and props too. It knows nothing about your design system until you describe it. That is your work, in up to four files beside the script:

- `design-system.json` — the design system: its components, their configuration and anatomy, its tokens, and the implementation library a build goes into. Once per design system; reuse it across prototypes.
- `dev-mode.json` — the component map, the tuning controls, and settings. Always.
- `handoff.json` — fidelity, the revision the handoff is pinned to, and deliberate decisions. When the prototype is being handed over.
- `implementation-candidates.json` — this repository's corrections and verifications of the implementation mappings. When someone has checked them against the library.

Without `design-system.json` Dev mode still documents layout, the tokens the page defines, accessibility, content, states, breakpoints, assets, and acceptance criteria. It simply reports no system mapping.

## Files in this skill

- `assets/dev-mode.js` — the script to copy into the prototype. Self-contained: its own React, styles in a shadow root. Do not edit it; it is a build output.
- `assets/dev-mode.example.json`, `assets/design-system.example.json`, `assets/handoff.example.json` — filled-in files to start from. The catalog describes a small fictional system, Acme UI, with Acme React as its implementation.
- `references/catalog-format.md` — the `design-system.json` format in full, and how to write one from the system's documentation, Storybook, Figma variables, or package types. Read before writing a catalog.
- `references/component-map.md` — the config format, every way to read a value, and matching rules. Read before writing the map.
- `references/controls.md` — every control type, how each applies (custom property, attribute or class, URL parameter), sections, URL state, and what the handoff records. Read before writing controls.
- `references/handoff.md` — the handoff and candidate table formats, decisions, revision pinning, coverage, and the agent export. Read before writing a handoff.
- `scripts/check-config.mjs` — checks the catalog, the config, and the handoff and table it points at, against each other and the code, without a browser.
- `THIRD_PARTY_NOTICES.md` — the licences of the open-source packages bundled in `assets/dev-mode.js`. Copy it beside the script when the prototype is shared outside your team.

## 1. Start safely

1. Read the repository's agent instructions, `README`, and package scripts. Work on the user's branch; preserve uncommitted work.
2. Find how the prototype is served and where static files live: `public/` for Vite, Create React App, and Next.js; the HTML file's folder for a static site.
3. Start the dev server early, report the URL, and keep it running. Do not publish unless asked.

## 2. Add the script

Copy `assets/dev-mode.js` into the static folder, then load it once, after the app:

| Setup | Where the tag goes |
|---|---|
| Vite, Create React App, static HTML | `<script src="/dev-mode.js" defer></script>` in `index.html` |
| Next.js (app router) | `<Script src="/dev-mode.js" strategy="afterInteractive" />` in `app/layout.tsx` |
| Next.js (pages router) | the same `<Script>` in `pages/_app.tsx` |
| Storybook | the plain tag in `.storybook/preview-head.html`, with the files in its static dir |

Adjust the path if the app is served under a base path. It mounts on load and reads `dev-mode.json` from beside the script. Do not wrap the app or change its components: the panel lives in its own shadow root.

Open the prototype. The Controls card sits against the left edge with Review / Dev in it; switching to Dev docks the inspector and the page makes room. Already, every element documents its layout, tokens, accessibility, content, and states. Component isolation hides the surrounding UI on a black canvas; Nearby reveals the immediate layout, and Full screen restores the page. Show spacing and parts adds outlines when needed, and Use component enables real interaction with the selected element. The layers button shows the selection as an exploded teardown drawing, one plate per part, that can be turned, recoloured and annotated. Only the design system and the mapping are missing.

## 3. Describe the design system

Skip this when the team already has a `design-system.json`: copy it beside the config and check it is current.

Otherwise write one from the best source you have. Read `references/catalog-format.md` first; it says what each source gives and how to read it.

1. **Components.** One entry per component the system ships, keyed by the name engineers use (`Button`, `TextField`). Give each its `purpose` in one sentence, from the system's own documentation where it has one: you will match by purpose, not look.
2. **Configuration.** The props or variants each component exposes, with their options and default, from the package's types or Storybook `argTypes`. Leave out event handlers and children.
3. **Anatomy.** The named parts a reviewer would point at (`label`, `icon`, `track`), from the documentation's anatomy diagrams or the component's markup.
4. **How native roots are recognised.** When the system's own components render stable classes (`acme-button`, `acme-button__label`), set `classPrefix` or each `rootClass` so Dev mode recognises them without a map. Otherwise leave them out; the map does the recognising.
5. **Tokens.** Names, values, and roles (colour, spacing, radius, typography), with dark values where the system has a dark mode, from Figma variables, the token package, or the CSS. Set `tokens.prefixes` to the system's naming so Dev mode can tell its tokens from local ones, and `tokens.stylesheets` to the files that define them.
6. **Implementation library.** If designs in this system are built with a separate code library (a React package for a Figma library, the previous major version during a migration), name it under `implementation` and give each component its build: the library's components, `parity`, and `verification`. Never raise `verification` above `candidate` unless you, or the user, checked the library's source or package. Leave `implementation` out when the system and its code are the same thing.

Check it: `node <this skill>/scripts/check-config.mjs <config> --catalog design-system.json`. Tell the user which parts of the catalog rest on documentation and which on your reading of code, so a system owner can review it.

## 4. Map the components

This is the main job. Work through the codebase, not the screen alone:

1. **Inventory.** List the UI components the prototype renders: design-system wrappers, shared components, and repeated patterns (a class used on many elements counts too). Note each one's file, props, root element, and stable classes or data attributes.
2. **Match each to the catalog.** Pick the catalog key whose purpose matches, not just its look. Say in `notes` when a match rests on the name alone. Rate it: `exact` (same purpose, configuration, and anatomy), `close` (same purpose, visual or API differences), `partial` (overlapping purpose; real gaps). Use `system: null` when nothing fits, and say why in `notes`.
3. **Say how to recognise it.** `match.selector` with a stable root class works in every build. `match.component` matches the React component whose outermost element it is; it needs readable component names, which development builds keep and production builds usually minify. Prefer a selector, reading state with attribute and class sources (`in` reaches an element inside the root). Use `component` when the configuration is only in React props, and give both only to tell apart components that share a class, since both must then hold.
4. **Translate its configuration.** For each catalog configuration the component expresses, add a `props` entry that reads it, translating local values to the catalog's options (`variant: "outline"` → `variant: "secondary"`). Map a local value with no catalog option to `null` so it is left out, and say so in `notes`. Give a `default` when the local default is known. Translate only what you can read and name: when the value depends on a measurement or judgement you have not made, leave it out and say what to confirm in `notes`. Write a constant only when the local component is fixed to a non-default value.
5. **Point at the parts.** Map catalog anatomy parts to selectors inside the root (`label: ".btn__text"`). Two parts may share a selector when one element plays both roles. Leave out parts with no element of their own; the panel shows them as not mapped, which is the honest reading.
6. **Implementation.** The catalog gives each component's default build in the implementation library, and Dev mode uses it. Set `implementation` on a map entry only when that default does not fit this local component, and only with component names from the catalog or confirmed in the library. Never invent one. Corrections that apply to every use of a component belong in `implementation-candidates.json` (see `references/handoff.md`).
7. **Tokens.** Map local custom properties to the system token with the same meaning (`--brand-ink` → `--acme-color-primary`), even when the values differ. A local token used for two roles maps to the role it mostly plays; mention the other in a component's `notes`. If the page loads the system's token stylesheets from a path the catalog does not list, add it to `systemStylesheets` so their tokens count as System.

Write `dev-mode.json` beside the script. Every entry is a claim a reviewer will check: be specific in `notes` about what differs.

## 5. Tune: the Review controls

Review is not empty: it is where the prototype is tuned. Read `references/controls.md`, then:

1. **Inventory the structural parameters.** Read the prototype's styles and layout code for the values that shape the screen: the spacing scale and the gaps between regions, padding of the main surfaces, corner radius, density, column count, content and sidebar widths, the type scale, the layout mode (list or grid, stacked or split), which regions show (a sidebar, a promo, an empty state), and the variants the user has named. List each with where it is set and its current value.
2. **Make them tunable.** A parameter set once as a custom property (`gap: var(--card-gap)`) needs no app code: the control sets the property. Where a value is hard-coded in several places, propose moving it to a custom property with the current value as its default, and ask before refactoring styles. A region shown or hidden, or a mode, can key off an attribute (`[data-density="compact"]`) the control sets. Use a URL parameter (`param`) only for what the app itself must read, such as variants that render different components.
3. **Write the controls.** One control per parameter, in `controls` in `dev-mode.json`: `slider` for lengths and counts with a `min`, `max`, `step`, `unit`, and the current value as `default`; `toggle` for on and off; `segmented` for two to four choices; `select` for more; `color`, `number`, and `text` where a value is genuinely free. Group them under `section` headings (Layout, Spacing, Type, Variants), label each with what it changes in sentence case, and keep ranges to what the design can survive.
4. **Variants.** Each named version of the screen is an option of a `select` or `segmented` control with a `param`. If the prototype can show today's product, add it as an option with the value `current-state`: the handoff names it as the screen to build against.

Every value is in the URL, so a tuned link opens the same screen; defaults stay out of it, and **Reset** puts every value back. Dev reads the tuned values like any other: the inspector's tokens and layout show what is in effect, and "Copy for agent" lists every control's value under `parameters`, so the engineer knows which settings the screen was reviewed with.

## 6. Hand off

Do this when the user is handing the prototype to engineering, not while it is being explored. Read `references/handoff.md`, then write `handoff.json` beside the config:

1. **Fidelity.** `exploration` until the user says it is ready; then `ready-for-dev`.
2. **Pin the revision.** Set `source.revision` to the commit being handed over (`git rev-parse HEAD`, after committing), with the branch, route, and published URL. Have the build declare its revision with `<meta name="dev-mode-revision" content="…">` so the panel can verify the pin; in Vite that is a few lines of `transformIndexHtml`. Ask before changing the build.
3. **Decisions.** Record values someone actually decided — a height chosen to align with something, a spacing that leaves room for a badge — with the rationale and who decided. Ask the user rather than promoting measured values to decisions; everything unrecorded stays approximate, which is the point.
4. **Target.** Set `target` to the implementation package and revision the build goes into, if known.

## 7. Verify

First, without a browser, from the prototype's root:

```bash
node <this skill>/scripts/check-config.mjs public/dev-mode.json --source src public
```

Fix every error: Dev mode would ignore or misread that entry. Read every warning and either fix it or explain it in the entry's `notes`.

Then in a real browser, if you have one, or by asking the user to look:

1. Review → Dev → Review: the card morphs into the dock and back, the page gives up and regains the dock's width, and the prototype's own clicks work again in Review. In Dev, switch Component → Nearby → Full screen and check the progressively revealed context; turn on spacing and parts, use the live element with picking off, and pick another element without losing the context controls.
2. In Dev, select each mapped component. The header reads `LocalName → <System> Component` (for example `PrimaryButton → Acme UI Button`), Configuration shows the translated values, the Code section has a tab named after the system, and the build section names the implementation library. With nothing selected, **On this screen** counts mapped components with "via LocalName".
3. In Review, move each control and watch the prototype follow: a slider's value shows beside its label and the page changes live; toggles and pickers change what they name. Reload: the values persist in the URL. **Reset** restores the defaults and clears them from the URL.
4. Use **Copy as Markdown** on a selected element, open the link it contains, and confirm it opens on the same element. Narrow the window below 900 px and check the dock moves to the bottom.
5. Check the console for `[Dev mode]` messages: a missing or unreadable config or catalog is reported there.
6. With nothing selected, **<Implementation> coverage** lists every counted component: check that gaps and unmapped rows are real, not missing map entries or parts. It appears only when the catalog names an implementation library.
7. If there is a handoff: the strip under the mode switch shows its fidelity and whether the build is the pinned revision; selected elements list pinned decisions and tag criteria Pinned.
8. Use **Copy for agent** with nothing selected and paste the result: the brief and JSON (`dev-handoff-export/1`) should name the system components, their implementation builds, and the gaps, and list the controls' values under `parameters`, with `changed` on those moved from their default.
9. If the prototype is shared from a production build, check the mapping there too; component names may not survive.

Report the coverage, what is mapped and how confidently, what has no system equivalent, which parameters are tunable and which you left hard-coded, and what remains open. The catalog, config, and handoff files are the reviewable artifacts.

## Limits

- React detail (component names, props, handlers, source location) needs React 16 or later and a development build for names and source. Other frameworks get DOM, CSS, and selector-based mapping.
- Native system components are recognised only by `rootClass` or `selector`; a system that renders no stable markup is recognised through the map alone.
- Token roles are recognised by name prefix. Tokens outside the prefixes count as local.
- Colour modes come from the catalog's `dark` values; other themes are not simulated.
- Window media queries are reported, not simulated; there are no preview widths.
- The page's own full-width fixed layers extend under the dock.

## Readers

Tools that drive the panel press it by the names **Review**, **Dev**, and **Copy for agent**, and read the export by its schema, `dev-handoff-export/1`. The script keeps those names and that schema stable; nothing in the config changes them.

## Updating

The script reports its version in `window.devMode.version`. To update, reinstall the skill and copy the new script over the old one; the config, catalog, and handoff formats are stable.
