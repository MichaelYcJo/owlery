# Review round 2: 1795908406-the-window-offers-a-route-for-each-work-item

```iadd
target: 38d21c9502d52e01f47c223354d300d885fac0d8, fixes 83315cc8b5f6daebe613bc821c7e3c73557d65eb..38d21c9502d52e01f47c223354d300d885fac0d8
```

This is a verifying round. Its range holds a merge of the base, `6263f73c`, which brought in #376, #157, #310, #412 and #413 from `origin/release/v0.3.0`. So the code the round reviewed is what the branch's own commits changed and what the merge's resolution changed. The branch's own commits are those that `git log --no-merges -p 83315cc8..38d21c95 ^origin/release/v0.3.0` prints: fix pass 1 (`b8a87d36`, `f5af24f7`, `a0c8ca3b`, `47a7e2ba`), fix pass 2 (`60214c43`, `708ac8c6`), the closing memo's and the screenshots' commits (`0e0e277b`, `a676dcad`, `38d21c95`), the comment fix `401c3ff3`, and the orchestrator's folds (`196a6e32`, `115c502d`, `5da5a6bf`). The resolution is what `git show --remerge-diff 6263f73c` prints: five files, each read whole. The round reviewed none of the text the merge brought in from the base. It did hold this work item's diff and records against the merged tree.

The round read every record of the work item whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the four phase records and round 1. No `pr.md` stands yet. It also opened five of the eighteen screenshots, chosen so that each view and each theme is opened at least once (below).

Facts carried from round 1 without searching again: where the merge's code stands (`chain.ts#mergeOwed`, `daemon.ts#mergeRead`, `github.ts#viewPullRequest`), the callers of the matcher, and the stand-ins for `gh` the cases run. The round opened each of these coordinates again at the target. It re-ran each `evidence: executed` line of round 1, and wrote round 1's two probes again from its `## Probes` row (PROBE-1 and PROBE-2 below). Every verdict below is this round's own.

The fix passes' answers are the implementer's account. The round checked each claim against the code and says below what it found. The mutation runs and "seen red" lines those answers cite were not run again. The round ran the cases they name, and those cases pass at the target.

The round read two sentences and raised neither, since each states a named moment. First, `trail/phases/phase-3.md` item 5 says that `matchesBranch` reads every other character as itself and that `gaps.md` *Not done* names the rest of the syntax. That was true at phase 3's commit. Fix pass 2 changed the matcher and removed the row, as the frame's *Removes* lists. Second, `frame/plan.md` *Overlap with the release* says of #157 that "no shot is made twice". That row states the framer's expectation on 2026-11-29 and calls itself one. The shots were in fact taken again at `38d21c95`, after #157 merged.

## Findings

### 1. The merge goes into whatever base the pull request names, which round 1's record or a pane's session sets, while the form tells the person that Owlery merges into the base they chose

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:250-279`, `apps/desktop/src/daemon/daemon.ts:4985`, `apps/desktop/src/renderer/view.ts:3597`, `apps/desktop/test/pull-request.test.ts:79`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:191`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:200`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:104`
evidence: executed `node probe.mjs <scratch>` (PROBE-4, `## Probes`) and `git grep -n -F 'merges the pull request into' -- apps/desktop/src docs README.md agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item`; read `apps/desktop/src/daemon/chain.ts:250-279`, `apps/desktop/src/daemon/chain.ts:414`, `apps/desktop/src/daemon/daemon.ts:3981`, `apps/desktop/src/daemon/daemon.ts:4456-4470`, `apps/desktop/src/daemon/daemon.ts:4985`, `apps/desktop/src/daemon/daemon.ts:5029`, `apps/desktop/src/renderer/view.ts:3589`, `apps/desktop/src/renderer/view.ts:3597`
```

Why it matters: the merge cannot be undone. The person grants it once, in the form, for one base. The form's hint says "Owlery merges the pull request into <base> once its inspection is cleared at its head and every check has passed" (`apps/desktop/src/renderer/view.ts:3597`). There `<base>` is the work item's base, without a remote's name (`apps/desktop/src/renderer/view.ts:3589`).

Fix pass 1 added the arm `chosen`. It reads only whether the stored route's destination is the merge: `chosen: item.route?.destination === "merge"` (`apps/desktop/src/daemon/daemon.ts:4985`). `mergeOwed` takes no value that names the base the person chose (`apps/desktop/src/daemon/chain.ts:250-259`). It reads the pull request's base only through `mergesInto`, which asks one thing: whether that base is a branch the person merges (`apps/desktop/src/daemon/chain.ts:265`).

The pull request's base is not the stored base. Three paths set it to another, and each is written by someone other than the person at the form:

- The daemon's own pull request stage opens the pull request against `base.branch` (`apps/desktop/src/daemon/daemon.ts:4456-4470`). `Daemon#chainBase` takes that base from round 1's record where the head holds one (`apps/desktop/src/daemon/daemon.ts:3981`; `apps/desktop/src/daemon/chain.ts:414`), and a proofer writes that record's `target:` line.
- `findPullRequest` takes the one open pull request of the branch, whatever base a pane's session gave it with `gh pr create --base` (`apps/desktop/src/daemon/daemon.ts:5029`).
- A pull request retargeted with `gh pr edit --base` is read at its new base.

This is the class of round 1's finding 1: text that a session on the branch writes decides where the irreversible act goes. Here it decides the base and not whether to merge, so the round raises it as a new finding.

The probe gave `{"owed":true,"method":"squash"}` for a pull request into `release/y`, a work item whose person chose the merge, and a cleared head (PROBE-4). The case at `apps/desktop/test/pull-request.test.ts:79` pins the same behaviour: under a `given` whose person chose the merge, it expects `owed: true` for a base `feature/y`. Claimed: "Owlery merges a cleared pull request where the person chose "Merge into <base>"" (`changelog.md`), and the hint quoted above. Found: `mergeOwed` merges into any base that is not a branch the person merges.

The fix holds the merge to the base the person chose, read from the store as GitHub names it, and fails closed where it cannot be read:

```ts
// apps/desktop/src/daemon/chain.ts, mergeOwed: `given` gains the base the person chose the merge into, read right after `chosen`.
  chosen: boolean;
  // The base the person chose the merge into in the "New work item" form: the work item's stored base as GitHub
  // names it, without a remote's name (`github.ts#pushTarget`), or null where the work item stores none.
  chosenBase: string | null;
// ...
  if (!given.chosen) return held('The routing answers Merge Owlery, and the person chose no merge for this work item in the "New work item" form, so Owlery does not merge it.');
  if (given.chosenBase === null || pullRequest.base !== given.chosenBase) return held(`The pull request merges into ${pullRequest.base}, and the person chose the merge into ${given.chosenBase ?? "no base"} in the "New work item" form, so Owlery does not merge it.`);
  if (facts === null) return held("Owlery merges no pull request while gh repo view does not give the repository's default branch and merge method.");

// apps/desktop/src/daemon/daemon.ts, Daemon#mergeRead, inside its try, before the call of mergeOwed. pushTarget runs git in
// the work item's worktree; where it throws, as for a clone whose remotes name no base, the catch logs it and nothing is merged.
const chosenBase = (await pushTarget(item.worktree, item.baseBranch)).base;
owed = mergeOwed({ merge: rows.merge, destination: rows.destination, chosen: item.route?.destination === "merge", chosenBase, pullRequest: viewed, head, inspection, personMerges: this.personMergesOf(repository.folder), facts });
```

```ts
// apps/desktop/test/pull-request.test.ts: `given` gains `chosenBase: "release/x"`; the case at :79 gives the base it chose with the pull request's,
expect(mergeOwed(given({ chosenBase: "feature/y" }, { base: "feature/y" }))).toEqual({ owed: true, method: "squash" });
// and a case of the new arm, shown red with the arm removed:
expect(mergeOwed(given({}, { base: "release/y" }))).toEqual({ owed: false, why: 'The pull request merges into release/y, and the person chose the merge into release/x in the "New work item" form, so Owlery does not merge it.' });
```

The search on "merges the pull request into" printed `apps/desktop/src/renderer/view.ts:3597` and `frame/design.md:207`. With the fix both hold as written. The search is a sample: a statement of the rule in other words would escape it. The frame states the arms without this one at `frame/design.md:191` (the signature), `frame/design.md:200` (the order of the arms) and `frame/design.md:104` (scenario 9, which names no pull request into another base). The fix pass names those lines for the orchestrator's fold. `changelog.md`'s merge item may say that the merge goes only into the base the person chose. `docs/iadd.md:62` and `docs/product.md:61` already say "only where the person chose "Merge into <base>"", and they hold as written once the fix lands.

```iadd
verdict: fixed 95733054
location: `apps/desktop/src/daemon/chain.ts:270-271`, `apps/desktop/src/daemon/daemon.ts:4988-4990`, `apps/desktop/test/pull-request.test.ts:95-96`, `apps/desktop/test/chain-pull-request.test.ts:465`, `apps/desktop/test/chain-pull-request.test.ts:502`, `README.md:66`, `README.ko.md:66`, `docs/iadd.md:170`, `docs/iadd.ko.md:170`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/changelog.md:10`
answer: `mergeOwed` takes `chosenBase`, and right after `chosen` holds where it is null, with "The pull request merges into <base>, and the work item stores no base the person chose the merge into, so Owlery does not merge it.", and where the pull request's base differs from it, with the round's sentence. The pass split the round's one arm in two, in its own words, so that a null base does not print "chose the merge into no base". `Daemon#mergeRead` reads `chosenBase` as `pushTarget(item.worktree, item.baseBranch)`'s `base`, beside the inspection and the facts, and only where the person chose the merge, so a work item that chose none keeps the sentence of `chosen` in a clone whose remotes `pushTarget` cannot read; a `pushTarget` that throws is logged by the catch that was there, and nothing is merged. Tests: `given` gains `chosenBase: "release/x"`; the case at `pull-request.test.ts:80` gives `chosenBase: "feature/y"` with its base; the case of the default branch at `:102` gives `chosenBase: "main"`, since the new arm now answers first where the bases differ; the new case at `:95-96` holds both sentences. End to end, the case at `chain-pull-request.test.ts:502`, whose stand-in views the pull request into `main` while the daemon opened it into `release/x`, now expects the new sentence and is renamed for it, and the new case at `:465` (`b8912eab`, corrected in `a2fe1666`) removes the clone's remote and expects no `pr merge` and no held sentence. Seen red: `test/pull-request.test.ts:95`, PROBE-4's case, against the code before the fix (`{ owed: true, method: 'squash' }`). Each guard by `agentic mutate`, each red: in `src/daemon/chain.ts`, `if (pullRequest.base !== given.chosenBase) return held(` to `if (false) return held(` (red at `:95`), and `if (given.chosenBase === null) return held(` to `if (false) return held(` (red at `:96`, which received "chose the merge into null"); in `src/daemon/daemon.ts`, the read through `pushTarget` to `viewed.base` (red at `chain-pull-request.test.ts:502`, which received "Owlery never merges into main, the repository's default branch."), and `.then(({ base }) => base)` to `.then(({ base }) => base, () => item.baseBranch)` (red on the `pr merge` line of the case at `:465`, once `a2fe1666` read the head after the first chain stopped; before it, the mutant went red on the moved head's sentence, which named another arm). Item 7, the README (both editions of each) and `changelog.md` say the merge goes only into the base the person chose. The evidence's search, run again at `a2fe1666`, prints `apps/desktop/src/renderer/view.ts:3597`, `frame/design.md:207` and this record's own lines 24, 27 and 67; the first two name the base the form holds, which is the base the merge now holds to, so both stand. The frame's lines HEAD now contradicts, `frame/design.md:191` (the signature, without `chosenBase`), `:200` (the order of the arms, without this one), `:104` (scenario 9, with no pull request into another base, and "the three cases end to end", now four) and *Scope* item 2 (item 7's text as it stood), are the orchestrator's to fold. Narrow runs at `a2fe1666`, in `apps/desktop`: `node scripts/test-in-electron.mjs test/pull-request.test.ts test/repositories.test.ts test/stand-ins.test.ts` passed 94 of 94, `test/view.test.ts` 631 of 631, `test/chain-pull-request.test.ts` alone 21 of 21, `test/daemon-word.test.ts` alone 53 of 53; from the top, `node scripts/documents-check.mjs` exited 0 and the search of *The searches* with `keep-4.txt` printed nothing. The typecheck, the whole suite, the broad gate and `test:app` were not run (`gaps.md` *Not verified*).
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the merge is granted only by the person's answer in the form. `mergeOwed` holds at `!given.chosen` right after the arm that asks nothing (`apps/desktop/src/daemon/chain.ts:263`). `Daemon#mergeRead` gives it `item.route?.destination === "merge"`, where `item` is the stored work item of `Held` (`apps/desktop/src/daemon/daemon.ts:4985`). Only the creation writes `StoredWorkItem.route` (`apps/desktop/src/daemon/repositories.ts:417`). `setWorkItem` takes no `route` among its fields (`apps/desktop/src/daemon/repositories.ts:449`), so no message and no file on the branch changes it after the creation. Every path out of the arm fails closed. A read of git or of the routing that throws is logged, and nothing is merged (`apps/desktop/src/daemon/daemon.ts:4986-4989`). A `repositoryFacts` that fails reads as no facts, which holds the merge. A work item of an earlier build stores `route: null`, which reads as no choice. Executed: PROBE-3 gave the held sentence for `chosen` false with every other arm passing. `test/chain-pull-request.test.ts` passed 20 of 20, among them the case of a commit that writes `Merge` `Owlery` for a work item stored as "Open the pull request". Round 1's searches, run again at the target, print `docs/iadd.md:62`, `docs/product.md:61`, `docs/iadd.ko.md:62` and `docs/product.ko.md:61`, and each carries the added sentence. Finding 1 above is a separate question: which base the merge goes into.

```iadd
confirms: round-1#2
```
What holds: an `inspection` check concluded `NEUTRAL` or `SKIPPED` no longer passes the merge. `viewPullRequest` gives `inspected` only for a completed `CheckRun` named `inspection` concluded `SUCCESS`, or a `StatusContext` reading `SUCCESS`, read over the whole rollup (`apps/desktop/src/daemon/github.ts`). The last arm of `mergeOwed` holds where it is false (`apps/desktop/src/daemon/chain.ts:276`). The line's marks keep `checkOf`'s reading. Each of the four places that store a view drops `inspected` (`apps/desktop/src/daemon/daemon.ts`, `runPullRequest`, `readPullRequest`, `mergeRead`'s second view and `findPullRequest`). Executed: PROBE-1, written again, gave the sentence "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it." for `NEUTRAL` and `SKIPPED`, `owed: true` for `SUCCESS`, and the failed check's sentence for `FAILURE`. In round 1 it gave `owed: true` for the first three. `docs/iadd.md` and `README.md` (both editions) say `SUCCESS` (`708ac8c6`). The frame says it at *Scope* items 2 and 12, row 7b of `frame/plan.md` and Q3.

```iadd
confirms: round-1#3
```
What holds: a pattern in a part of the ruleset syntax Owlery does not read fails closed on every path a pattern takes. The round listed those paths with `git grep -n "matchesBranch\|mergesInto(\|personMergesSetting\|unreadPattern(" -- apps/desktop/src`.

- At the one writer, `personMergesSetting`, the list is refused after trimming. The refusal names each unread pattern and changes nothing (`apps/desktop/src/daemon/daemon.ts:132-139`).
- At the one matcher, `matchesBranch`, an unread pattern matches every name before the loop runs (`apps/desktop/src/shared/protocol.ts:332`). So `mergesInto` (`apps/desktop/src/shared/protocol.ts:362`), the form's offer (`apps/desktop/src/renderer/view.ts:3590`), the creation's refusal (`apps/desktop/src/daemon/daemon.ts:3143-3145`) and the held sentence of `mergeOwed` (`apps/desktop/src/daemon/chain.ts:265-268`) each refuse.
- A pattern a store holds untrimmed, such as ` ~DEFAULT_BRANCH`, is not the exempt name but holds `~`, so it too matches every name.

`**/` reads as `(?:.*/)?` (`apps/desktop/src/shared/protocol.ts:335-337`). The docstrings, `docs/iadd.md` (both editions), `docs/design.md` (both editions), the hint and `changelog.md` state the reading and the refusal as built. Executed: PROBE-2, written again, gave `mergesInto` false and `unreadPattern` true for `~ALL`, `refs/heads/release/*`, `release/v?` and `release/v[0-9]`. For `release/*` it gave false and false. In round 1 it gave true for the four. The narrow runs below passed the matcher's, the setting's and the held sentence's cases. Round 1's search on "matches itself", run again, prints `frame/design.md:132`, `frame/design.md:244`, round 1's own lines and `apps/desktop/src/shared/protocol.ts:323`, as fix pass 2's answer says. The search is a sample.

```iadd
confirms: round-1#4
```
What holds: at a base a pattern matches, the held sentence names the patterns that match it and no other. The filter goes through `matchesBranch` against GitHub's default branch (`apps/desktop/src/daemon/chain.ts:266-268`). Executed: `test/pull-request.test.ts` passed, among it the case of `~DEFAULT_BRANCH, release/*`, which gives "release/*", and of `hotfix/*, release/*, ~DEFAULT_BRANCH, release/**`, which gives "release/*, release/**".

What matched: the merge `6263f73c` kept both works' facts in each of its five hand resolutions, read in `git show --remerge-diff 6263f73c`.

- `apps/desktop/src/daemon/daemon.ts`: the import of `./github` keeps this work's `Viewed`, `mergePullRequest` and `repositoryFacts`. The import of `./hooks` keeps #413's `shellQuote`.
- `apps/desktop/test/screenshots.test.ts`: the head comment names both #157's work item, "Retry the failed uploads", and this work's "Review only" one. `WORK_ITEMS`'s type holds both `"failed"` and `route?: "review"`. The list holds nine items, both among them. The inbox's wait checks #157's line and this work's `REVIEWED_LINE` in one expression.
- `apps/desktop/test/screenshots.ts`: `VIEWS` holds #157's `setup-failed`, and its docstring names both the line of the work item whose route took no inspection and the form with "Review only" chosen.
- `docs/design.md` and `docs/design.ko.md`: the list of views holds the setup's view and the form with "Review only" chosen. The scene's sentence says nine work items and describes both.

`401c3ff3` makes the head comment say nine where it said eight, at both of its places. The count matches the list. Read.

What matched: the merged tree contradicts no sentence of this work item's diff or records that the round found. The other work items' `## Rule changes` at the target change `docs/testing.md` *The layers* (#376) and `docs/architecture.md` *Agent adapters* (#310). This work's records cite neither section for a rule. #157 writes `docs/design.md`'s row "A line of the inbox", whose "another sentence of the work item in its place" holds this work's line, "Reviewed: the route takes no inspection". Read.

What matched: the screenshots of `38d21c95` show what the frame and `docs/design.md` say. The round opened `night-watch-dark-inbox.png`, `register-light-inbox.png`, `night-watch-dark-dialog.png`, `night-watch-light-settings.png` and `desk-dark-settings.png`.

- The inbox shows "Trim the log's timestamps" under "Asleep" with "Reviewed: the route takes no inspection". Beside it, "Retry the failed uploads" shows #157's "2 decided, 1 rev…", "Setup failed" and "1 new". Both shots were therefore taken on the merged scene.
- The form shows "Route" on "Review only" with its hint, and "When it is done" holding "Stop at the branch" alone with its hint. These are the words of *The window's words*.
- Both settings shots show "Branches you merge" with the placeholder `~DEFAULT_BRANCH`. The hint ends "Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL." It says "the default branch," with no name, since the scene's repository has no remote. These are the words of `mergesHint(null)` and of *The window's words*.

Read.

What matched: from the repository's top, `node scripts/documents-check.mjs` exited 0 with "The documents' leg passed: 8 documents, each with its Korean twin." The search of `frame/design.md` *The searches* with `keep-4.txt` printed nothing and exited 0. Executed at the target.

What matched: in `apps/desktop`, `node scripts/test-in-electron.mjs test/view.test.ts test/pull-request.test.ts test/repositories.test.ts` passed 718 cases in 3 files. `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts` passed 20 of 20, and `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts` passed 119 of 119, each `pty` file alone in its command. Executed at the target.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether GitHub refuses `gh pr merge --match-head-commit` at a head that moved after the read (`frame/questions.md` Q4), carried from round 1. Only a merge on GitHub shows it | `apps/desktop/src/daemon/github.ts`, `mergePullRequest` | the orchestrator, on a scratch pull request of a repository the owner names, or at the first merge Owlery makes |
| The broad gate, the whole unit suite, the typecheck of the whole app (which would also read the merge's resolution of `daemon.ts`'s imports) and the built-app batch `test:app`, over the modules this work and the merge changed. The suite is `unverified`. The spawn withheld them, and contract rule 2 keeps them from the round | `gaps.md` *Not verified* | the orchestrator, at the broad gate |
| `test/screenshots.test.ts`, the built-app file whose head comment, `WORK_ITEMS` and inbox wait the merge resolved by hand. The spawn withheld the screenshot run and the built-app files. The round read the resolution, and the shots of `38d21c95` show both lines the wait checks | `apps/desktop/test/screenshots.test.ts` | the orchestrator, at `test:app` or the broad gate |
| Whether Desk's dark form sets its heading in the serif, carried from round 1 | `screenshots/desk-dark-dialog.png` | the orchestrator, on the shot at full size |

## Probes

| Command | Result |
|---|---|
| `esbuild test_tmp_round2_probe.ts --bundle --platform=node --format=esm`, with `node-pty` aliased to a stand-in that throws, then `node probe.mjs <scratch>`, run once under the round's scratch folder, with nothing written in the worktree. `viewPullRequest` ran against a stand-in `gh` that prints one view | PROBE-1: `mergeOwed` over `viewPullRequest` of `records` `SUCCESS` and `inspection` `NEUTRAL`, `SKIPPED`, `SUCCESS` and `FAILURE`, chosen, into `release/x`, gave the held `SUCCESS` sentence, the held `SUCCESS` sentence, `owed: true` and the failed check's sentence. PROBE-2: `mergesInto("release/v1", false, ["~DEFAULT_BRANCH", p], "main")` gave false for each of `~ALL`, `refs/heads/release/*`, `release/v?`, `release/v[0-9]` and `release/*`. `unreadPattern` gave true for the first four and false for `release/*`. PROBE-3: `chosen` false with every other arm passing gave the held sentence of the person's choice. PROBE-4: a pull request into `release/y`, chosen, gave `{"owed":true,"method":"squash"}` (finding 1) |
