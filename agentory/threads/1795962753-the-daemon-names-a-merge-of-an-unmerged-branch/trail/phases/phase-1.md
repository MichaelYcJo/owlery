# Phase 1: 1795962753-the-daemon-names-a-merge-of-an-unmerged-branch

## What this phase found

**The frame holds, and #454 moved some of its coordinates.** The frame read the tree at `c565955c`. The branch merged `origin/release/v0.3.0` at `1f591805` in `6eba1ea2`, which brought #454's changes to `chain.ts`, `worktrees.ts` and `chain.test.ts`. `daemon.ts`, `chain-command.ts`, the skill and `role-bundle.test.ts` were not changed by #454. At `6eba1ea2` the coordinates stand as follows (read: `git grep -n` at both commits):

| Frame coordinate at `c565955c` | At `6eba1ea2` |
|---|---|
| `chain.ts:466#whyNoBase` (plan *Technical context*; design G10 `chain.ts:466-470`) | `chain.ts:472` |
| `chain.ts:1038-1052#fixPassPrompt` | `chain.ts:1061-1083`, the function at `:1069` |
| `chain.ts:1250-1276#framePrompt`, and the clause at `chain.ts:1270` (design G20) | `chain.ts:1266-1306`, the clause at `:1300` |
| `worktrees.ts:1540-1557#trailerValues` (plan; design G7) | `worktrees.ts:1548-1566`, the function at `:1563` |
| `chain.test.ts:489` and `:1540` (design G20, the two frame prompt cases) | `chain.test.ts:500` and `:1551` |
| `chain.test.ts:2263` (design scenario 6) | the case that refuses a branch that left its base, at `:2262` |
| `chain-command.test.ts:481` (design scenario 6) | the same case, opening at `:469` |

No coordinate of `daemon.ts` the plan gives moved: `:647`, `#readBranch` with its `Promise.all` at `:5522`, `#workItemOf` at `:3463`, `#whyNoChain` at `:4071`, and `whyNoBase` called at `:4098`. `chain-command.ts#baseHere` stands at `:216-240`, with `whyNoBase` at `:237`. `stage-records.ts:600` still calls `trailerValues` for `IADD-Built-By:`. `worktrees.ts:40#BRANCH_OUTPUT_BYTES` is unchanged. #454 adds `pathsSinceCleared` and changes `pathsOfCommits`, and the reader of this work stands beside them and calls neither.

**Departures from the frame**, each with its grounds:

- **`takenWork` takes the trailer keys as a fifth parameter, `keys`.** `frame/design.md` *Data & interfaces* gives it four. The key `IADD-Routing` stands in `chain.ts#ROUTING_TRAILER`, and `chain.ts` imports `worktrees.ts`, so `worktrees.ts` cannot read it without an import cycle. A copy of the string in `worktrees.ts` would state one fact in two places, which `skills/core/SKILL.md` *The rule a mechanism is kept against* refuses. `worktrees.ts#trailerValues` already takes its keys the same way. The callers, `chain.ts#whyTookUnmerged` and `Daemon#tookOf`, pass `[ROUTING_TRAILER, EARLIER_ROUTING_TRAILER]`. `EARLIER_ROUTING_TRAILER` (`Seal-Routing`) is new in `chain.ts`, beside `ROUTING_TRAILER`, as the design's last sentence under *Data & interfaces* allows. `NO_WORK_ITEM` (`no work item`) stands in `worktrees.ts`, the module that reads it, and cites `chain_check.py#NO_WORK_ITEM`.
- **The `git log` adds `--date-order`** to the command `frame/plan.md` *Technical context* states. Git's default order does not promise that a parent is listed before its children, and two things rest on that promise: "the oldest listed commit" of *Scope* item 1, and `to` being the last commit listed, from which the first-parent line is walked. `--date-order` gives that promise and costs nothing more.
- **The last look keeps no `took`.** The design says nothing of the look. `last-look.ts#lookOf` copies its fields by name, so it drops `took` with no change. The daemon reads `took` again at its first read of each branch after it starts. `WorkItem.took`'s docstring in `shared/protocol.ts` says the look keeps none, and the cases that list the look's fields leave it out (`daemon-work-items.test.ts`, `daemon-inbox.test.ts#asLooked`).
- **`Daemon#tookOf` is a private method of its own**, as `#inspectionOf` and `#routeOf` are. It logs a failed read and keeps it as null, as *Scope* item 2 asks. Its `outside` is the base commit and the stored base branch where one is stored. A base branch that names no commit makes git fail, which logs and keeps null, as *Scope* item 2 states.
- **The fix pass prompt says the rule between its sentence on the commit and the sentence that opens "Then append".** *Scope* item 6 says "after its sentence on the commit", and this is the literal reading. The frame prompt says the rule on its own line, after the list of the other work items or after the sentence that names none.

**Tests that the change moved, each read against what it pins.**

- `daemon-inbox.test.ts`, "asks git for a branch's log and diff only where its head moved": it counted one `git log` at each head. The reading adds one more there, so the case now counts two at each head and names both readers. The case's claim, that git is asked only where the head moved, is unchanged. `frame/design.md` G8 ("runs once at each head") holds.
- `daemon-work-items.test.ts` and `daemon-run.ts#WORK_ITEM_FIELDS`: `took` is a field of a work item the daemon read, so the field list gains it. The look's list and the archived work item's list leave it out, as they leave out `inspection` for the archived one.
- `daemon-inbox.test.ts`, the case of a branch that is gone, leaves `took` out of what it expects, as it leaves out `inspection`.

**The cases were written after the code, so their red was shown by mutation**, which is a departure from `skills/implement/SKILL.md` *2. Implement test-first*. Each break below ran with `agentic mutate`, one command each, after its commit (executed). Each break run over a `pty` or built-app file ran under the machine lock the orchestrator named.

| Unit | Break | Cases | Verdict, and the line that failed |
|---|---|---|---|
| `worktrees.ts#takenWork`, the merge guard | `parents.length > 1 \|\| ` removed | `worktrees.test.ts` "the work a branch took" | red, at `:1708`, the merge that names another work item |
| the author and committer guard | the comparison replaced by `false` | same | red, at `:1700`, the commit its author did not commit |
| the own guard | `value !== own && ` removed | same | red, at `:1680` (scenario 1, where the branch's own commit is then named) and `:1690` |
| the `no work item` guard | ` && value !== NO_WORK_ITEM` removed | same | red, at `:1699` |
| the walk from the line's oldest commit | `line.reverse()` replaced by `line` | same | red, scenarios 3 and 4 |
| the walk of the first-parent line | the walk stopped at `to` | same | red, scenarios 3 and 4 |
| the exclusion of `outside` | the `^<name>` arguments removed | same | red, at `:1680` and `:1690` |
| `chain.ts#takenWorkSays`, the opening of a commit on the line | the test replaced by `false` | `chain.test.ts -t '#457'` | red, the case of scenario 4 |
| `chain.ts#fixPassPrompt`, the rule | `${TAKES_NO_UNMERGED_WORK} ` removed | same | red, the fix pass case |
| `chain.ts#framePrompt`, the rule where it names no other work item | the constant removed | same | red, the frame prompt case |
| `chain.ts#framePrompt`, the rule after the other work items | the constant removed | same | red, the frame prompt case |
| `chain.ts#whyTookUnmerged` | its result replaced by `null` | `chain-command.test.ts -t 'scenario 6 of #457'` | red |
| `chain-command.ts#baseHere`, the refusal | the `throw` removed | same | red |
| `chain-command.ts#baseHere`, the work item's own directory | replaced by `null` | same | first SURVIVED, then red once the case committed a commit with the work item's own trailer (`677f2f5c`) |
| `Daemon#whyNoChain`, the refusal | the `return` removed | `chain.test.ts -t '#457'` | red, scenario 6 |
| `Daemon#whyNoChain`, the work item's own directory | replaced by `null` | `chain.test.ts -t 'scenario 6 of #457'` | first SURVIVED, then red once the other work item's commit was dated after the work item's own (`21626caa`) |
| `Daemon#tookOf`, the reading | its result replaced by `null` | `daemon-inbox.test.ts -t '#457'` | red |
| `Daemon#tookOf`, the work item's own directory | replaced by `null` | same | red |
| `Daemon#tookOf`, the base branch in `outside` | the base branch left out | same | first SURVIVED, then red at `:2082` once the case merged a base that moved (`646c9f0d`) |
| `skills/inspection/SKILL.md`, the new paragraph | "`owed` refuses" made "`owed` may refuse" | `role-bundle.test.ts -t 'reads true in both launches'` | red, at `:172` |

**Commits made in the same second have no order git promises.** The own-directory break of `Daemon#whyNoChain` first survived because the work item's own commit and the other work item's commit carried the same committer second, and `--date-order` listed the other one first. The cases of the chains and of the lists now date the other work item's commit a minute later with `GIT_COMMITTER_DATE`. On a real branch the tie decides only which of two commits that each qualify is named first. The work item's own commits never qualify while its directory is found, so a tie never hides the fault.

**What the phase ran beyond its *Verified by* cell, and what it did not run.**

- `daemon-work-items.test.ts` (pty) ran alone, since this phase changed its cases and `daemon-run.ts`. It belongs to the suite the cell's command runs, `node scripts/test-in-electron.mjs`, so no command was missing from the cell.
- The cell's first command names four files, two `process` and two `pty`. Under the machine rule they ran as one command for the two `process` files and one command for each `pty` file, alone.
- `OWLERY_BACKGROUND=1 pnpm run test:app` did not run here: the spawn leaves it to the broad gate. `gaps.md` names it.
- The two searches of `frame/design.md` G20 print nothing at the phase's last commit (executed: each `git grep -n -F` exited 1). Each search was run against a commit known to hold its line: the first found `chain.ts:1300` and the two cases at `6eba1ea2`, and the second found `CLAUDE.md` at `0d55da31`.
- `npx tsc --noEmit -p .` ran once in `apps/desktop` before the first commit, and printed nothing (executed, exit 0). That is the desktop app's whole typecheck, which contract rule 2 leaves to the broad gate, so it did not run again.

**Machine-rule incidents.** Two `pty` runs of this phase overlapped another worktree's run, before the orchestrator's lock existed. The first was `chain.test.ts -t "#457|…"` at 2026-11-29 23:59, while `owlery-wt-460` ran `role-session.test.ts`. The second was the full `daemon-inbox.test.ts` at 2026-11-30 00:04, while `owlery-wt-460` ran `daemon.test.ts`. In each case the `ps` was printed before the run, and the run was not gated on it. Both runs passed. Every later `pty` and built-app run took the lock the orchestrator named.

**The read of the range corrected one comment.** The comment above `Daemon#branches` in `daemon.ts` listed what is read at a head and did not name `took`. It names it now, in a commit after the one that first recorded this phase.

**What stands that the range's read names.** `apps/desktop/role-bundle/agents/framer.md:68` tells the framer to read the other work items "on its branch with `git show <branch>:<path>`". That agrees with `TAKES_NO_UNMERGED_WORK` and stays.

**Q1 and Q2.** Q1 is built on its default (a): the sentence names the other work item by the directory name its trailer carries. Q2 is phase 2's.
