# Implementation Plan: a command that exits at once keeps its output

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The spawn helper opens and closes `/dev/tty` before it becomes the command, in the repository's patch of node-pty | The open fails, and the pane can lose its output as it does today | chosen: it makes both closes harmless, the daemon's and the process's own, in the program that already runs between the start and the command. The counts are in `frame/grounding.md` *Facts* |
| `TerminalSession.kill` writes Control-Q beside its signal, for every kill | A program that reads its keys raw is handed one more key as it is ended | chosen: the daemon cannot see that a terminal is stopped, and a process being ended has no use for the key. Without it a stopped pane does not end |
| The case of S2 starts a command that does not open `/dev/tty` itself, such as `/bin/zsh -f -c` | A case with `/bin/sh` passes against today's library and holds nothing | chosen: `frame/grounding.md` *Facts* names the shells that hide the loss |
| The case of S2 holds its thread for longer than 0.6 s after the command has printed | A shorter hold passes against today's library | chosen: the limit is the system's, 60 ticks of a clock of 100 a second |
| How long past 0.6 s the case holds, and how the cases learn that the command printed or the terminal stopped | None: each stands inside one case | left to the build: no other person, program or phase reads how a case drives its own process |
| Whether the kill writes Control-Q before or after its signal | None: both orders ended every stopped process of the probe | left to the build: no reader can tell the two apart |
| A further place outside the policy root that says how a pane's output ends | A reader meets a sentence the change made false | left to the build: the proofer reads which places the build changed, in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A command that prints and exits at once keeps its output however late the daemon reads it, and a pane whose output was stopped still ends when it is closed. *Scope* items 1 to 4 | The suite, in `apps/desktop`: `node scripts/test-in-electron.mjs test/pty.test.ts`, and the built-app files with `pnpm --filter @owlery/desktop run test:app`, since `patches/` is one of their inputs, at the point `docs/testing.md` *The runs of a work item* gives that run. The case of S2 is shown red against the install made before the patch changed, and the case of S4 with the write of Control-Q removed. S1: the count of `frame/grounding.md` *Facts* once more after the install, at least 400 starts of `/bin/echo`, 8 at once, beside 48 busy loops and 8 loops that start processes for at most a minute, with 0 empty ends. S3: a real daemon opens a pane under `/bin/zsh` with an empty profile and a command that does not exist, its thread is held for longer than 0.6 s after the shell has ended or waits to end, and the pane's replay holds the shell's message and then the exit line | fd9af42dc |

The phase is one spawn's work: a few lines of the patch, one method, the cases of `frame/design.md` *Scope* item 3 and one rule in two editions.

## Overlap with the release

Read on 2026-12-23, in each item's frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1842 (with #1859, #1857) | `docs/architecture.md` and its Korean edition, each its own rules | #1861 | This is the smaller change and likelier to be cleared first. The later merge keeps both rules |
| #281 (with #283) | the same two documents, each its own rules | #1861 | as above |
| #1542 | the same two documents, each its own rules | #1861 | as above |
| #1837 | the same two documents, each its own rules. It also changes `apps/desktop/src/daemon/daemon-work-items.ts`, which calls the kill this work changes and which this work does not edit | #1861 | as above |

No source file and no test file is shared with any of the four.

## Operational impact

- The patch of node-pty changes, so each worktree needs `pnpm install` after it takes this change. Until then its panes and its run of `apps/desktop/test/pty.test.ts` use the old helper, and the new case of S2 fails there. The hosted jobs install for each run.
- No migration, no new environment variable, no new dependency, and no change of a message or a stored file.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | A person's pane loses what its command printed, and the change repairs what the app ships. | the prefixes of AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | Read at the commit that adds the frame. The issue asks that the output of a command that ends at once is kept, or that the failure tells its cause: S1 to S3 hold the first, and `frame/grounding.md` names the cause with its counts. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
