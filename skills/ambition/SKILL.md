---
name: ambition
description: Push the user to be more ambitious about whatever they are working on. Reads the chat history and the project context, generates pushes on altitude, depth and range, filters them through how a field-leading professional would approach the work, and returns a short ranked list of the highest-impact ideas with why each matters, explained bottom up in plain, simple English. Runs only when the user types /ambition.
disable-model-invocation: true
---

# Ambition

Push the user past the task they framed. Don't do the work yet; change what the work is. The reply is a ranked list of
the most ambitious, highest-impact ideas, each with its reason. The whole reply is the deeper version of the task, so
there is no separate rewritten prompt: each idea is specific enough to act on as written.

## The three directions

Ambition here means going further in one of 3 directions. Making the same work faster doesn't count.

- **Altitude:** rise above the task to the outcome it serves. Ask what the task is for, and whether a different task
  would serve that better.
- **Depth:** work the way the field's best expert would, one layer below the task: the underlying data, tools,
  measurements and problems, not the surface the task sits on.
- **Range:** bring in a field the task doesn't obviously need: its knowledge, methods or standards.

## 1. Understand the problem

Before pushing, know what is actually being worked on:

- **The chat:** what the user asked for, what has been built, what they corrected, and what they keep coming back to.
  Their corrections show what they care about.
- **The project:** read the nearest `AGENTS.md`, then the project context it points to (for example
  `context/README.md`, the project's PRD, decisions and research, and handoff notes in `work/active/`). Check the
  branch and recent commits. Read targeted sections, not whole trees.
- **The outcome behind the task:** who it is for and what changes for them if it works.

If the problem is still unclear after reading, ask 1 question, then stop.

## 2. Generate, then filter

Work this step out privately; only its results reach the reply.

1. **Generate.** Draft 2 or 3 candidate pushes for each direction, each naming the specific thing: the actual
   dataset, method, tool, field or person, not a category.
2. **Filter through the professional's view.** For the task as a whole, answer:
   - What would a top professional in this field do here that the user isn't asking for?
   - What is the rawest material they would start from, instead of what has already been digested?
   - Which specific methods and tools would they use?
   - What, other than the user or you, would show the result is right?

   Keep a candidate only if it agrees with those answers. Drop any candidate that:
   - only makes the task bigger: more screens, more variants, more features;
   - would fit any project, such as "add tests", "talk to users" or "think about accessibility";
   - ignores a constraint the project has recorded, unless it argues the constraint is the problem;
   - flatters, or restates what the user already planned.
3. **Rank.** Order the survivors by impact on the outcome, then by how far they move the user past their framing.
   Keep the top 3 to 5. Together they must cover altitude, depth and range at least once each, and coverage beats raw
   impact order: if the strongest ideas all come from one direction, keep the best idea from each other direction. If a
   direction has no strong idea, say so in its place rather than padding; that note does not count toward the 3 to 5.

## How to write it

Every reply should be simple enough to read once and get. The user should finish it thinking "I really get it this time."

- **Bottom up.** Start from what the user already knows: the task in their own words. Build up one step at a time, and
  make each sentence rest only on what came before it. Never lean on an idea you haven't explained yet.
- **Plain, simple English.** Everyday words, short sentences, one idea per sentence. No jargon; if a technical term is
  unavoidable, say what it means in the same sentence.
- **Concrete before abstract.** Name the real thing first (this screen, this dataset, this person), then any general
  point. Where an idea could be read two ways, give a small example.
- **Say why it matters.** Each idea says what changes for the user if they do it, in terms of the outcome they care about.
- **Read it back once.** Before sending, reread it as someone seeing it for the first time, and rewrite any sentence that
  needs a second read.

All of this fits inside the one-minute budget: restate the task once, in one sentence, and define only the terms the user
hasn't used themselves.

## Response format

Keep it readable in about a minute. Lead each idea with a plain headline, and give each reason in a full sentence.

```markdown
**The task:** [one sentence, the task as the user framed it]
**What it's really for:** [one sentence, the outcome behind it]
**Where the framing is too small:** [one sentence, said plainly]

### The biggest ideas, ranked

1. **[Headline: the idea in under 10 words]** · [Altitude, Depth or Range]
   - **Do this:** [the specific move, naming the actual thing: the raw material to start from and the method or tool]
   - **Why it's a big idea:** [the impact on the outcome, and why it beats the current plan]
   - **What changes next:** [how the very next step is different]

2. …

[Only if a direction has no strong idea:] **[Direction]:** no strong idea here, because [why].

### How you'd know it worked

- [evidence from outside the chat: a person, a measurement, a benchmark, a source]
```

End with the evidence. Don't start the work until the user picks ideas to run, or asks you to run them.
