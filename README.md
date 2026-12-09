# Skills

Agent skills for design and product work. They work in **Cursor**, **Claude Code** and **Codex**: one folder per skill, one `SKILL.md` each.

## Skills

- [**ambition**](skills/ambition/SKILL.md): Type `/ambition` when a task feels too small. It reads the chat and the project, then pushes in three directions: altitude (the outcome the task serves), depth (the raw material and methods a field's best expert would use) and range (what another field would bring). It replies with three to five ranked ideas, each specific enough to act on, and the evidence that would show it worked, all explained bottom up in plain, simple English so it lands on one read. It never runs on its own and doesn't start the work until you pick an idea.

- [**design-canvas**](skills/design-canvas/SKILL.md): Lay out ideas on a canvas, mark them up and hand the notes back to the agent. Explore variants, document every state of a system, play back responses or decisions, tune a component's values or lay out a flow, each with its own layout, as a quiet, minimal page in your prototype app built from its real components. Comes with a quality bar for the page and, where the app has an annotation layer, a way to comment, draw, point with arrows or inspect and edit an element live, then copy everything back as one message to paste into the chat.

- [**dev-mode**](skills/dev-mode/SKILL.md): Turn any web prototype into its own handover, with any design system. One script adds a floating Controls panel with a Review / Dev switch. Review is the tuning panel: sliders, toggles and pickers for the parameters that form the prototype's visual structure (spacing, radius, density, columns, widths, type scale, which regions show) and for its variants, all kept in the URL so a link reproduces the tuned screen. Dev docks an inspector that documents any element: its design-system component, configuration, tokens, layout, anatomy, states, accessibility, content and acceptance criteria. Copy for agent hands the whole screen to an engineer's coding agent. You describe your design system once as data, and every prototype reuses it.

## Install

```bash
git clone https://github.com/sandor-g/skills.git ~/skills && ~/skills/install.sh
```

Every skill is symlinked into `~/.cursor/skills/`, `~/.claude/skills/` and, when Codex is installed, `~/.codex/skills/`. Update with `git pull` in `~/skills`; because the installs are links, every agent gets the new version at once. Start a new chat afterwards, since agents read their skills folder at session start.

To install for one agent only:

```bash
~/skills/install.sh ~/.cursor/skills
```

On Windows, or anywhere symlinks are awkward, copy `skills/<name>/` into the agent's skills folder instead.
