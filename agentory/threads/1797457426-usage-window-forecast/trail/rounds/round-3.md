# Review round 3: 1797457426-usage-window-forecast

```iadd
target: 6200f953b against origin/release/v0.10.0
```

This is a verifying round over two merges of the base and the orchestrator's records. Round 2 closed no finding that stays open, and the record of round 2 holds no finding, so no close is answered here. Carried from round 2 as coordinates, with no verdict: the target `90bcbea94` and the `## Not judged` row on whether Claude Code keeps one window's reset time the same within a period, which the run on the real path has since answered (below). Every verdict below was reached at `6200f953b`. The round judged only what the prompt named: the two merges, the `to` and `check:` of `## Rule changes`, and the three records the orchestrator wrote.

## Findings

None.

## Confirmations

What holds: the merge `8faee6561` keeps both sides. Its parents are `90bcbea94` and `e8252a35b`. `git merge-tree --write-tree` of the two parents prints a tree that differs from the merge's tree in `docs/architecture.md` and `docs/architecture.ko.md` only, eight deleted lines in all, which are the conflict markers of the automatic result; `git diff-tree --cc` of the merge lists only the same two files as differing from both parents. In both editions the forecast paragraph and its `check:` line at HEAD are byte for byte the lines of the first parent, and the refresh paragraph and its `check:` line are byte for byte the lines of the second parent (`cmp` of the lines from `git show <parent>:<file>`, executed), the release side's rewritten refresh paragraph among them. The order is the forecast paragraph, then the refresh paragraph, as the first parent stood. No conflict marker stands in either file at HEAD, and nothing neither side wrote stands in the resolution. The other files of the merge are the automatic result.

What holds: the merge `6200f953b` is clean. Its parents are `9d4138cf1` and `7daedd48e`; the tree `git merge-tree --write-tree` prints for them is the merge's tree, so the merge holds both sides and nothing of its own (executed).

What holds: each `to` and each `check:` of `## Rule changes` in `frame/design.md` stands once in its file at HEAD (executed: a script read each operation's `to`, `from` and `check:` and counted it with `str.count` over the file). The two `add` operations' `to` and `check:` line stand once each in `docs/architecture.md` *Reading usage limits* and `docs/architecture.ko.md` *사용량 읽기*. The six `change` operations' `to` stand once each in `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md` and `docs/design.ko.md`, among them the two on the usage panel's row, which carry the clause that the name stays whole, and no `from` of them stands any longer. The sections the operations name are the headings the files hold.

What holds: the closed `gaps.md` row states what the run gives and what the code does with it, read as a claim from its quoted output. The code reads two values 0.62 and 0.63 arrived sixteen minutes apart as the rate `0.01` over `16/60` hours, which is `0.0375` per hour, the row's `perHour`, and the time it reaches the limit as the newest arrival plus `(1 - 0.63) / 0.0375` hours, about 9.9 hours (`apps/desktop/src/daemon/usage-forecast.ts:27-31`). The code takes the two values for one period where their `resetsAt` is one, as the row says, and keeps both in `systemHistory`. The row's statement that the run gave `seven_day` alone and no `five_hour` is a fact of the run, and no sentence of the frame or the documents depends on it. The code the run ran at is the code at HEAD: `git diff 8faee6561 HEAD` over `apps/desktop/src/daemon`, `apps/desktop/src/shared` and `apps/desktop/src/renderer/view` prints nothing. The run itself, its values and its two costs are read from the row and not re-run (contract rule 4): `unverified` by this round, with the orchestrator as the one who ran it.

What holds: Q1's answer in `frame/questions.md` and the judgment row of `frame/plan.md` *Judgments of the run* state that Claude Code hands the share in steps of 0.01, that the two values joined one period, and that the default of no shortest span stands. The code is that default: `usage-forecast.ts:25` skips a window only where the newest value did not arrive after the first, with no span between them, and the row's words name the time the rate was read from (`apps/desktop/src/renderer/view/usage.ts:168`, "by the rate since the value ..."), which is what the answer relies on. The row opens with the correction row's words ("Which gap this answers") and names `frame/plan.md` *Alternatives considered* row 8, which chooses the default.

What matched: the frame's coordinates the merges moved. `docs/design.md` and `docs/design.ko.md` differ between `8faee6561` and HEAD in six lines each, which are #1377's, and the two operations on them still stand once (above).

What matched: the diff the merges bring in is the release's, and no unit of this work item moved in it beyond the two documents' paragraphs. Where the subject stands is unchanged: the forecast's logic stays in `usage-history.ts` and `usage-forecast.ts`, as round 1 read it.

One subject: no file. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, run at the worktree's top, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.0." Executed.

Case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line. Executed.

## Nits

| What differs | Location |
|---|---|
| The judgment row says a forecast read from two values minutes apart "can fall early by as much as one step makes of the rate". A share that comes in steps of 0.01 errs in both directions: two shown values one step apart can hide a true rise of anything between none and two steps, so the forecast can fall late as well, and the panel then says the window is safe for longer than it is. The conclusion, that the row names the span and the error falls as the span grows, holds in both directions; only the stated direction is one-sided. | `agentory/threads/1797457426-usage-window-forecast/frame/plan.md` *Judgments of the run*, the last row |
| The closed row of `## Not verified` holds the closure in its `Item` cell, opening with a lowercase "closed by", and the item it closed is no longer written there. Its reader finds what was run and what it answered, and no row of the list is left open. | `agentory/threads/1797457426-usage-window-forecast/gaps.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole is `unverified` at the target, and this round ran none of the work item's cases. | the work item's broad run | the orchestrator, by its broad run |
| The run on the real path itself: its values (0.62, 0.63, sixteen minutes apart, `seven_day` only) and its costs are read from the closed row, which the round did not repeat, since a repeat starts a Claude Code session on the person's login. | `agentory/threads/1797457426-usage-window-forecast/gaps.md:7` | the orchestrator, which ran it |
| Whether Claude Code's `five_hour` window keeps one reset time within a period on a login that hands that window over: the run read `seven_day` alone. | `apps/desktop/src/daemon/usage-history.ts:37` | the orchestrator, by a later run where a login hands `five_hour` over |

## Probes

| Command | Result |
|---|---|
| `git merge-tree --write-tree <parent 1> <parent 2>` against `git diff --stat <that tree> <merge>^{tree}`, for each merge | `8faee6561`: the two architecture files differ by four deleted lines each (the conflict markers); `6200f953b`: no difference. Executed. |
| a script that read each operation of `## Rule changes` in `frame/design.md` and counted its `to`, `from` and `check:` line in its file at HEAD | 8 operations; each `to` counted 1, each `from` counted 0, each `check:` counted 1. Executed. |
| `cmp` of the forecast paragraph's two lines and the refresh paragraph's two lines at HEAD against the same lines of the first and the second parent, in both editions of `docs/architecture` | All four identical. Executed. |
