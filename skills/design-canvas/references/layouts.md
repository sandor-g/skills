# Canvas layouts

Each kind of canvas has its own layout. Pick the kind from the request (see the table in `SKILL.md`), then build that layout. Everything here sits inside the rules that hold on every canvas, in `SKILL.md` under "Always true".

## Explore variants

Options for something that doesn't exist yet, compared on equal terms.

- Two to four options side by side as columns, each at the width it would really have. Five or more, or options wider than about 480px, go as stacked rows instead.
- Above each option: a short name (A, B, C or a two-word name) and a one-line idea. Nothing else.
- Every option sits in the same context (the same card, data and screen size), so only the idea changes between them.
- Each option works: expand, apply, dismiss, page, open and close, verified with real clicks. Context that isn't being explored is a neutral placeholder, a titled container with blank boxes.
- No winner is marked until the person picks one. When they pick, keep that option and remove the rest cleanly.

## Document a system

Every component, variant and state of a system on one page, so every use case and edge case can be seen at once.

- One section per component, in the order a person meets them, each with the component's name as a bold section heading.
- Inside a section, a grid: variants as rows, states as columns (default, hover, focused, disabled, loading, error, empty). Leave a cell blank when that state can't happen, rather than inventing one.
- Label rows and columns once, at the edge of the grid, in the lighter grey.
- Include the edge cases as their own rows: long text, missing image, zero, one and many items, the narrowest width, right-to-left where the product supports it.
- Everything is the real component with representative props. Never a picture or a mock of it.

## Play back responses

What the product really returns for each case, such as every kind of answer the agent gives.

- One row per case, in two columns, with a hairline divider between rows.
- Left, about 320px, sticky while a long item scrolls: the case's bold title, then what it shows, when it's returned, a few sample prompts checked against the real routing, and any short note.
- Right, at the item's real width (about 520px for a chat answer): the real exchange, the user's message in the product's own bubble, then the bare response through the real pipeline.
- About 192px between the columns. Follow "Catalogs: show the real thing" in `SKILL.md`.

## Play back decisions

What was decided, so people who weren't there can catch up and challenge it.

- One section per decision, in the order they were made, newest last, each headed by the question it answered ("How does the agent ask before spending?").
- Under the question: the options that were considered, small and side by side, with the chosen one at full size or marked with the single accent. One or two sentences on why, and the date and status (decided, trial, revisited).
- Show each option as the real thing where it still exists, and as a screenshot from the time where it doesn't, labelled with its date.
- No narration of who said what. Link the source (a ticket, a doc) in the section's last line if there is one.

## Tune values

A playground for one component, to try values before they're pinned down.

- The component is large and central, on its own, at the size it really appears.
- The controls sit in one column beside it, about 320px, grouped by what they change (spacing, type, motion, copy), each showing its current value and its token where one exists.
- A short row of named presets above the controls ("Compact", "Default", "Roomy") and a Reset. The current values can be copied as code or tokens.
- Changes apply live, with the product's own motion.

## Flow

The steps of a journey in order. This layout is the newest of the set, so check it against the person's intent before building on it.

- Steps left to right in order, numbered, each the real screen at a reduced scale with its name underneath.
- A thin connector between steps, with the action that moves the user on ("Taps Continue") in the lighter grey.
- A branch (an error, a skipped step) drops to a second row under the step it leaves from, and rejoins where it rejoins.
- Each screen is clickable at full size, so the flow can be walked through as well as seen.
