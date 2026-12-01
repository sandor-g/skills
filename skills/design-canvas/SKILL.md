---
name: design-canvas
description: Lay out ideas on a canvas, mark them up and hand the notes back to the agent. Compare options side by side, or see what the product really returns. Use when asked to "map out options on a canvas", "lay out on a canvas", "show on a canvas", "explore options on a canvas" or "show me what the system returns". Not the Cursor Canvas (.canvas.tsx) artifact.
argument-hint: "[what to lay out, and whether it is an exploration or a catalog]"
user-invocable: true
---

# Design canvas

A design canvas is a quiet reference page that puts things side by side so they can be judged and discussed. It is a route in the prototype app itself, so it can use the real components; it is not a slide deck, a standalone HTML file or a Cursor `.canvas.tsx` artifact.

There are two kinds. Decide which before building:

- **Exploration**: compare design options for something that does not exist yet, such as toolbar layouts or a suggestion system. Each option is a working mock you can interact with.
- **Catalog**: show what the system already does, such as every kind of response an assistant returns or every state of a component. Fidelity is the point: render the real components and the real pipeline output over the prototype's own mock data, never production or customer accounts. Never mock a catalog.

## When to reach for it

When someone asks to map out, lay out or show something on a canvas, to compare design options side by side, or to see everything the system returns for a case.

Not for a change to one screen or component (make it in place), a data chart, a slide deck or a write-up.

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
- **Layout:** for an exploration, options as columns or stacked rows, each with a short name and a one-line idea. For a catalog, one row per item in two columns. On the left, the item's bold title, then what it shows, when it is returned or used, a short list of sample prompts (checked against the real routing, not guessed) and any short note, with clear space between those groups and the group labels in a lighter grey. On the right, the real thing at its real width. A light hairline divider between rows. The left column is about 320px and sticks while a long item scrolls, with a generous gap of about 192px before the right column. It stacks into one column on narrow screens.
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

A canvas is most useful when the person reviewing it can mark it up and hand the agent one message. If the app has an annotation layer, use it; if not, build the canvas anyway and leave markup out.

A good layer, and what to look for in one:

- **Four tools in one small toolbar**, each with a single-key shortcut: Move (the page behaves normally), Comment, Draw and Arrow. **Escape** gets out of everything at once: open notes and panels close, an unsaved drawing is dropped, and Move is selected.
- **Comments** pinned to an element and anchored to its section, so they follow the layout when it changes. The note card shows what it points at, the section and the component, as quiet tags side by side.
- **Drawing and arrows** share one drawing. A drag with Arrow becomes a clean arrow, like a screenshot tool's. Undo, Redo and Erase stay in reach, the pen palette stays hidden until asked for, and the page still scrolls while drawing, with the marks moving with it. Keep the layer's own history so scrolling is never an undo step.
- **A note beside the mark.** Once something is drawn, an optional note appears right next to the newest mark: below it with left edges aligned, or above it when there is no room. It uses the same card as a comment, keeps clear of the toolbar and the queue, and moves back with Undo and Redo.
- **A queue that stays out of the way.** With nothing queued it isn't there. With items, it is a small count in a corner of the screen, beside the toolbar rather than stacked above it. Adding doesn't open it. Clicking the count grows the list out of it, and a press outside or Escape folds it back. Removals can be undone for a few seconds.
- **One Copy for chat button** that builds a numbered, paste-ready message. Drawings are saved locally and referenced by path. The person pastes it into the chat, so nothing reaches the agent without them seeing it.
- **Everything stays on screen.** Tooltips, notes and panels never get cut off at a viewport edge.
- **Local only.** Notes and drawings stay on the machine. Do not upload internal product screens to a hosted canvas or annotation service without explicit permission.

### Reading pasted notes

Each line names where the note is and what it says, for example `Comment on <section> › <Component> "<element>": <note>` or `Annotation on <section>: <note>`, and a drawing's line ends with its file path. Open each drawing to see what was marked, but only from the layer's own drawings folder; ask before opening any other path. Use the section and element names to find each item on the page, and act on it.

### Testing the layer without disturbing anyone

- Point the layer at a temporary notes folder for test runs, so the person's own notes and drawings are never touched.
- The person often has the canvas open. Drive only a browser tab you opened yourself.
- Never overwrite the person's clipboard in a test. Record what would have been copied instead.
- Cover the whole loop in one click-through test: comment, draw, arrow, queue, undo, copy and Escape.

## Verify, then report

1. Open the route and check that every section renders, with nothing empty or broken.
2. Test the interactions with real clicks.
3. Take screenshots of the top and of each key section, and include them in the report.
4. Run the type checker, the linter on the new files, and the test suite against its known baseline.
5. Commit on the working branch. Do not push or publish unless asked.

## Delegating

The build can go to a smaller model, but give it this whole quality bar and review the result in the browser yourself before reporting. Do not accept a canvas on the delegate's word.
