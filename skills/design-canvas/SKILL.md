---
name: design-canvas
description: Lay out ideas on a canvas, mark them up and hand the notes back to the agent. Explore variants side by side, document every component and state of a system, play back the agent's responses or the decisions made, tune a component's values, or lay out a flow, each with its own layout. Use when asked to "map out options on a canvas", "lay out on a canvas", "show on a canvas", "explore options on a canvas", "show every variant", "play back the decisions" or "show me what the system returns". Not the Cursor Canvas (.canvas.tsx) artifact.
argument-hint: "[what to lay out, and which kind: explore variants, document a system, play back responses or decisions, tune values, or a flow]"
user-invocable: true
---

# Design canvas

A design canvas is a quiet reference page that puts things side by side so they can be judged and discussed. It is a route in the prototype app itself, so it can use the real components; it is not a slide deck, a standalone HTML file or a Cursor `.canvas.tsx` artifact.

## When to reach for it

When someone asks to map out, lay out or show something on a canvas, to compare design options side by side, to document every state of a system, to play back what was decided, or to see everything the system returns for a case.

Not for a change to one screen or component (make it in place), a data chart, a slide deck or a write-up.

## Pick the kind first

Each kind of canvas has its own layout. Recognise the kind from the request, then build the layout for it from `references/layouts.md`. If the request fits none of them, or two equally, ask one short question naming the kinds rather than guessing. Sample prompts for each kind, to share with people trying the skill, are in `references/sample-prompts.md`.

| Kind | The request sounds like | Layout |
|---|---|---|
| **Explore variants** | "options for", "variants of", "directions", "what could this look like" | Options side by side, each named, in the same context |
| **Document a system** | "every component", "all the states", "edge cases", "the whole system" | One section per component, variants by states in a grid |
| **Play back responses** | "what the agent returns", "every response", "show me what the system does" | One row per case, sticky context on the left, the real output on the right |
| **Play back decisions** | "what we decided", "catch people up", "the decisions so far" | One section per decision: the question, the options, the choice and why |
| **Tune values** | "tweak", "try values", "a playground for" | The component large in the centre, controls beside it |
| **Flow** | "the journey", "the flow", "step by step" | Steps left to right, numbered, with the action between them |

Explore variants and Tune values are **explorations**: the thing doesn't exist yet, so each option is a working mock. When the options are new versions of an existing prototype, leave the original untouched and make each option a version of its own. The other kinds are **catalogs** of what already exists, where fidelity is the point: render the real components and the real pipeline output over the prototype's own mock data, never production or customer accounts. Never mock a catalog.

## Always true

These hold on every canvas, whatever its kind and layout.

- The title is bold and at the very top, then one line of context of about ten words. Nothing above the title, and nothing else in the header.
- The canvas is pure white and full bleed. No grey bands, gutters or cards behind the content.
- Copy is minimal: short labels, one or two sentences per group, no narration about how the page was built.
- Labels for groups, rows and columns are in a lighter grey. Item titles are bold.
- Spacing comes from tokens, tight inside a group and clearly larger between items, the same throughout.
- Real components and tokens only, under the design-system quality bar below.
- It stacks into one column on narrow screens.
- If the app has an annotation layer, it is on, so the canvas can be marked up and handed back.

## Where it lives

1. Read the repository's agent instructions (`AGENTS.md` or similar) and follow its workspace rules.
2. Put a catalog where it can import the real components and data it shows. Put an exploration next to the prototype it explores.
3. Add the page as its own route, for example `/decisions/<slug>`, following the app's existing routing pattern, ideally loaded lazily.
4. Start the dev server early, confirm the port serves this project (another one can hold a port), and keep it running.

## The page

Keep the chrome minimal; reviewers read fluff as noise.

- **Header:** the title at the very top, then one short line of context, about ten words. Nothing else, and nothing above the title.
- **Copy:** minimal and to the point everywhere, every time. Short labels, one or two sentences per group, no narration about how the page was built or what code produced it, and no restating what the layout already shows. Name the product's assistant consistently.
- **Do not add** legends, "how this was chosen" explainers or "produced by" lines. Per-item context lives in the item's own context column.
- **Canvas:** pure white and full bleed, from the design system's surface token, on `html`, `body` and the page, so there is no grey band or gutter, even when scrolled sideways.
- **Layout:** from the kind, in `references/layouts.md`. In a two-column layout, the left column is about 320px and sticks while a long item scrolls, and the right column keeps the item's real width (about 520px for a chat answer), with a generous gap of about 192px between them. A light hairline divider between rows.
- **Spacing:** deliberate and consistent, from spacing tokens: tight inside a group, clearly larger between items, about 64px above and below each divider.

### Catalogs: show the real thing

- Drive the real pipeline where you can (call the function the product calls) and render its output through the real components. Render a component directly with representative props only when the pipeline cannot reach a case; it is still the real component.
- **Do not wrap** a real output in a card, bubble or stage. Render it bare, as it appears in the product, at its real width. A component's own built-in card stays.
- **Chat responses:** show the exchange as it happens: the user's message in the product's own user bubble, then the bare response below it, with the product's own gap between them.
- Use the prototype's mock data. Do not invent numbers. If a case cannot really happen, use one that can and say so briefly.

### Explorations: make every option work

- Every option is interactive, and its interactions follow good practice: expand and collapse, apply with undo, dismiss, paging, open and close. Verify them with real clicks.
- When a supporting element is only context, render it as a neutral placeholder: a titled container with blank boxes, no fake metrics.

## Design-system quality bar

- **Tokens only.** No hardcoded sizes or colours. Confirm a token exists in the active theme before using it, and check the value the app actually renders.
- **Reserve colour.** Neutral surfaces, hairline dividers and the brand primary as the single accent. Use positive or critical colours only for a real state.
- **Components first.** Use the design system's components (buttons, badges, text, headings, menus, tabs) before writing custom markup. Keep exhaustive switches with a `never` default.
- **Motion** where it helps (expand, dismiss, paging, drawers), using the system's motion tokens, transform and opacity only, and respecting `prefers-reduced-motion`.

## Marking it up

A canvas is most useful when the person reviewing it can mark it up and hand the agent everything at once. If the app has an annotation layer, use it; if not, build the canvas anyway and leave markup out.

A good layer, and what to look for in one:

- **Five tools in one small toolbar**, each with a single-key shortcut: Move (the page behaves normally), Inspect, Comment, Draw and Arrow. **Escape** gets out of everything at once: open notes and panels close, an unsaved drawing is dropped, and Move is selected.
- **Comments** pinned to an element and anchored to its section, so they follow the layout when it changes. The note card shows what it points at, the section and the component, as quiet tags side by side.
- **Drawing and arrows** share one drawing. A drag with Arrow becomes a clean arrow, like a screenshot tool's. Undo, Redo and Erase stay in reach, the pen palette stays hidden until asked for, and the page still scrolls while drawing, with the marks moving with it. Keep the layer's own history so scrolling is never an undo step.
- **A note beside the mark.** Once something is drawn, an optional note appears right next to the newest mark: below it with left edges aligned, or above it when there is no room. It uses the same card as a comment, keeps clear of the toolbar and the queue, and moves back with Undo and Redo.
- **Inspect** picks any element with a click (the page's own clicks and hover styles hold still meanwhile) and opens a panel to change its spacing, display, fill and border live. Values show as the design system's tokens where they are one, and a value off the system is flagged. Typing a token's short name, stepping with the arrow keys or dragging the margin and padding bands on the page all snap to tokens. Each change can come off on its own, Undo and Redo cover them, and an optional comment travels with the element's edits. Every edited element becomes one item in the queue, naming the source file and line that rendered it.
- **A queue that stays out of the way.** With nothing queued it isn't there. With items, it is a small count in a corner of the screen, beside the toolbar rather than stacked above it. Adding doesn't open it. Clicking the count grows the list out of it, and a press outside or Escape folds it back. Removals can be undone for a few seconds.
- **Two ways to hand it over**, both chosen by the person. **Save for agent** writes the queue to a notes file on the machine and asks them to type `sc` in the chat. **Copy for chat** builds a numbered, paste-ready message for any chat. Drawings are saved locally and referenced by path. Either way, nothing reaches the agent until the person types `sc` or pastes.
- **Everything stays on screen.** Tooltips, notes and panels never get cut off at a viewport edge.
- **Local only.** Notes, edits and drawings stay on the machine. Do not upload internal product screens to a hosted canvas or annotation service without explicit permission.

### Reading notes

On `sc`, read the open notes the layer saved for this project, act on every one, then mark each resolved with a one-line reply, using whatever command the layer provides for that. A pasted message carries the same items without ids.

Each item names where it is and what it says, for example `Comment on <section> › <Component> "<element>": <note>` or `Annotation on <section>: <note>`, and a drawing's line ends with its file path. An `Edit on …` item lists the source file and line that rendered the element, its selector, one `- <property>: <before> (<computed>) → <after>` line per change and an optional note. Write each edit into that source with the same tokens. When the source is a shared component, change the caller unless the note asks for every use to change.

Open each drawing to see what was marked, but only from the layer's own drawings folder; ask before opening any other path. Use the section and element names to find each item on the page, and act on it.

### Testing the layer without disturbing anyone

- Point the layer at a temporary notes folder for test runs, so the person's own notes and drawings are never touched.
- The person often has the canvas open. Drive only a browser tab you opened yourself.
- Never overwrite the person's clipboard in a test. Record what would have been copied instead.
- Cover the whole loop in click-through tests: comment, draw, arrow, queue, undo, copy and Escape, then inspect: pick, edit, drag, reset, undo and copy.
- Panels that fold open should clip rather than hide their overflow (`overflow: clip`). A hidden box can still be scrolled, so focusing a row while it folds scrolls it, and the row jumps back when the fold settles, under the person's click.

## Verify, then report

1. Open the route and check that every section renders, with nothing empty or broken.
2. Test the interactions with real clicks.
3. Take screenshots of the top and of each key section, and include them in the report.
4. Run the type checker, the linter on the new files, and the test suite against its known baseline.
5. Commit on the working branch. Do not push or publish unless asked.

## Publishing

Publish only when asked, through the prototype's own publish. A canvas is private until published. Publishing is the only way it leaves the machine, and it opens the canvas to everyone who can open the prototype.

- **Keep the audience as asked.** Do not widen it further, with a public link, a hosted canvas tool or a copy elsewhere, unless the person asks.
- **Check what leaves.** Before publishing, confirm every item shows only the prototype's mock data. Nothing from production or customer accounts, no pasted internal documents, and nothing from the layer's local notes or drawings.
- **Say it is online only with the link.** Call the canvas published only when the publish command returns its hosted URL, and give that URL with the route. A local route or a successful build does not count.

## Delegating

The build can go to a smaller model, but give it this whole quality bar and review the result in the browser yourself before reporting. Do not accept a canvas on the delegate's word.
