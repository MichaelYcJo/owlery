# Review round 2: 1797542324-a-check-failed-again-keeps-the-earlier-run

```iadd
target: 010bcf0b2, fixes 0ca42dd30..010bcf0b2
```

This is a verifying round. It read round 1's record first, then issue #1441 through `gh issue view 1441` and `routing.md`. It then read the fix range in two parts, as `skills/code-review/merge-round.md` asks of a range that holds a merge of the base. The first part is the branch's own commits, `git log --no-merges -p 0ca42dd30..010bcf0b2 ^origin/release/v0.10.2`: 090b20b18, f3109a26a, c84a200da, 81848da77 and 010bcf0b2. The second is the merge afd0d3db2, whose own resolution is empty, since `git show afd0d3db2` prints no diff. What the merge brought from the base touches `daemon-pull-request.ts#followHead` and `pull-request-watch.ts#rewriteOf` (#1492), and neither of them reads or writes a failed-check event. The round read the code the fix calls: `pull-request-checks.ts#newestRuns`, `#checksOf` and `#readCheckEvents`, which make the read's list. It also read the readers of a stored event that might pair it with a position in that list: `renderer/view/facts.ts#checkRowOutput`, `renderer/view/notifications.ts#newFailures`, `check-failures.ts#failuresKept` and `#withOutput`, and a search of `src` for `list.find`, `list.filter` and `list.some`. None of them pairs an event with the first listing of its name, so an event kept at a later listing reads the same as one kept at the first. The round reached these answers before it opened the frame, `gaps.md`, `changelog.md` and the phase record, and after them it read the correction row of `frame/plan.md` *Judgments of the run* first. It worked in the work item's worktree, which the spawn prompt named. It wrote one probe file there, ran it once and deleted it, and `git status --porcelain` then printed nothing. The round carried two facts and did not establish them again. The first is `frame/design.md` G1, the framer's read of `gh`: the rollup lists only the newest attempt of a job that is run again. The second is round 1's read of pull request #1459, which listed two runs of one workflow for one event at one head.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a stored event of a check now stands while any of the read's failed listings of its name is at its address. Where none is, the first failed listing becomes the new event. Read at `apps/desktop/src/daemon/check-failures.ts:64-72`. The probe of round 1 was written again from its row of `## Probes` and run at the target. It judged three reads at one head where `build` failed in two runs of one workflow: the events were read, then not read, then read again. The stored event at the later run kept `since` 1, its output `kept` and `taken: 3` at each of the three reads. A second case of the probe began with the stored event at the earlier run. A read without the events kept that event. The next read with the events made the later run a new event with that read's time, and later reads with and without the events kept it. So the change no longer makes a new event at each flip, and a later run still becomes a new event at the first read that has the events. The close's account of what the replaced comparison decided holds. The round matched each kept item to its case: P4 at `check-failures.test.ts:34`, S2 at `:44`, S1 at `:51`, S8 at `:58`, P5 at `:65`, #72 H1 at `:71`, one event of a name with nothing stored at `:77`, and S7 at `:81`. The dropped item, a stored event at the second failed listing turning into a new event, is the defect. The close names `agentic mutate` lines rather than the commands it typed. The round read them as claims against the case. `listed` as `[check]` and `some` as `every` both make the first assertion at `:83` give a new event in place of `stored`. Dropping the `failed` condition keeps the stored event at the fourth assertion, `:87`, where the stored address is listed as `passed`. The finding names no `recurs:` line, and the fix is no fix of a race. The docs sentences the close names stand at `docs/architecture.md:444` and `docs/architecture.ko.md:444`. Each `to:` of `frame/design.md` `## Rule changes` stands verbatim in its file, by a `grep -F` of each `to:` text. The changelog fragment's sentence stands at `changelog.md:5`, and it says what the code does.

What matched: the change does what the issue asks. A check run again and failed again at one head is a new event at the first read whose list holds the later run alone. Read at `check-failures.ts:64-72`, and executed by the probe's second case.

What matched: what worked before still works. `failuresAfter` takes the same arguments from the same callers, and the stored shape is unchanged. The merge's change to `followHead` returns the read as it was, or with `pushed` set, and leaves the failed-check events in it as they were. Read at `daemon-pull-request.ts:494-504` and in the diff `git diff 0ca42dd30 afd0d3db2 -- apps/desktop/src`.

What matched: the fix diff touches no seam. It changes the body of the loop of `failuresAfter` and one case of `check-failures.test.ts`, and no wiring between two modules. The build's mutation claims for the changed lines stand in the close of round 1's finding, and this round read them as claims.

What matched: the correction row of 010bcf0b2 says what the code does. It opens with `Which frame statement this corrects:`. Its statement, that a read ends a stored event only where it lists the check failed at another address and not at its own, is the loop at `check-failures.ts:68-71`. *Scope* item 1, the row of S7 and the two `to:` lines it rewrote in place say the same. H1 in *Data & interfaces*, `frame/design.md:80`, still says that a read listing the check at another `link` ends the stored event. The row's statement disagrees with that sentence, so the row is the frame's statement there and the sentence gives no finding and no nit. *Phases* and `## Removes` state nothing the fix changed.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the file is the watch of a followed pull request, with its reads, its store and the reads of its outputs. It holds 835 lines against 833 at the merge base, and both added lines belong to that store's handling of failed-check events. The fix range does not change it.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` the file holds the cases of that same watch, with 817 lines against 738 at the merge base. The added lines are three cases of its store of failed-check events. The fix range does not change it.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`:

- `paired titles 22/22`, `check-failures.test.ts:157` against `comment-events.test.ts:103`: the case stands. The titles are the same words, but one case holds `checksHandedIn` over failed-check events and the other holds `handedIn` over comment events. Those are two functions over two kinds of event, so the cases do not hold one fact.
- `unasserted`, `daemon-pull-request.test.ts:540`: the case stands. Its last `until` is its assertion. The case's daemon has a rest wait of 60 s (`prRestPollMs: 60_000` at `daemon-pull-request.test.ts:66`), and `until` gives up after `STATE_MS`, 30 s (`test/waits.ts:76`, `scripts/state-bound.mjs:17` in `apps/desktop`). So a try that was not forgotten holds the new event's read past the bound, and the case fails.

## Nits

| What differs | Location |
|---|---|

Round 1's nit is still uncorrected at the target. The *Verified by* cell of phase 1 and the row of S6 name `test/view-notifications.test.ts`, and the case stands in `test/view-line-state.test.ts`. The orchestrator corrects that nit before the broad run, and this round does not list it again.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path of the issue's second *Done when* item: a job run again with `gh run rerun --job <id>` at one head, failing inside one wait of the watch, with one notification and the second attempt's text under "Show output". | `gaps.md` `## Not verified`, `frame/plan.md` *Phases* row 1 | the orchestrator |
| The suite, the lint and the typecheck over the whole tree. No round runs the broad gate, so the suite stays `unverified`. | the broad gate of `agentory/config.json` | the orchestrator |
| How often the watch's `gh api graphql` read of a head's check suites fails. Where it fails, the fix keeps the earlier run's event and text at a head where both runs failed, until a read has the events. The round did not measure how often either happens. | `apps/desktop/src/daemon/pull-request-checks.ts#readCheckEvents` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1441_r2_flip.test.ts` in `apps/desktop`, at 010bcf0b2. The probe ran `checksOf` and `failuresAfter` over a rollup of two failed runs of `build` in the workflow `check` at one head. The first case is round 1's probe written again: the stored event at the later run, `taken: 3`, output `kept`, and the events read, not read and read. The second case starts from the stored event at the earlier run, with the events not read, read, not read and read. | Passed, 2 cases. The first case kept one event at the later run's address with `since` 1 and `taken: 3` at each read. The second kept the earlier event at the read without the events. The next read made the later run a new event with `since` 3 and output `unread`, and the last two reads kept it. |
