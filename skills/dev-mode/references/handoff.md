# Handoff, implementation candidates, and the agent export

Three things turn a mapped prototype into a handoff an engineer can build from: a `handoff.json` that records what was decided and which revision it was reviewed on, implementation builds whose parity claims say how sure each mapping is (in the catalog, with this repository's corrections in a candidate table), and "Copy for agent", which packages them for the engineer's coding agent. All are optional; without them Dev mode treats the prototype as an exploration.

`dev-mode.json` says where the handoff and the table live:

```json
{
  "handoff": "handoff.json",
  "implementationCandidates": "implementation-candidates.json"
}
```

Both are paths relative to the config file (or URLs, or the objects themselves). `handoff.json` beside the config is read even when `handoff` is not set.

## `handoff.json` (`dev-handoff/1`)

Start from `assets/handoff.example.json`.

| Field | Purpose |
|---|---|
| `schema` | `"dev-handoff/1"`. |
| `title` | What the handoff covers. |
| `fidelity` | `exploration` (default) or `ready-for-dev`. Exploration labels every criterion a draft and tells the engineer's agent to confirm before building. |
| `source` | The prototype revision the handoff was reviewed on: `repository`, `branch`, `revision` (commit hash), `revisionCommittedAt`, `route`, `publishedUrl`. |
| `target` | The implementation codebase the build goes into: `repository`, `package`, `revision`. Default: the catalog's `implementation`. |
| `decisions` | Deliberate values (below). |
| `acceptanceCriteria` | Reviewed screen-level criteria. |
| `openQuestions` | Reviewed screen-level questions. |
| `products` | Reviewed product components that are neither system components nor mapped: each with `name`, `shortName`, `purpose`, `classification`, `implementation` (`module`, `export`; its root class is the export in kebab case), `closestSystem` (`component`, `matches`, `gap`, `recommendation`), `anatomy`, `props`, `states`, `acceptanceCriteria`, and `openQuestions`. Rarely needed. |

### Decisions

A decision marks a value as deliberate, so it is handed over exactly instead of as an approximation:

```json
{ "target": { "component": "PrimaryButton" }, "property": "height", "value": "48 px", "rationale": "Matches the destination field", "by": "Trips design", "date": "2026-10-08" }
```

- `target` names a component-map entry (`component`), a selector, or both.
- `property` is what was decided: `width`, `height`, `size` (both), `padding`, `gap`, `spacing` (padding, margin, and gap), `radius`, `color`, `copy`, `typography`, `behaviour`, or anything a reviewer would recognise.
- `rationale` is required: a decision without a reason is just a value. `link` points at where it was decided.

In the panel, every criterion is tagged by origin: **Reviewed** (from the handoff), **Pinned** (from a decision), or untagged, which means generated and needing review. Generated sizes are tolerances ("about 120 px wide in the prototype, not a fixed size"); a pinned size is exact. Pinned spacing is no longer flagged as off-scale.

Record a decision only when someone made it. Everything else stays approximate on purpose.

### Pinning to a revision

`source.revision` pins the handoff. The panel shows the pin and checks it against the revision the page declares:

```html
<meta name="dev-mode-revision" content="4f3b4ad3c1e2d9a8b7c6d5e4f3a2b1c0d9e8f7a6">
```

Have the build write that tag (from `git rev-parse HEAD` at build time). With it the panel reads **verified** or warns of a **mismatch**; without it, **unverified**. Copied links carry `rev=`, and a link copied from another revision says so when opened.

## Implementation candidate table

The catalog gives each component's default build in the implementation library (see `catalog-format.md`). A repository's table is merged over it, entry by entry, so it lists only what it changes: a verification someone did, a correction, a build the catalog lacks.

```json
{
  "target": { "package": "@acme/react", "revision": "1a2b3c4d…" },
  "candidates": {
    "Button": { "verification": "api-verified", "source": "node_modules/@acme/react/dist/AcmeButton.d.ts", "differences": ["Sizes are sm and md only; 48 px is md with custom padding."] },
    "Card": { "components": ["AcmeCard"], "parity": "close", "verification": "source-observed", "differences": ["No 24 px radius; product CSS reproduces it."] }
  },
  "elements": { "a": "Button" }
}
```

Each candidate, keyed by catalog component key, takes the fields of a component's `implementation` in the catalog: `components`, `parity`, `verification`, `differences`, `guidance`, `api`, `defaults`, `source`, and `variants`. Never raise `verification` above `candidate` without having checked the library's source or package, and tie a verified claim to `target.revision`.

`elements` maps HTML elements to a component key, for elements no component claims; those are shown as guesses and never count towards coverage. A single local component can carry its own claim with `implementation` in the component map.

## Coverage

When the catalog names an implementation library, with nothing selected **<Implementation> coverage** shows how much of the screen maps to it: system components (by their own markup or the map) and interactive elements that are neither a component nor one's part. Exact, close, and composed matches count as mapped; gaps, components with no known build, and unclaimed controls do not. Verification is counted separately: a screen can be 90 % mapped and 0 % verified. A selection shows its own coverage under Components used.

A control inside a component counts as its part when it sits under one of the component's part classes or a mapped part, and as separate content otherwise. Map the parts of local components so their own controls are not counted as custom.

## Copy for agent

"Copy for agent" in the panel footer copies a brief and a JSON package (`dev-handoff-export/1`) for the selection, or for the whole screen with nothing selected:

- `components`: each component with its `system` component and configurations, and, with an implementation library, its `implementation` build with parity, verification, differences, and guidance;
- `coverage` and `gaps`: components with no build in the implementation library, or with none, no system component;
- `parameters`: every Review control's value, default, whether it was `changed`, and how it applies (see `controls.md`);
- `designOptions`: the variants the screen can show, with the link that opens each, and `currentState` when one of them is today's product;
- `element` (for a selection): tokens with their `systemToken` equivalents, layout, states, interaction, rules, content, accessibility issues, decisions, criteria by origin, and open questions;
- `fidelity`, `revision` (pinned, built, status), `target`, and the link.

The brief tells the agent to build with the implementation library's components (or the system's, without one), confirm `candidate` mappings against the library's source, build to the reviewed parameters, not copy the prototype's code, treat reviewed and pinned criteria as requirements and generated ones as drafts, build gaps as product code, and ask the open questions. It warns when the prototype is an exploration or the revision is not verified.
