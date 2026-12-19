# Implementation Plan: the open rows of a closing memo get a machine-readable form (#1609, #1608)

## Technical context

The tree as read at `8cf2f2bcc`.

- `apps/desktop/src/daemon/settle.ts` holds the reader the work replaces and the read of a commit that calls it (`frame/design.md` G1, G9).
- `apps/desktop/src/daemon/record-blocks.ts` holds the grammar of an `aicd` block and each kind, and `apps/desktop/src/daemon/decision-record-text.ts` is the reader of a record built on it (G3).
- `apps/desktop/src/daemon/stage-commit.ts`, `build-stages.ts`, `comment-stages.ts` and `gate-failure-stages.ts` of the same folder commit a stage's records, a crafter's `gaps.md` among them, and `apps/desktop/src/daemon/chain/prompts.ts` writes each stage's prompt (G5).
- `apps/desktop/role-bundle/templates/records/sdd-gaps.md` and `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* state the form a crafter of the Owl Chain writes (G1, G11).
- The plugin's `lib/gaps.py` reads the form this repository's own memos are written in (G6).

## Alternatives considered

What each form costs the party that writes a memo stands in the first six rows. A person writes a memo in an editor, and an agent writes it in its worktree at the moment it decides not to run something.

| Approach | Failure scenario | Verdict |
|---|---|---|
| A row is one `aicd` block in `gaps.md`, written by hand by whoever writes the memo, and read by the block reader (`frame/design.md` H1) | A person writes four or five short lines in a fence where a table took one line, and closes a row by changing one line and adding one. An agent already writes blocks of this grammar for a finding and for a close. A wrong block is named by its line at the stage's commit (*Scope* item 6). | chosen: the opener of a block is one exact line, so whether a row stands is no question of how Markdown renders, and the block reader, its refusals and its cases exist (G3). It changes what produces the symptom (G1). |
| Keep the table and the list of the lines the form writes, which stands in the tree | It costs a writer nothing new in `## Not verified`. It costs a writer of the other two sections a rule nobody states to them: a line of prose there that opens with a number, a quote mark `>` or a space keeps the directory. The premise that keeps the structure is that the list names every line the form writes. Checked against G2, it does not hold: rounds 11 and 12 each found a line the list let through after the list was written, and the two prose sections have no form to list. | rejected |
| Keep the table and read the memo as rendered, with a Markdown parser (#1608's first item, first half) | It costs a writer nothing. The daemon holds no parser (G12), and the plugin's reader is Python with the standard library alone, so the two readers of one memo would run two parsers. A look-alike letter in a heading renders as the heading and still is not it, so the reader would still judge spellings. | rejected |
| A file a machine reads beside the memo, or a header of fields at its top | A fact then stands in two places, or the memo stops being what a person reads. An agent that writes JSON or YAML by hand escapes quotes and line breaks, and this repository's two readers share no grammar for either. | rejected |
| Owlery's code writes each row: a crafter hands a row back in its answer, or runs a command, and nobody edits the file | A person cannot close a row in an editor. A crafter in a role session has no command of the daemon's to run, and a row handed back at the stage's end is written later than the moment it was decided, which the memo's rule asks for. The file stays a file anyone can edit, so the check is still needed. | rejected as the way a row is written. *What the daemon could do beyond the issue* of `frame/design.md` names what a writer would add later. |
| The block form in the memo and the table kept beside it, for the plugin's reader | Each row is then written twice, and a row closed in one place and open in the other has no reading. | rejected |
| The memo is read at the record commit of each stage a crafter ran, and the chain stops over one that does not read (*Scope* item 6), with the stage's prompt naming it (*Scope* item 7) | A stop costs a person's look in a chain the daemon runs. The prompt's line lets the next crafter stage mend the memo before its commit, so the stop is met only where a crafter leaves the memo unread in the stage that was told. | chosen: it is where the memo is written, and a build's record commit already stops over a phase record without its heading (G5). |
| The memo is read as a second check before the inspection | The form's error is then found after the rounds, at the far end from where it was written, and each workflow's inspector module gains a check. | rejected |
| The memo is read by `pr-check/` at the pull request | The pull request check reads no memo today (G4) and would need the kinds in its Python grammar, kept in step with the daemon's. A connected repository runs no `pr-check/`. This repository's memos are the plugin's to check until its form moves (G6). | rejected: *Scope* out item 2. |
| A memo of the old form is known by the exact line of its table's head, and a memo with no block is kept as holding no block (H2) | A memo of the new form that quotes that line is kept, which errs toward keeping and is named. | chosen: every memo of this repository's history holds that line or the line `- nothing` and no block (G7), so the two readings name each of them. The line is one of the old form's own, read across the change of form. |
| A memo of the old form is read by the old reader, kept as a second reader | The list of lines stays, with its chain of findings (G2), for as long as an old memo stands anywhere. | rejected: the issue's second *Done when* item keeps such a directory. |
| A memo with no block reads as a memo with nothing open | Each old memo that holds an open row of the table then lets its directory go. | rejected |
| A notice of the block reader keeps the directory, where the reader of `decisions.md` keeps nothing for one | A fence that looks like a block and is none keeps a directory until someone mends it. | chosen: the daemon's code writes `decisions.md`, and a person or an agent writes the memo, so a fence that is nearly a block is likely a row its writer meant. |
| A row is read wherever it stands in the file | A row block under `## Not done` counts as a row. | chosen: reading rows under one heading alone brings back the question of what a heading is (G2). |
| A row is read only under `## Not verified` | The heading's spelling decides again whether a row is read. | rejected |
| A block inside another fence is quoted text and no row | A writer who quotes an open row inside a longer fence has written no row. | chosen: it is the grammar's one rule for every kind of block (G3), and a second rule for the memo would be a second grammar. |
| A row carries an id | A writer picks the next number, and a repeated one is refused (H1). | chosen: a person, the dialog and later code name a row by something an edit above it does not move. |
| A row is named by its line alone | A reason quoted in an issue or a record points at another row after an edit. | rejected |
| The kinds of the memo's blocks stand in `record-blocks.ts`, beside every other kind | That file grows by two kinds (G10). | chosen: the file's subject is the grammar and its kinds, and a kind is built from pieces the file does not export. |
| The kinds stand in the reader's own module | The module would rebuild the grammar's pieces, or the grammar would export them for one caller. | rejected |
| Owlery's bundle and reader change in this work, and the plugin's form by the plugin's issue (*Scope* out item 1) | Until the plugin's form moves, this repository's own memos read as the old form, and the close does not wait for the settle on them (G9). | chosen: the bundle is Owlery's own, and a connected repository's memos are written under it. `frame/questions.md` Q1 offers the other orders to the person. |
| The check of *Scope* item 6 stops over a memo of the old form too | A work item in flight when the app updates stops once where its crafter does not rewrite the rows. | chosen: a memo left in the old form keeps its directory at the settle, where no crafter is at hand to rewrite it. |
| The check passes a memo of the old form | The memo is found at the settle, after the work merged. | rejected |
| What `closing-memo.ts` exports to `settle.ts` and to the check of *Scope* item 6 | | left to the build: phase 3 stands on what phase 1 takes, and reads it in `trail/phases/phase-1.md` under `## What this phase found`. |
| Each further place that names the table, a cell of it or the section's `- nothing`, outside the policy root, that the search of G11 did not print | | left to the build: the proofer stands on the list phase 2 made, and reads it in `trail/phases/phase-2.md` under `## What this phase found`. |
| Whether A11's case stands in a test file `scripts/suite-reads.mjs` already names for the bundle, or that list gains a file | | left to the build: the suite fails on either way done wrong, and no other reader stands on the choice. |

## Phases

Every phase runs, in `apps/desktop`: `pnpm run typecheck`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` for the test files it changes and those `node apps/desktop/scripts/tests-reading.mjs <paths>` names for its paths; and, at its end, `OWLERY_BACKGROUND=1 pnpm run test:app`, since each phase changes what the built app is built from. The cells below add what is each phase's own.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The settle and the release close read a closing memo's rows as blocks: a new reader of the memo, the settle wired to it, the old reader and its cases gone, and the settle's rule in both editions of the architecture document. *Scope* items 2, 3 and 4, and of item 8 the two `change` operations of each edition. Delivers H1 and H2. | The commands above. The issue's second *Done when* item, on the real path: the built-app case of `test/settle-dialog.test.ts` shows the dialog keep one directory for an open row block and one for a memo of the old form, each with its reason. The third item: the search under this table prints no line. #1608's second item: A2's case. | `d085bd129` |
| 2 | H1 | The role bundle tells a crafter, a proofer and an inspector the block form: the template and each sentence that named the table. *Scope* item 5. | The commands above. The first half of the issue's first *Done when* item, the form as the party that writes the memo is given it: A11's case, which reads the template and the skill's examples in the tree through the reader. || `1808c68d3` |
| 3 | H1, H2 | Owlery refuses a closing memo that does not read at the commit of the stage that wrote it, and tells the next crafter stage of one: the check, the prompt's line and the rule in both editions. *Scope* items 6 and 7, and of item 8 the `add` operation of each edition. | The commands above, with A7's, A8's and A9's cases. The second half of the issue's first *Done when* item, on the real path, is A10. It starts an agent, so the orchestrator takes it: it starts the app built from the branch as `docs/architecture.md` *Measure before building* gives, runs one build stage of a one-phase work item of a scratch repository on the Owl Chain on a real crafter session, and reads that the stage's commit holds a `gaps.md` the settle's plan reads without a refusal. Its bound is 30 minutes: the app's build, the stage's session, and the read. The number is set by judgment and from no run. The limits outside the repository its time stands within are the rate and the account's usage limit of the service the session runs on, and the machine's cores, which other sessions' runs share. | |

The search of phase 1, run from the repository's top, is the command of `frame/design.md` G13 without its `-c` and its commit:

```
git grep --no-color --no-line-number -P 'openGapsOf|MEMO_PROSE|MEMO_SECTIONS' -- . ':!agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form'
```

Phases 1 and 2 merge together: after phase 1 alone the bundle still writes the table, and each new memo would be kept. Phase 3 can merge on its own after them. Cut there, the issue's first *Done when* item is met but for "checked where it is written", which goes with phase 3.

## Overlap with the release

Each other item's issue and branch were read on 2026-12-19. The branches of #1605, #604, #1607, #1587 and #1601 then held each its `routing.md` alone and no frame. #239's branch did not descend from this release's base: its last commit is dated 2026-11-30, and what it frames was written against an earlier tree.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1605 | `apps/desktop/src/daemon/settle.ts`: #1605 changes the read of one object after the batch fails, and this work the memo's reader and the comments that cite it. `apps/desktop/test/settle-removal.test.ts`: #1605 adds a case beside the one on a record git cannot read whole, and this work replaces the two cases of the memo. | #1605 | Its issue holds the round's ready fix, so it is the smaller diff and the likelier to clear first. This work then merges the base inside rounds it spends anyway. |
| #239 | #239 starts a settle, which reads the rule this work changes. | #1609 | `routing.md` *Why this way* orders #239 after this work. |

#604, #1607, #1587 and #1601 meet this work nowhere by their issues: none changes the settle, the closing memo's form or the bundle's texts on it. #1601 carries the release's version move, and this work adds its `changelog.md` alone.

## Operational impact

- **A compatibility break for a connected repository's memos.** After the update, a memo in the table's form keeps its directory at every settle, named as the form before this one, until its rows are rewritten as blocks. A work item in flight has its next crafter stage rewrite them, and stops once where the crafter does not.
- **This repository's own memos stay tables** until the plugin's issue of `frame/design.md` *Scope* out item 1 ships, and the consequence for its release close is `frame/questions.md` Q1.
- No migration runs, and the work adds no environment variable and no dependency. This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-19 | Which frame statement this corrects: *Phases* row 3, with *Scope* items 6 and 7, item 8's `add` operations, and rows A7 to A10. In their place: this work builds phases 1 and 2 alone, and phase 3 is cut into #1626 in `release: 0.12.0`, which carries that design; the issue's first *Done when* item is met here but for "checked where it is written", which goes with #1626. | The frame names this cut as the one that leaves phases 1 and 2 whole. Phase 3 adds a check, a prompt's line and a run on the real path through a real crafter session, bound at 30 minutes, past what one pull request should hold beside two phases. | `CLAUDE.md` *Work items across sessions and machines*, the bullet *A unit of work stays small enough to finish, check and merge before what it stands on moves* |
| 2026-12-19 | Which frame statement this corrects: the `to` text of `frame/design.md` `## Rule changes` for the paragraph of `docs/architecture.md` and its Korean edition that says a line outside a block decides nothing. In its place: the wording round 1's finding 1 gives, that a line opening an HTML comment anywhere in the memo, or a line opening with `<` and a letter above its blocks, leaves the memo unread and keeps its directory; the fix pass writes it into both editions, the bundle's `skills/implement/SKILL.md` and the comment of `closing-memo.ts`. | Round 1's finding 1, from the round's probe and the build's own cases `closing-memo.test.ts:98` and `role-bundle-frame.test.ts:301-305`. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` `## Removes`, its first sentence, and *Operational impact*'s sentences that stand on phase 3. In their place: this work adds no check; it takes out #139's list of the lines the form writes, and the reader of the blocks stands in its place. The check of *Scope* item 6 is #1626's, with its own `## Removes`. `changelog.md` is written by round 1's fix pass, since no phase was the last when the cut was made. | Round 1's finding 2 and its note on the sentences `agentic pr-body` copies; the cut row above. | `CLAUDE.md` *Work items across sessions and machines*, the bullet *A unit of work stays small enough to finish, check and merge before what it stands on moves* |
