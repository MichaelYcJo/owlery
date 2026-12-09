# Review round 1: 1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon

```iadd
target: 619e9809 against release/v0.6.0
```

The round reviewed the branch's diff from `14d85305` to `619e9809`. `619e9809` merges the release branch at `b458d483` cleanly, and the merge brought #1072's records and one paragraph of `CLAUDE.md` alone (`git log` and `git show --stat 619e9809`, executed), so the round reviewed none of that text. No earlier round exists. The round carried these facts without deriving them again: #1020's H3 rows as G1 reads them, the cases G4 names for `pullRequestOffer`, `mergeOwed`, `prefixOf`, `owedWords` and the body's sections, and the times G7 quotes. `agentory/parity.json` is not declared, and `agentory/config.json` holds no `File length` key.

## Findings

### 1. G9 names "merges nothing from the person's change" as the end-to-end hold of a merge the person did not choose, and that case passes with the person's choice taken out

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/frame/design.md:99`, `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/frame/design.md:100`, `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/trail/phases/phase-2.md:51`, `apps/desktop/test/chain-pull-request.test.ts:566`
evidence: executed `agentic mutate src/daemon/daemon-pull-request.ts --cwd apps/desktop --replace "const chosen = mergeChosen(item);" "const chosen = true;" --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=the.person.s.change"` in `apps/desktop`; executed `git grep -n -F "merges nothing from the person" -- agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon apps/desktop/test`; read `apps/desktop/src/daemon/daemon-pull-request.ts:461`, `apps/desktop/src/daemon/daemon-pull-request.ts:474`, `apps/desktop/src/daemon/daemon-pull-request.ts:504-506`, `apps/desktop/test/chain-pull-request.test.ts:479-511`, `apps/desktop/test/chain-pull-request.test.ts:601-628`
```

Why it matters: G9 decides that the rules of a work item's route and rule 7 of `docs/iadd.md` take no operation of `## Rule changes`. It grounds that on one claim. The claim is that a routing at the head that answers `Merge | Owlery` grants no merge the person did not choose, and that "merges nothing from the person's change" holds this end to end. The inspector reads that sentence as what the work concludes. The target contradicts it.

The case's merge is held while the commit of the person's change is held. In that window `routeChange` stays stored, so `PullRequestSubject.mergeWaits` (`daemon-pull-request.ts:504-506`) holds the merge at `:474`, whatever `mergeOwed` answers. After the commit lands, the routing at the head holds no `Merge` row, so `mergeRead` returns before `mergeOwed`. The probe makes the subject hand `chosen = true` to `mergeOwed` at `:461`. Under that mutant, "merges nothing from the person's change" passes, and so does "commits at once the person's change". The case that failed is "sends no merge while the person's change of the route to the merge is stored" (`chain-pull-request.test.ts:628`, `expected [ [ 'pr', 'merge', … ] ] to deeply equal []`). That case is outside the class and was not changed, and its first three reads hold the not-chosen merge end to end. So the fact still has an end-to-end case in a file the `check:` lines name, and G9's `none` stands. The case G9 names for it is the wrong one. Before the cut, both cut cases asserted the hold's sentence, which held the person's choice; the cut took that sentence out.

The command printed G6's row at `design.md:81`, which states only what stays and is true. It also printed `design.md:99` and `:100`, `phase-2.md:50` and `:51`, and the case's title at `chain-pull-request.test.ts:479`. Of these, `design.md:99`, `design.md:100` and `phase-2.md:51` name the case as the hold, and so does the comment at `chain-pull-request.test.ts:566`, which the second search printed. The search is a sample under contract rules 12 and 19: a statement of the same claim in other words escapes it.

```markdown
frame/design.md line 99, the Why cell, its second sentence, becomes:
A merge the person did not choose stays held end to end in "sends no merge while the person's change of the route to the merge is stored" of `chain-pull-request.test.ts`, whose first reads hold it while the routing at the head answers `Merge | Owlery` and the stored route is not the merge, and the other holds of the merge are `mergeOwed`'s, in `pull-request.test.ts`.

frame/design.md line 100, the Why cell, becomes:
A routing at the head that answers `Merge | Owlery` grants no merge the person did not choose. That stays end to end in "sends no merge while the person's change of the route to the merge is stored" of `chain-pull-request.test.ts`, which reads the watch three times with no merge before the person's change, while nothing else holds the merge. "merges nothing from the person's change" holds no merge while the change's commit is held, where `mergeWaits` holds it whatever the person chose.

trail/phases/phase-2.md line 51, the Grounds cell, the sentence on where the hold stays, becomes:
The hold where the routing at the head answers `Owlery` and the stored route is not the merge is `mergeChosen`'s with `mergeOwed`'s, and it stays end to end in "sends no merge while the person's change of the route to the merge is stored", which this phase did not change.

apps/desktop/test/chain-pull-request.test.ts line 566, the comment's last clause, becomes:
..., and the merge it holds across the watch's reads stands end to end in the first reads of the case that sends no merge while the person's change of the route to the merge is stored.
```

```iadd
verdict: fixed 662f212f
answer: The comment of "commits at once the person's change" (now `apps/desktop/test/chain-pull-request.test.ts:570`) and the Grounds cell of the H1 row "makes no merge where a commit" at `trail/phases/phase-2.md:51` take the round's paste-ready text, read first against the case it names: "sends no merge while the person's change of the route to the merge is stored" reads the watch three times at a cleared head into release/x with every check passed, the routing at the head answering `Merge | Owlery`, the stored route `pull-request` and no change stored, so only the person's choice holds the merge there, and the round's `const chosen = true;` mutant fails it at `:628` of the round's target. `frame/design.md:99` and `:100` were folded by the framer at `fccc643e`, so this pass wrote neither. The phase record's sentence was false of its own commit, so the pass corrected it. The finding's `git grep -n -F "merges nothing from the person" -- agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon apps/desktop/test`, run again at `662f212f`, prints `frame/design.md:81` (G6's row, which states what stays), `frame/design.md:100` (which now names the case only as holding the merge while the change's commit is held), `trail/phases/phase-2.md:50` (the case's own H1 row), `trail/phases/phase-2.md:90` (its H2 time), `trail/rounds/round-1.md` (this finding) and the case's title at `chain-pull-request.test.ts:483`; none names the case as the hold of a merge the person did not choose, so each stands.
```

### 2. No case holds the watch handing its last read of the record to the count of what the person has still to read

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-pull-request.test.ts:392-395`, `apps/desktop/src/daemon/daemon-pull-request.ts:464`
evidence: executed `agentic mutate src/daemon/daemon-pull-request.ts --cwd apps/desktop --replace "read: this.recordsRead.get(item.id)," "read: undefined," --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=merges.nothing.the.person.delegated"` in `apps/desktop` (the batch also held the text and the look mutants); read `apps/desktop/test/chain-pull-request.test.ts:378-404`, `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/trail/phases/phase-2.md:76`, `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/trail/phases/phase-2.md:78`
```

Why it matters: *Scope* item 2 promises that `PullRequestSubject` calls the watch's decisions where it judged before, with every read at the same point. The count of heavy decisions unread and steps left comes from the daemon's last read of the worktree's record. The subject hands that read to `unreadBeforeMerge` at `daemon-pull-request.ts:464`, a line the diff wrote. Phase 2's record claims at `phase-2.md:76` that the daemon's cases hold this wiring, and it names `recordsRead` among the reads. The code contradicts the claim. With `read: undefined` at `:464`, every case of "merges nothing the person delegated" passes (probe: `3 mutants, 2 red, 1 SURVIVED`). The text and the look mutants went red. Without `read`, the count is 0 before the person marks the step, so a delegated merge goes out over a heavy decision nobody read and over a step left.

The case could not catch it, because the person's look and the mark follow the view at `at` within one turn of the case (`chain-pull-request.test.ts:393-401`), and no read of the watch is waited for between them. Before the cut, the case waited for `heavyUnreadSays` on the pull request before the look. That wait held this wiring, and the cut took it out. `phase-2.md:78` says that no case now holds the merge end to end while a heavy decision stands unread or a step stands left. That sentence is right, and it is the gap. The fix holds the wiring with no sentence of the hold, as G6's sort of the case asks: before the look, the watch reads the open pull request at the cleared head twice and merges nothing.

```ts
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    // Before the look, the heavy decision unread and the step left, which the daemon reads in the worktree's record, hold the merge across the watch's reads of a cleared head with every check passed.
    const unread = views();
    await c.until(() => (views() >= unread + 2 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    // The person reads the decision. ...
    c.send({ type: "looked" });
```

The `views` declaration moves above the look, and its later declaration at `:396` goes. Phase 2's H2 then times the case again only where the fix pass reruns the file, which is the fix pass's call.

```iadd
verdict: fixed 662f212f
answer: "merges nothing the person delegated" now waits for two reads of the watch at the cleared head before the person's look and asserts no merge, with no sentence of the hold, as G6's sort keeps it, and `views` is declared above that wait (`chain-pull-request.test.ts:394-398`). Before the commit the case was shown red on the round's mutant alone: `agentic mutate src/daemon/daemon-pull-request.ts --replace "read: this.recordsRead.get(item.id)," "read: undefined," --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=merges.nothing.the.person.delegated"` in `apps/desktop` printed `red: the cases failed against the mutation (exit 1)`, failing at `chain-pull-request.test.ts:398`, the new assertion, on `expected [ [ 'pr', 'merge', … ] ] to deeply equal []`; no mutant survived the pass. `trail/phases/phase-2.md:76` was false of its own commit and now says the phase ran no mutant of the subject's wiring, that round 1's probes turned each read's mutant red but `recordsRead`'s, and that this pass adds its case; `:78` drops `recordsRead` from the wiring the end-to-end merge holds. Two sentences of the phase record stay as they read at `4b744d88` and HEAD no longer holds them: the H1 row of "holds the merge the person delegated" (`phase-2.md:47`, "drops the two waits for the hold's sentence"), where the case now waits for two reads with no sentence, and `phase-2.md:78`'s "no case … holds a delegated merge end to end while a heavy decision stands unread, or while a step stands left before the person marks it", which the new wait now holds before the look. At `662f212f`: `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/citations.test.ts test/file-sizes.test.ts`, the files `tests-reading.mjs` lists for the pass's paths, exit 0, 3 files and 47 tests (the case 7995 ms, the file 94.8 s under a 1-minute load of 3.10, past the daemon layer's budget of 60 s); `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-pull-request.test.ts` exit 0, 23 tests in 222.0 s; `pnpm run typecheck` exit 0. The read of the range: `agentic range agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon --from 619e9809 --out <scratch>/fix-1/range.txt --fix-pass` at `662f212f`, read to its last line, 389.
location: `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/trail/phases/phase-2.md:76`
```

## Confirmations

What matched: `OpenPullRequestSubject.press` at `14d85305` and at `619e9809` reads, refuses, pushes, calls `gh`, stores and messages at the same point and under the same condition, arm by arm (read: `git diff 14d85305 619e9809 -- apps/desktop/src/daemon/daemon-open-pull-request.ts` against `apps/desktop/src/daemon/pull-request-press.ts:59-122`). The five refusals before git keep their order and their sentences. `branchHead` runs before the inspection and the prefix, which still run together. The daemon's reading and the listed work item are read after those awaits, in the old order. The directory is read for a hotfix offer too, as before, and `commitNamed` runs only where a base branch stands. The body, the store, the watch's wait and the hotfix record are the subject's, in their old order. `under` keeps the values `cleared` and `hotfix`, which the hotfix record reads at `daemon-open-pull-request.ts:184`.

What matched: `PullRequestSubject` keeps every call of git and `gh`, every store and log, in their order (read: the same diff of `apps/desktop/src/daemon/daemon-pull-request.ts`). `readPullRequest` now calls `followHead` at every read, and `rewriteOf` returns null where the old guard at `readPullRequest` skipped the call. `read.state` and `read.head` come from `viewed`, and `read.pushed` from `before`, since `github.ts:382` `Viewed` holds no `pushed`. The extra reads `followHead` now makes of `branches`, `follows` and the clock are synchronous and write nothing. `unreadBeforeMerge` reads `recordsRead` and the look after `recordText`, as `unreadOf` did, and adds the marked steps as the old code did. `mergeTurn` reads `mergeAsks` in the same turn as before. `mergeRefusedSays` gives the old sentence. `watched` and `watchedNow` read the same conditions in the same order, and `this.chains` and `this.branches` are the same maps as `uses.chains` and `uses.branches` (`daemon-pull-request.ts:128-129`, `:142`).

What matched: the mutation counts. Both phases' batches, run again at `619e9809` from the crafter's scripts, printed `40 mutants, 40 red, 0 SURVIVED` and `46 mutants, 46 red, 0 SURVIVED` (executed). This licenses *tested* for the two modules, never *safe*. The subject's wiring into `rewriteOf` (`follows`, the rest wait) and into `mergeTurn` (`mergeAsks`), and the record at the head into `unreadBeforeMerge`, went red under their own mutants (executed, *Probes*). The one wiring that survived is finding 2.

What matched: each case H1 sorts `cut` keeps the part G6 says stays, except where findings 1 and 2 say otherwise (read: the diff of the three daemon test files). In the remaining press cases the sentence went to `toMatchObject({ type: "error" })`, and each still asserts no `gh` and no push. A broken wiring of the chain, the pane's stage or the inspection read at the press would push and fail them. `open-pull-request-view.test.ts:109-111` holds, end to end, the press refused at a head with no inspection with the offer's sentence, as G9 says.

What matched: the H2 tables (read against the crafter's logs under the work item's scratch folder: the reporter's file and case times and the 1-minute loads match the rows). Each phase claims no saving, and the changelog claims none. H2's source rows leave out `pull-request-send.ts` and `pull-request-offer.ts`, whose change is one comment each. No reader of H2 acts on those counts.

What matched: the eight operations of `## Rule changes` apply at `619e9809` after the merged work items' operations, refusing none (executed, `test_tmp_rules.py`, *Probes*). `node apps/desktop/scripts/citations.mjs` from the top exited 0, and `git grep` finds no citation of `unreadOf`, `PullRequestSubject.owesMerge` or the subject's `watched` outside the subject (executed). `gaps.md` is new in the range, so no row left it. Its *Not verified* rows name the parties that the *Verified by* cells name.

What matched: the files of the work's paths that pin the order of effects passed at `619e9809`: `node scripts/test-in-electron.mjs` over the eight files of G3 and the two new files, 8 files and 135 tests (executed). The two new files ran in the project `logic` (A2).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, run from the top, named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0." So no file is judged here for one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 44 built-app files `tests-reading.mjs` lists for the work's paths, and the whole suite, the lint and the typecheck at HEAD; the round ran none of them (contract rule 2), so the suite stands `unverified` | `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/gaps.md` | the orchestrator, at the broad gate |
| Whether the screenshot run is owed: the diff changes a comment in `apps/desktop/src/shared/pull-request-offer.ts`, a path the `screenshots` entry of `Check inputs` selects, and changes nothing the window draws | `apps/desktop/src/shared/pull-request-offer.ts:1-9` | the orchestrator |
| The order of G3 item 7's first part, that the merge asks GitHub nothing where the routing at the head does not delegate it, has no case; `gaps.md` *Not done* names it, and the round opens no finding on a gate the diff did not change | `apps/desktop/src/daemon/daemon-pull-request.ts:458-460` | the orchestrator, by the frame's *Not done* row |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/phase-1/mutants.py` in `apps/desktop`, at `619e9809` | `agentic mutate: 40 mutants, 40 red, 0 SURVIVED, 0 with no verdict (63.7s)` |
| `python3 <scratch>/phase-2/mutants.py` in `apps/desktop`, at `619e9809` | `agentic mutate: 46 mutants, 46 red, 0 SURVIVED, 0 with no verdict (61.4s)` |
| `agentic mutate src/daemon/daemon-pull-request.ts --replace "const chosen = mergeChosen(item);" "const chosen = true;" --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=the.person.s.change"` | red, but only on "sends no merge while the person's change of the route to the merge is stored" (`:628`); "merges nothing from the person's change" and "commits at once the person's change" passed (finding 1) |
| `agentic mutate src/daemon/daemon-pull-request.ts` with `text: null`, `look: null` and `read: undefined` at `:464`, `--tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=merges.nothing.the.person.delegated"` | `3 mutants, 2 red, 1 SURVIVED`: the `read: undefined` mutant survived (finding 2) |
| `agentic mutate src/daemon/daemon-pull-request.ts` with `failed: undefined` and `restMs: 0` in `followHead`, `--tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts --bail=1"` | `2 mutants, 2 red, 0 SURVIVED` |
| `agentic mutate src/daemon/daemon-pull-request.ts` with `undefined` for `this.mergeAsks.get(item.id)` and `committed: null` at `:464`, `--tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --bail=1"` | `2 mutants, 2 red, 0 SURVIVED` |
| `python3 -I <scratch>/round-1/test_tmp_rules.py` with the merged work items in the order their routing landed on the release branch | the work item's 8 operations parsed and applied after #1029's, #1020's and #1044's, `refused 0` |
| `node scripts/test-in-electron.mjs` over `chain-pull-request`, `daemon-open-pull-request`, `daemon-open-pull-request-pane`, `pull-request-press`, `pull-request-watch`, `daemon-pull-request`, `pull-request` and `pull-request-send-head` test files | exit 0, 8 files and 135 tests passed |

`<scratch>` is the work item's folder under the session's scratchpad. Each mutant run restored `daemon-pull-request.ts`, and `git status --porcelain` printed nothing after each.
