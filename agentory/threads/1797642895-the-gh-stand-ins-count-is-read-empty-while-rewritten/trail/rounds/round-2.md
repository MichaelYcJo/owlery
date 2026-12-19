# Review round 2: 1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten

```aicd
target: 643de669e, fixes 434a18c47..643de669e
```

This is a verifying round. Its target is the diff of the fix pass, the commits `1b056489f`, `334b10ad5`, `6e857cf7b` and `643de669e`. The code it changes is `apps/desktop/test/chain-run.ts` *ghStandInAt* (`heldBy`, `waits` and the docstring of `GhStandIn#heldBy`) and `apps/desktop/test/gh-stand-in.test.ts` (its head comment, the case of row 1 at `:380` and the new case at `:409`). The rest is records.

Carried from round 1, not re-established: where the callers of `heldBy` and `waits` live, which round 1's `grep` listed, and the design of round 1's probe, which this round wrote again from its `## Probes` row and ran again at the target. Each verdict below was reached at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base `ed6fa1044`, so no file is judged for its subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed two lines. Both pair the same two cases as in round 1, at new line numbers: the case at `apps/desktop/test/gh-stand-in.test.ts:424` ("names the call in its count … at its count's rename") and the existing case at `apps/desktop/test/gh-stand-in.test.ts:476` ("… after its count and before its `rmdir` lets the lock go").
- The `paired bodies` line (248 tokens): the case at `:424` stands. It holds a mark in a stand-in for `mv`, so the close's signal reaches the call before its count's rename. The case at `:476` holds a mark in a stand-in for `rmdir`, so the signal reaches the call after the rename. Only the case at `:424` fails where the rename runs before `trap ended=1 TERM`, as the phase record's mutant 6 shows. The two cases hold different steps of the call (read, `apps/desktop/test/gh-stand-in.test.ts:424-443`, `:476-495`).
- The `paired titles` line (15 of 21 words): the case at `:424` stands, on the same grounds. The titles share their words because both cases end with the same three effects, at two different steps.

The fix pass added no other case that the command names. The new case at `:409` was read against its group, the cases of `heldBy` at `:282`, `:333`, `:352` and `:380`. It is the only one that reads `waits` for a number at which `calls` lists no call, and the only one where a read of the draft releases takes the stand-in's first number. So it covers what no other case of its group covers: the `waits` mutant of the fix pass's `agentic mutate` failed only there (read, the close of round-1#1).

The head comment of `apps/desktop/test/gh-stand-in.test.ts` (`:16-21`) names the "Two more" cases of the count's rename and then the "One more" case of `heldBy`. The file puts the case of `heldBy` (`:409`) between the two (`:380` and `:424`). The comment claims no order, so this changes nothing a case reads.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `GhStandIn#heldBy` and `#waits` (`apps/desktop/test/chain-run.ts:368-377`) take the call's number from `asked()` alone. Where the count lists no call at that number, they return null and false. They read no `held-<n>` or `waits-<n>` file until the count names the call. The stand-in writes `held-$n` before `count.new` (`:280-282`) and never removes it after the count's rename (`:269`, `:284`), so a read ordered after the count reads the whole id. Round 1's probe was written again from its `## Probes` row and run at the target. It printed `PROBE runs=60 ahead=0 aheadAfter2ms=0 zero=0`, against `ahead=16 aheadAfter2ms=8 zero=1` at round 1's target (executed, `## Probes`). The close's `answer:` lists what the replaced `?? call` handled, three kinds of input, and keeps the two that were not the defect. The case of row 1 at `apps/desktop/test/gh-stand-in.test.ts:380` opens the window: a stand-in for `mv` holds the call with `held-2` written and the count not renamed, and the case reads `heldBy(2)` there (`:401`). The lines the close names as red, `:401` and `:419`, are the assertions of `heldBy(2)` and of the four reads at `:419` (read). Removing the guard alone, `?? call` put back, makes `heldBy(2)` read `held-2` at `:401`, so the case fails on the guard it names (read). The class was listed by `grep -rnE 'held-|waits-' apps/desktop/test --include='*.ts'` and `grep -rn "heldBy(\|\.waits(" apps/desktop/test --include=*.ts` (executed). One reader of a held id does not go through `heldBy`: `apps/desktop/test/daemon-pull-request-comments.test.ts:295` lists the stand-in's folder for a `held-` file. It does so only after its wait at `:293` for `commentReads()` to list the read, and `commentReads` reads the count first, so that read too comes after the count names the call. Each caller of `heldBy` and `waits` passes a number that `calls()` lists, or polls, or reads after a wait for `calls()`. A null before the count names the call therefore only makes its poll wait for the count. That holds also in the files the fix pass did not run: `daemon-merge-pull-request.test.ts` (`:198`, `:229`, `:319`, `:347`), `chain-pull-request.test.ts` (`:328`, `:875`, `:925`), `daemon-line-comments.test.ts:606` and `hand-push.test.ts:305` (read).

```aicd
confirms: round-1#2
```
What holds: the row of `frame/plan.md` *Judgments of the run* now opens with `Which frame statement this corrects:` and names `frame/design.md` *Scope* item 2, the item opening "Two new cases of the stand-in's own cases". It states the change to the existing last case of `apps/desktop/test/gh-stand-in.test.ts`, and the target holds that change at `:497-509` (read).

What matched: the fix diff does what round-1#1 asked, and through it what the issue's first *Done when* item asks of each reader of the stand-in's notes: no read of a held call's process id finds it empty or names a call that `calls()` does not list (executed, the probe; read, `apps/desktop/test/chain-run.ts:367-377`).

What matched: what worked before still works. The fix narrows `heldBy` and `waits` only for a number past the count, which no caller passes once its wait ends (read, each caller listed above). The changed case of row 1 keeps its assertion that the calls counted before the held call are listed whole (`:399`), and that both calls are listed once the rename ran (`:404`).

What matched: the fix diff touches no seam that the seams row of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names. It splits no module. It narrows a behaviour of `heldBy`, the reading past the count, but no case held that behaviour: a case that held it would read a held id before the count names its call, and the callers listed above read none (read). So the round owes no seam break.

## Nits

| What differs | Location |
|---|---|
| G10 says no reader lists the stand-in's folder. `apps/desktop/test/daemon-pull-request-comments.test.ts:295` lists it, at the framer's commit too, and takes the first file whose name opens with `held-`. That reader never meets `count.new`, so the `left to the build` row that stands on G10 still holds. | `agentory/threads/1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten/frame/design.md` *Grounding* G10 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes. It stays `unverified` until the orchestrator's broad run. This round ran no case of the build's at the target, only its probe. | the work item | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held.test.ts --reporter=default`, from `apps/desktop` of a `git clone --no-local` at `643de669e` under the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in. The probe file was written again from round 1's row. It starts 60 held `gh pr view` calls, each on a new stand-in. For each call it polls `heldBy(1)` with `until`, and reads `calls()` at that poll and again 2 ms later | `PROBE runs=60 ahead=0 aheadAfter2ms=0 zero=0`: no poll found an id while `calls()` listed no call, and none read the id as 0. The run exited 0 and asserted nothing |
