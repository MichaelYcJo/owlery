# Review round 2: 1797602924-built-app-cases-fail-where-the-page-loads-anew

```aicd
target: d8ac6be62, fixes 3f9e10f34..d8ac6be62
```

This round follows the merge `d8ac6be62` of the base `origin/release/v0.10.4`, which brought #1517's squash `02071c567` (PR #1572). Its scope is the plugin's `skills/code-review/merge-round.md`. The round reviews two kinds of code. The first is the branch's own commits since round 1's target, which `git log --ignore-submodules=none --no-merges -p 3f9e10f34..d8ac6be62 ^origin/release/v0.10.4` prints: `faa36370b` and `664234b40` touch code, and the rest touch the work item's records. The second is the merge's resolution. `git show --remerge-diff --format= --name-only d8ac6be62` names `apps/desktop/test/built-app.ts`, `apps/desktop/test/page-documents.ts` and `apps/desktop/test/page-documents.test.ts`. What the merge brought from #1517 was read as the tree this work item is held against, and was not reviewed itself.

The issue was read with `gh issue view 1315`. `agentory/parity.json` is not declared. In this record `<round-scratch>` is the round's scratch directory, and `<clone>` is `<round-scratch>/clone`, a `git clone --no-local` of the branch checked out at `d8ac6be62`, with the worktree's `node_modules`, `apps/desktop/node_modules` and `apps/desktop/dist` copied in.

The round carried these facts from earlier records and did not establish them again:
- phase 1's seam breaks of `BuiltApp#evaluate`, `BuiltApp#until`, `BuiltApp#reload` and the start's calls into `page-documents.ts` (`trail/phases/phase-1.md:24-34`), whose lines the resolution keeps as the branch held them;
- the red runs of round 1's close (`trail/rounds/round-1.md:86`), which the inspector ran again (`inspection.md`, the rows naming `round-1#1`);
- the orchestrator's claim that the new case of `PageDocuments#anew` passed and failed under a mutant that took any mark for the harness's own.

## Findings

### 1. No case fails where `BuiltApp#loadedAnew`, which the merge rewired to `PageDocuments#anew`, says the page did not load anew after it did

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app.ts:547-550`, `apps/desktop/test/built-app-navigation.test.ts:85-90`, `apps/desktop/test/built-app-navigation.test.ts:100-104`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts test/built-app-navigation.test.ts test/korean-pane.test.ts test/page-documents.test.ts` in `<clone>/apps/desktop` with `BuiltApp#loadedAnew`'s body replaced by `return Promise.resolve(false);`; executed `git grep -n -F "loadedAnew()" -- apps/desktop/test` at `d8ac6be62`; read `apps/desktop/test/korean-pane.ts:174-177`, `apps/desktop/test/korean-input.test.ts:127-134`, `apps/desktop/test/korean-input.test.ts:145-169`
```

Why it matters: #1517 made `BuiltApp#loadedAnew` a public read for `apps/desktop/test/korean-pane.ts#Typing.conditions`. That read adds to a failed Korean line's message whether the page loaded anew under the case, so that a new page can be told from a failure of the line itself (`korean-pane.ts:186-192`). The merge's resolution replaced its body. It now returns `PageDocuments#anew`, which compares the page's mark with the mark that `PageDocuments` set last, not with the mark `BuiltApp` kept itself. A wrong wiring at that line therefore tells the person who reads a failed Korean line the opposite of what happened.

The round broke the resolution's one new seam in its clone. It replaced `return this.documents.anew();` with `return Promise.resolve(false);` and ran the files on both sides of the seam: `korean-input.test.ts` and `korean-pane.test.ts`, which read `BuiltApp#loadedAnew`, and `built-app-navigation.test.ts` and `page-documents.test.ts`, which hold the harness's documents. All four files passed under the break, with 55 cases passed and 1 skipped. The cases of `korean-input.test.ts` assert only `conditionsSaid(false, …)`, the answer for a page that did not load anew (`korean-input.test.ts:132`, `:155`, `:168`). The case of `page-documents.test.ts:149-160` holds `PageDocuments#anew` with a stand-in session, but not the harness's call of it. So no case holds that `BuiltApp#loadedAnew` reads `true` once the page has loaded anew. `git grep -n -F "loadedAnew()" -- apps/desktop/test` names `korean-pane.ts:176` as the one caller of the harness's read. The search is a sample, since a caller that holds the method in a variable escapes it.

`apps/desktop/test/built-app-navigation.test.ts` already brings the window to both states: a page with no mark after `untilLoadedElsewhere`, and the marked page after `app.reload`. Its header names it as the file that reads the harness's calls of `page-documents.ts` in the built app (`page-documents.test.ts:6-8`). The fix adds one assertion to each of the two cases, so each direction of the seam fails on a break.

```ts
// apps/desktop/test/built-app-navigation.test.ts, in "says in a failed wait and in a failed evaluate that the page loaded anew, where it did, and that a reload the page asked for brought it"
    await app.evaluate("void location.reload()");
    await untilLoadedElsewhere();
    // The read `korean-pane.ts#Typing.conditions` takes says the same as the clause: the page loaded anew.
    expect(await app.loadedAnew()).toBe(true);
    await expect(app.until("false", "nothing", 300)).rejects.toThrow(/the window never showed nothing; the page loaded anew under the case, .*, by a reload the page asked for$/);

// apps/desktop/test/built-app-navigation.test.ts, in "says nothing of a new page in a failed wait or a failed evaluate where the page did not load anew, and where the case reloaded it through `reload`"
    await app.reload(SHOWN, SHOWN_WHAT);
    expect(await app.loadedAnew()).toBe(false);
    await expect(app.until("false", "nothing", 300)).rejects.toThrow(/^the window never showed nothing$/);
```

The names of the two cases speak of a failed wait and a failed evaluate. The fix pass words them so they also name the harness's read, or puts the two assertions in a case of their own, as it judges.

```aicd
verdict: fixed 347017721
answer: Took the round's fix, with the case names worded to name the harness's read. `apps/desktop/test/built-app-navigation.test.ts`, case opening "says in a failed wait and in a failed evaluate that the page loaded anew", now asserts `expect(await app.loadedAnew()).toBe(true)` after `untilLoadedElsewhere`, and the case opening "says nothing of a new page in a failed wait or a failed evaluate" asserts `expect(await app.loadedAnew()).toBe(false)` after `app.reload`. Each title keeps its opening words, which `frame/design.md` S3 and `trail/phases/phase-1.md:24` quote, and ends ", and the harness's read `loadedAnew` says it loaded anew" or "says it did not"; the file's header names the read. Each case now reads `PageDocuments#anew`, through `BuiltApp#loadedAnew`, beside `PageDocuments#loadedAnew`'s clause on one page, so a change to one comparison that leaves the other fails one of them, which answers the round's last confirmation paragraph. Shown red before the commit with `agentic mutate apps/desktop/test/built-app.ts --replace "return this.documents.anew();" "return Promise.resolve(false);" --replace "return this.documents.anew();" "return Promise.resolve(true);" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts -t harness.s.read" --cwd <root>/apps/desktop`: "2 mutants, 2 red, 0 SURVIVED". Mutant 1, the round's, failed the first case with "AssertionError: expected false to be true", and mutant 2 failed the second with "AssertionError: expected true to be false", each at its new assertion. The fix adds assertions to two cases; it replaces no mechanism and closes no race, and the finding holds no `recurs:` line. `git grep -n -F "loadedAnew()" -- apps/desktop/test`, run again at `347017721`, prints `korean-pane.ts:176` as the one caller of `BuiltApp#loadedAnew` besides the two new assertions; the other lines it prints are `PageDocuments#loadedAnew`, its calls in `built-app.ts:541` and `:599`, and its cases in `page-documents.test.ts`, which hold the clause and not the harness's read. In `<root>/apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` exited 0 with 6 passed, and the same command under `OWLERY_TEST_SLOW=1` exited 0 with 6 passed; `pnpm run typecheck` exited 0. `agentory/config.json` declares no `Fast checks` key, so no such run was taken. The fix changes no file the app ships and no statement of `changelog.md`.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the close `fixed faa36370b`, read against `faa36370b`'s diff and against the merged tree. `apps/desktop/test/built-app.ts:507` still notes `Page.reload` in `PageDocuments#portReloaded`. `page-documents.ts:63` clears the note at each mark. `page-documents.ts:155` passes the note to `cameBy`. The resolution kept this branch's clause in `BuiltApp#evaluate` (`built-app.ts:541`) and in `BuiltApp#until` (`built-app.ts:599`), in place of #1517's `loadedAnewSays`, which would have dropped the words on how the page came. The fix adds a branch to `cameBy` and a field. It replaces no mechanism and closes no race, and the finding holds no `recurs:` line, so the lists of `skills/implement/fix-pass.md` that the round reads are the class of callers and the mutants. `git grep -n -E 'Page\.(reload|navigate)' -- apps/desktop` at `d8ac6be62` prints `BuiltApp#cdp` and the eight callers that the `answer:` lists, plus the new case. Nothing #1517 brought sends either method. The `answer:` reports `3 mutants, 3 red, 0 SURVIVED` and no surviving mutant. Read, and executed for the search.

What matched: whether the change does what the issue asks. The resolution leaves the start's wait for the window's own page and its mark as the branch held them (`page-documents.ts:74-98`, `built-app.ts:466-472`). #1315 asks that what reloads the window during a case be found once. The merged tree still marks the window's own page at the start, and #1517's read of a new page now stands on that mark. Read at `d8ac6be62`.

What matched: whether what worked before still works, on both sides of the merge. Two readers stand on the merged lines. The first is #1517's `Typing#conditions`, which reads `BuiltApp#loadedAnew` as `boolean | null`. `PageDocuments#anew` answers `true` for a page with no mark or another mark, `false` for the mark set last, and `null` where the read throws. #1517's body answered the same three ways for the same reads (`git show 02071c567:apps/desktop/test/built-app.ts`, its `loadedAnew`), and `PageDocuments#took` moves the mark at the start and at each `reload`, as #1517's `markDocument` did. The second is the branch's clause in `evaluate` and `until`, which the resolution keeps whole. #1517's `markDocument`, `document` and `documents` fields and `loadedAnewSays` are gone at `d8ac6be62`, so the mark is kept in one place. The subject stays where *Scope* item 2 of `frame/design.md` placed it: the resolution put the new read in `page-documents.ts`, and `built-app.ts` only calls it. Read.

What matched: `664234b40`'s comment of `START_HOOK_MS` (`apps/desktop/test/running-case.test.ts:36`) names the start's waits as `built-app.ts:468-472` holds them at `d8ac6be62`. Read.

What matched: `faa36370b`'s case at `apps/desktop/test/built-app-navigation.test.ts:92-98` drives the built app it started, and reaches its read on a state rather than on the clock (`skills/code-review/when-a-case-acts.md`). After `app.cdp("Page.reload")`, `untilLoadedElsewhere` waits until a page with no mark has loaded. The old page still carries the mark `app.reload` set, so the wait cannot return on it. Read.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed no line at `d8ac6be62`. So no case the change adds or changes, the case of `PageDocuments#anew` among them, stands as `gated`, `unreached`, `unasserted` or `paired`. The case of `PageDocuments#anew` (`page-documents.test.ts:149-160`) covers what its group does not: the clause's cases call `loadedAnew`, and none calls `anew` or reads its `null`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` named no file. `apps/desktop/test/built-app.ts` holds 774 lines at `d8ac6be62`, `apps/desktop/test/page-documents.ts` 160 and `apps/desktop/test/page-documents.test.ts` 194.

`PageDocuments#anew` and `PageDocuments#loadedAnew` each compare the page's mark with the mark set last, in reads of their own (`page-documents.ts:139`, `:154`). They agree at the target. A later change to one comparison that leaves the other would have the Korean line's words and the harness's clause disagree about one page. No case pins that the two agree.

## Nits

| What differs | Location |
|---|---|
| The #1517 row says where both items change: `korean-input.test.ts` and `keyboard-trail.ts`, which read the start's focus. It does not name `BuiltApp#loadedAnew` in `built-app.ts`, which #1517 made public over the mark this work moved. The merge resolved that conflict by moving the read into `PageDocuments#anew` | `frame/plan.md` *Overlap with the release* |
| The row on how the broad gate is started says the gate at `ec75d299c` failed in `daemon-files-starts.test.ts` twice, without quoting the failed case and its message. #1517's rule in `docs/testing.md` *The runs of a work item*, merged at `02071c567`, asks a record that says a run failed to quote them. The row of `frame/plan.md:59` quotes them for the same file at the base | `frame/plan.md:63` |
| The bullet on the module names the start's wait, the reload's wait, the mark and the clause. It does not name the read of whether the page loaded anew, `PageDocuments#anew`, which `BuiltApp#loadedAnew` returns for #1517's Korean case since the merge | `changelog.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite's broad run at `d8ac6be62`, which the round did not take (contract rule 2). The suite stands `unverified` | `apps/desktop/test` | the orchestrator |
| The row of `frame/plan.md` *Judgments of the run* that `skills/code-review/orchestration.md` asks for a merge after the newest broad run, before the inspector's spawn. No such row stands at `d8ac6be62` | `frame/plan.md` *Judgments of the run* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts test/built-app-navigation.test.ts test/korean-pane.test.ts test/page-documents.test.ts`, in `<clone>/apps/desktop`, with `apps/desktop/test/built-app.ts:549` replaced by `return Promise.resolve(false);` through the `Edit` tool | exit 0 after waiting for the machine's slots behind two other worktrees' whole suites: `Test Files  4 passed (4)`, `Tests  55 passed \| 1 skipped (56)`. No case failed on the break. Among the cases that passed are "says in a failed line's message what the pane's process received, whether the page loaded anew…" of `korean-input.test.ts` and each case of `built-app-navigation.test.ts`. The clone's file was restored after the run |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, at `<root>` | exit 0; "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.4." |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, at `<root>` | exit 0, no line printed |
