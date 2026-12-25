# Implementation Plan: a person sets a repository's setup (#1094)

## Alternatives considered

C1 and C2 are the decisions C5 and C6 of the first part's frame as it stood before the work was cut in two, and this frame alone holds them now. C3 and C4 carry C7 and C8 of that frame, which stand there for the repository's command, on to the person's. The first part's built tree contradicts none of the four. C4 now also says what a Save of the person's command does to the keeper's saved command.

| Approach | Failure scenario | Verdict |
|---|---|---|
| C1. The settings show both files and edit a command and patterns of the person's own, kept by the daemon, and Owlery writes neither file | A person who owns the repository and wants to change the command for the team still edits the file outside the app | chosen: a person who opened somebody else's repository does not expect a setting to modify a file of it, and `docs/architecture.md` *State lives in three places* rules both ways |
| C2. The person's command runs in place of the repository's, and the person's patterns are read after the repository's | A team changes `.worktreesetup`, and a person with a command of their own goes on running theirs. The settings show both | chosen: one command runs, as before this work, and git reads two texts as one list (`frame/grounding.md` F4) |
| C3. Keep the compare of the command with the text the client showed, for either source. The alternative weighed as its equal decides from the store and the file alone and drops the text from the messages | Kept: a reader meets two conditions for a repository's command. Replaced: a command saved between a drawing and its press runs unseen by that press | chosen: keep. The premise is that every path that begins a setup's command hands the shown text to a compare, which stands at F2 and F5 |
| C4. Keep the keeper's saved command and its compare, and have a Save of the person's command put the command a new worktree then runs in its place. The alternative weighed as its equal drops the saved command | Kept: the keeper's file and the store are written one after the other, and a daemon that stops between them holds the ready worktree until the next Save. Replaced: the keeper's file changes its form and an earlier build's file needs a reading of its own | chosen: keep. The premise is that the keeper compares at one place (F5) |
| C5. The person's command takes no approval, and a change of the repository's command beside it asks nothing and fails nothing | A team adds a step the person's command lacks, and the person learns it from a work item that does not build. The settings show the new text | chosen: an approval says that the person read a text somebody else wrote. The person wrote this one, a role session cannot set it by itself (F6), and a program that can already runs as the person (F7) |
| C6. While the field of the person's command holds one, the approval's box is clear and takes no press, and a Save leaves the approval | A person who wants to take the approval back first empties the field, in the same dialog | chosen: the box says what runs in new worktrees, and the repository's command does not |
| C7. Both fields take several lines | Return in a field makes a line and does not save | chosen: a repository's command may hold several lines, and a person who copies it into a field of one line would run another command |
| The words of each sentence outside the labels the rows of `docs/design.md` state, and the file each case stands in | Either wording, or either file, gives the results of the design's acceptance rows | left to the build: no other person, program or later phase reads them by spelling |
| How the daemon hands git the person's patterns, and how what a ready worktree was made from names the person's setup in `ready-worktrees.json` | Either way gives rows S2 and S6 | left to the build: no reader stands on it. A daemon of an earlier build compares the saved command with the file's and the copied paths by their digests, and makes the ready worktree again or holds it where either differs |
| Each further place, outside the policy root, that states a fact of the design's `## Statements of a rewritten fact` and that its searches did not print | A comment, a docstring or a case's title goes on stating the old fact | left to the build: the proofer stands on which places a phase rewrote, and reads them in `trail/phases/phase-N.md` under `## What this phase found` |
| Where the code goes that would take a file past the limit of `scripts/file-sizes.mjs` (F9), beyond the modules the design's *Scope* names | A cut by another line gives the same behaviour | left to the build: the suite's case of the bound refuses a file past the limit, and no later phase reads where the cut fell |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing of this work. It builds on the first part's merge | The daemon keeps a setup command and patterns the person set, runs the person's command in place of the repository's, and copies the paths either text names, on every path and in a ready worktree. *Scope* items 1 to 4. H1 to H4. The items of `## Rule changes` for `docs/architecture.md`, and those of `docs/product.md` that change a sentence, with their Korean editions and `check:` lines that name the new cases. The statements of R1, R2 and R3 in `apps/desktop/src/daemon` and `apps/desktop/src/shared` | From `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs <files>` over the test files `node apps/desktop/scripts/tests-reading.mjs <changed paths>` lists, in the layers `logic`, `process`, `daemon` and `pty`. From the top: `node scripts/documents-check.mjs`. The run on the real path of the issue's *Done when* item is phase 2's, since no window sets the person's setup yet. No run is given to the orchestrator | ba7cfe39b |
| 2 | H1, H2, H3, H4 | The repository's settings show the repository's command and patterns and edit the person's own, and the window's other places say what a setup copies and runs whichever text names it. *Scope* item 5. The items of `## Rule changes` that add the person's setup to `docs/product.md`, and each item for `docs/design.md`, with their Korean editions. The statements of R1, R2 and R3 in `apps/desktop/src/renderer`, `README.md` and `README.ko.md`. `user-flow.md` for the flow of the settings | The commands of phase 1. For the issue's *Done when* item, one run on the real path: a case of the layer `app`, through `node scripts/test-in-electron.mjs <file>` from `apps/desktop`, that starts the built app on a repository whose main checkout holds both files, reads the repository's command and patterns in its settings, saves a command and a pattern of the person's, creates a work item, and sees that command's effect and the matched path in the worktree, with `git status --porcelain` of the main checkout as it was. The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, for the views the phase changes, whose shots the work item commits. No run is given to the orchestrator | |

## Overlap with the release

Read on 2026-12-25.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| The first part of #1094, `1798157571` | Each file of the setup, its views, its rows of the documents and the settings dialog | the first part | This work builds on its approval, and its build starts once that merge is in the base |
| #469, a role session writes no file another program runs | `docs/architecture.md` and `docs/design.md` with their Korean editions, in other paragraphs and rows, and `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/renderer/index.html` in other places. Its class of files holds `.worktreesetup`, which a role session writes in a worktree and this work reads in the main checkout, so neither changes what the other reads | #469 | It is built and in review, and this work's build waits for the first part. This work takes it by merging the base |

#285, #1258, #703 with #735, #1696 and #1995 stood merged in the base this frame read.

## Operational impact

- `repositories.json` gains the field `setupOwn` of a repository. A daemon of an earlier build writes it back as it stood and runs nothing of it.
- Until a person sets a command or patterns of their own, each repository's setup is as before.
- The work adds no environment variable and no dependency, and it does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. The issue's first *Done when* item is read as the first part's frame read it: the settings show the two files of the repository and edit a setup of the person's own, which Owlery keeps, since `docs/architecture.md` *State lives in three places* has Owlery write neither file. The build waits for the first part's merge. The three parts beyond the issue and what the framer met outside the work are lines of #2006 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `feat:` | The settings gain a command and patterns that a person sets, which no earlier version let them | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | What this part takes beside its frame: a command shown for an approval, or shown as one that runs, draws each character that a person cannot see or that turns the order of the text, such as a control character, a bidirectional mark or a character of no width, as a visible sign of its code. The approval is still of the file's text as it stands. The builder writes the rule, its place and its cases into this frame first | The inspection of the first part read that the form and the settings put the file's text into the page as it is, so a person can approve a command other than the one they see. The release brings the approval in, so the release closes this | `docs/roadmap.md` *How a finding becomes an issue*: what the open release's own work brings in is decided before it closes |
