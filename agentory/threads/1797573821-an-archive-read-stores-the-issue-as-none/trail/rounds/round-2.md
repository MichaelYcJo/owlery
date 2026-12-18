# Review round 2: 1797573821-an-archive-read-stores-the-issue-as-none

```iadd
target: ad9d43ffb, fixes 207e9b2c1..ad9d43ffb
```

This is a verifying round. Its range holds a merge of the release branch, `f9732927a`, so the round reviewed the branch's own commits of the range (`git log --ignore-submodules=none --no-merges -p 207e9b2c1..ad9d43ffb ^origin/release/v0.10.3`) and the merge's resolution (`git show --ignore-submodules=none f9732927a`). The resolution changed nothing: the merge took the release branch clean. What it brought in is #1518's change to the stand-in for `gh` in `apps/desktop/test/chain-run.ts`, the version move in `apps/desktop/package.json`, and another work item's records. The round did not review that text. The branch's own code change is test-only: `efb5f355a` adds one case to `apps/desktop/test/daemon-archive.test.ts`, removes one case from `apps/desktop/test/daemon-prerequisites.test.ts` and retitles another there. The other commits of the range change this work item's records.

Facts carried from round 1 and not re-established: the list of callers of `RecordSubject.readRecord` (round 1's `grep -rn "readRecord(" apps/desktop/src`), the fallback to the record last read at `apps/desktop/src/daemon/daemon-prerequisites.ts:309`, and the four mutants of `apps/desktop/src/daemon/daemon-wiring-word.ts:20` that the phase record names. Every verdict below was reached at this target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged for one subject. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case is judged as a candidate (both executed, exit 0).

## Findings

### 1. The row that gives the phase's run to the broad gate is no correction row, so phase 1's *Verified by* cell still owes the phase runs the build did not take

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md:52`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md:32`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/design.md:13`
evidence: read `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md:32`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md:52`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/design.md:13`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/trail/phases/phase-1.md:44`, `docs/testing.md` *The runs of a work item*; executed `git grep -n -e "test:app" -e "tests-reading" -- agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/gaps.md`, which printed `frame/design.md:13`, `frame/plan.md:25`, `frame/plan.md:32`, `frame/plan.md:52` and `gaps.md:7`
```

Why it matters: commit `01be98f9e` adds the third row of *Judgments of the run* (`frame/plan.md:52`). The row says the phase's run of the files `tests-reading.mjs` lists, and of `test:app`, "is taken by the broad gate's first run". So it says that phase 1's *Verified by* cell (`frame/plan.md:32`) no longer holds where it gives those runs to the phase. The *Grounding* row of `docs/testing.md` *The runs of a work item* (`frame/design.md:13`) gives them to the phase in the same words.

The row does not open with `Which frame statement this corrects:`. By the paragraph of `skills/implement/SKILL.md` *Document layout* that opens **A correction row is what the frame states.**, such a row corrects nothing, and each reader holds the frame's sentence. The inspector then reads a cell that owes the phase the listed test files and `OWLERY_BACKGROUND=1 pnpm run test:app`. The phase record (`trail/phases/phase-1.md:44`) says the build ran two of the 184 files and no `test:app`. The inspector would hold the build to a run the orchestrator has decided not to take, and could withhold on it. The release's brief names this pattern: release 0.10.1's inspector withheld where a decision stood without the frame's script-read parts, *Phases* cells among them, rewritten to match. The row's decision itself is the orchestrator's, and this finding does not weigh it. The defect is that the decision does not reach the frame.

The search printed five lines. `frame/plan.md:52` is the row. `frame/plan.md:32` and `frame/design.md:13` are the two statements the correction must rewrite in place. `frame/plan.md:25` says that `tests-reading.mjs` lists the case's file "for the phase's run", which stays true, since the phase still runs that file. `gaps.md:7` already gives the files to the orchestrator at the broad gate, and it stays. The search is a sample: it finds only the statements that name the command or the script, and the fix pass reads the frame's other sentences on the phase's runs for the same fact.

The fix replaces the third row of `frame/plan.md` *Judgments of the run* with a correction row, and rewrites the two sentences in place in the same commit:

```markdown
<!-- frame/plan.md, Judgments of the run: this row replaces the row that opens "The phase's run of the files `tests-reading.mjs` lists" -->
| 2026-12-18 | Which frame statement this corrects: `frame/plan.md` *Phases*, phase 1's *Verified by* cell, and the `docs/testing.md` *The runs of a work item* row of `frame/design.md` *Grounding*, rewritten in place. The phase runs `test/daemon-prerequisites.test.ts` and `test/daemon-archive.test.ts`, the same two files under `OWLERY_TEST_SLOW=1`, and `pnpm run typecheck`. The work item's first broad gate runs the other test files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, the built-app files among them, at a commit that holds the phase. A separate phase run would run the same files twice on one tree. The gaps row stays open until that run closes it. | `trail/rounds/round-1.md` *Not judged*; `trail/rounds/round-2.md` finding 1 | `CLAUDE.md` *Work items across sessions and machines*, the bullet that opens **A heavy check runs where its input changed**; `docs/testing.md` *The runs of a work item* |

<!-- frame/plan.md, Phases, phase 1's Verified by cell: replace its opening up to "`pnpm run typecheck`." with -->
In `apps/desktop`, `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/daemon-archive.test.ts` under the launcher's slots; each file of the layers `process`, `daemon`, `pty` and `app` the phase adds or changes once more under `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`. The other test files `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, run from the repository's top, and the built-app files, which `OWLERY_BACKGROUND=1 pnpm run test:app` runs, are run by the work item's first broad gate, which runs every test file.

<!-- frame/design.md, Grounding, the second cell of the `docs/testing.md` *The runs of a work item* row -->
The phase runs the two test files it changes, each once more slowed, and the typecheck. The work item's first broad gate runs the other files `node apps/desktop/scripts/tests-reading.mjs` lists for the phase's paths, the built-app files among them (`frame/plan.md` *Phases*).
```

```iadd
verdict: fixed 81388c6a7950197ae421477af75e9a617ac119df
answer: The orchestrator replaced the third row of `frame/plan.md` *Judgments of the run* with a correction row opening `Which frame statement this corrects:`, and rewrote in place phase 1's *Verified by* cell and the `docs/testing.md` *The runs of a work item* row of `frame/design.md` *Grounding*, each as the finding gives it: the phase runs its two changed test files, each once more slowed, and the typecheck, and the first broad gate runs the other files `tests-reading.mjs` lists and the built-app files. A record-only change of the frame.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the case that `efb5f355a` adds at `apps/desktop/test/daemon-archive.test.ts:98` holds where the span opens. The round put round 1's mutant in place through the Edit tool, so that `removingFolder` at `apps/desktop/src/daemon/daemon-wiring-word.ts:20` read `root.archiving.has(workItemId)` alone and the span opened at the archive's request. Both test files then ran. The new case alone failed, timing out on its first `decisions(1)` read while the archive was held, with the lists carrying no decision. The other 25 cases passed (executed, `## Probes` row 1; the line was restored and `git status --porcelain` printed nothing). In round 1 the same mutant passed all 26 cases. The case holds the archive in `worktree-archive.ts#keepInStore` at its `rev-list --count` with `--not` (`apps/desktop/src/daemon/worktree-archive.ts:309`). That is after the request and before `keepInStore` returns its manifest, which the archive sets in its `stores` at `apps/desktop/src/daemon/daemon-archive.ts:282` and which `folderRemovedOf` reads (`daemon-archive.ts:123-124`). A search for `--not` under `apps/desktop/src` printed one other `rev-list`, `worktrees.ts:409`, which passes `-1` and not `--count`, so the hold's test of the arguments matches no other git call of the daemon (executed). The fix is a case, not a replaced mechanism and not a race's fix in the code, and the finding carries no `recurs:` line. So the close owes no list beyond the case shown red, and its `answer:` names that red run. The close's claim that the changelog now names the span's two ends holds (`changelog.md:6`).

```iadd
confirms: round-1#2
```
What holds: the case whose title ended "by the issue the first's record last read (H1, P4)" is gone from `apps/desktop/test/daemon-prerequisites.test.ts`. The case of *Scope* item 2 at line 475 now carries the tags "(H1, P4, S1, S2, S5)" and is otherwise unchanged. The round re-ran round 1's searches. `git grep -n -F "by the issue the first's record last read"` printed, outside the records, only that retitled case at line 475. `git grep -n -F "(H1, P4)" -- apps docs` printed nothing, so no `check:` line or comment cites the old title. `git grep -n "holds the fallback"` in the work item's directory printed `trail/phases/phase-1.md:9` alone, a record no later step acts on (executed). The orchestrator's correction row (`frame/plan.md:51`) opens with the correction row's words and names *Scope* out item 4 and the `## Removes` entry. `723e16555` rewrote both in place (`frame/design.md:52`, `frame/design.md:88-89`). The `## Removes` entry names the case by a title ending that the retitled case does not share, so it names the removed case alone. In the mutant run above, the 13 cases of `daemon-prerequisites.test.ts` all passed, the retitled case among them.

What matched: whether the fix diff does what round 1's findings ask, and the issue with it. The span's opening end now has a case that fails when the span opens early, and the duplicate case is gone. The issue's second *Done when* item, a case that holds the window open, is still the case of *Scope* item 2, which passed in the run above (executed, `## Probes` row 1).

What matched: whether what worked before still works. The fix diff changes no code under `apps/desktop/src`. The removed case's steps are all run by the retitled case, as round 1 read and the correction row records. The merge's resolution is empty. The text it brought in changes the stand-in for `gh` in `apps/desktop/test/chain-run.ts`, which `daemon-prerequisites.test.ts` imports. All 13 cases of that file passed at the merged tree under the mutant, which touches only the record's read (executed, `## Probes` row 1). Nothing the merge brought in contradicts this work item's diff or a sentence of its records, apart from the *Overlap* nit below.

What matched: the seams the fix diff touches. The fix diff adds no unit and changes no wiring of `apps/desktop/src`. Its one new import is of test helpers that already exist (`heldGit` of `apps/desktop/test/daemon-run.ts:177` and `until` of `apps/desktop/test/waits.ts`). So no break is owed (read).

What matched: the policy documents and the release's brief. No other product is named. No line the range adds names a machine path, a user name or a host (read, the fix diff and the merge's resolution).

The new case's comment says the archive is held "after its request and before its store". The hold falls after `keepInStore` has made the store's folder and before the archive holds the store's manifest, so the store's folder already exists while the case writes its block. The case pins the span's condition, the manifest the archive holds, so this is a gap of a comment only and opens no finding (`apps/desktop/test/daemon-archive.test.ts:103`).

## Nits

| What differs | Location |
|---|---|
| The chosen row still says "S3 and S4 hold its two ends". The case of S3 and S4 holds where the span closes. The span's opening end is held by the case of `apps/desktop/test/daemon-archive.test.ts` tagged "(Scope item 1)", which no S row names. The `left to the build` row on how the record subject learns of the archive says "S1 to S5 hold the span's ends", which misses the same case. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md` *Alternatives considered* |
| G11 says the title of the H1 and P4 case states what the work makes true "and none changes". The work removed that case and moved its tags onto the case of *Scope* item 2, whose title now ends on the same words. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/design.md:35` |
| The *Overlap with the release* row says this work's build takes #1493 by merging the release branch "and runs the test files that read that file". `git grep -l -F './chain-run' -- apps/desktop/test` lists 64 test files. The fix pass after the merge ran two of them, so the work item's first broad gate is where the rest run. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the decision of finding 1 holds against `docs/testing.md` *The runs of a work item*, which says a phase that changed what the built app is built from runs `test:app` at its end. The round reads the decision's form and not its merit. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md` *Judgments of the run* | The orchestrator |
| The suite, the repository-wide lint and the typecheck at the target are unverified by the build and by this round. Once finding 1 is closed, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/gaps.md` *Not verified* | The orchestrator, through its broad gate |
| Whether the window draws the archived work item's issue during and after the archive. No run of the build or of a round started the app's window. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/gaps.md` *Not verified* | The orchestrator |

## Probes

| Command | Result |
|---|---|
| `removingFolder: (workItemId) => root.archiving.has(workItemId),` put in place of `apps/desktop/src/daemon/daemon-wiring-word.ts:20` through the Edit tool, then `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/daemon-archive.test.ts` in `apps/desktop`, the line restored after the run | exit 1, `Tests  1 failed \| 25 passed (26)`. The case "reads a work item's record while an archive that removes its folder has not yet kept its store" failed: it timed out after 30000 ms waiting for an `inbox` with one decision, and the last lists carried `"decisions":[]`. `git status --porcelain` printed nothing after the restore. |
| `git grep -n -F "by the issue the first's record last read"`, `git grep -n -F "(H1, P4)" -- apps docs`, and `git grep -n "holds the fallback"` in the work item's directory | Outside the records, the first printed `apps/desktop/test/daemon-prerequisites.test.ts:475` alone. The second printed nothing. The third printed `trail/phases/phase-1.md:9` alone. |
| `grep -rn '"--not"\|--not' src` in `apps/desktop`, read for `rev-list` | Two `rev-list` calls: `worktree-archive.ts:309` with `--count`, and `worktrees.ts:409` with `-1`. |
| `git show --ignore-submodules=none f9732927a` | The merge commit's resolution shows no change of its own. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0. It said no file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0, no line printed. |
