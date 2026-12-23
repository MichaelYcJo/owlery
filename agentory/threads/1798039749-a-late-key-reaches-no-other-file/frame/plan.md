# Implementation Plan: a late key reaches no other file

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The daemon writes a pane's keys synchronously from a queue of its own, and reads before each write that the terminal is open | A write that held the thread would hold every pane. The descriptor does not block, and each try makes at most one write | chosen: the write and the close stand on one thread, so none can fall between the check and the write. `frame/grounding.md` *Facts* gives the runs |
| A kill's Control-Q joins the end of that queue | Where keys wait for a full terminal, Control-Q waits behind them. Today it is refused there and lost | chosen: one queue gives the order the issue asks for with no rule of its own, and a pane that outlives its kill loses no key |
| What still waits at the terminal's close is dropped, with no line in the pane or the log | A person who pasted into a pane that ended does not learn how much its program had read | chosen: no process is left to take the keys, and nothing the pane shows speaks of them |
| A write that fails for another reason than a full terminal drops what waits, and closes nothing | A key typed as the process goes is lost | chosen: the output the terminal still holds is read to its end, which a closed socket would lose |
| A full terminal is tried again after a wait that grows while it takes nothing and starts again once it takes something | A key waits up to the longest wait after room appears | chosen: what produces the wait is the pane's own program, which reads no input and stands outside the repository. Node gives no sign of room on a descriptor except through the socket, which `frame/grounding.md` *Facts* shows cannot take the keys |
| The queue stands in `apps/desktop/src/daemon/terminal-input.ts` | None found | chosen: it is a subject of its own beside the start of a terminal |
| The first and the longest wait | A longest wait past a tenth of a second would show as a late key | left to the build: no other person, program or phase reads either number. The probe used 1 ms and 50 ms |
| How the queue learns that the terminal is closed, and how its functions are named | None: both stand inside the daemon's two modules | left to the build: no other person, program or phase reads them |
| How the cases hold the pool, fill a terminal and find the number taken | None: each stands inside one test file | left to the build: no other person, program or phase reads how a case drives its process |
| A further place outside the policy root that says how a key is written | A reader meets a sentence the change made false | left to the build: the proofer reads which places the build changed, in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A key typed as a pane ends reaches that pane or nothing, and a key typed before a kill lands before the kill's Control-Q. *Scope* items 1 to 5 | The suites, in `apps/desktop`: `node scripts/test-in-electron.mjs test/pty.test.ts`, then `node scripts/test-in-electron.mjs test/daemon-panes-sessions.test.ts`, and the built-app files with `pnpm --filter @owlery/desktop run test:app` at the point `docs/testing.md` *The runs of a work item* gives that run. The cases of S1 and of S3's first half are shown red against the code before the change with the pool held, and S5's too. S2's is shown red with the check of the open terminal removed, S3's second half with Control-Q written past the queue, and S4's with the rest of a write the terminal took in part left out. Both *Done when* items on the real path, once and not kept as a case: a real daemon and a client over its socket, a pane under `/bin/zsh` with an empty profile, and the pool of the daemon's process held. The client sends a key and closes the pane, a file takes the number, and the file is empty once the pool is free. The client sends Control-S to a pane whose command goes on printing and closes the pane at once, and its process ends. S6: one paste of 1 MB to a program that reads as it can, through `TerminalSession`, beside the same through node-pty's write | 1bc79975b |

The phase is one spawn's work: one small module, two methods, the cases of S1 to S5 and two rules in two editions.

## Overlap with the release

Read on 2026-12-24 in the title of each item's leading issue and in the milestone's text. None of the frames was committed then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1894, #1884 (with #1878, #1877), #1875, #1892 (with #1510), #1855 (with #1538) and #1271 (with #1084) | `docs/architecture.md` and its Korean edition, where the item changes a rule there, each its own rules | #1876 | This is the smaller change and likelier to be cleared first. The later merge keeps both rules |

This work changes `apps/desktop/src/daemon/pty.ts` and `apps/desktop/test/pty.test.ts` and adds `apps/desktop/src/daemon/terminal-input.ts`. The issue of none of these items is about a terminal's input, so the framer expects no source or test file to be shared. #1884 may change `apps/desktop/src/daemon/daemon-work-items.ts`, which calls the kill this work changes and which this work does not edit.

#281, which the release before carries, merged into the release branch on 2026-12-24 and changes both editions of `docs/architecture.md`, and not the sentences of *Rule changes*. The build takes the base's merge before it starts.

## Operational impact

No migration, no new environment variable, no new dependency, and no change of a message or a stored file.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | A person's key can land in a file of the daemon, and the change repairs what the app ships. | the prefixes of AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
