# Review round 3: 1795908406-the-window-offers-a-route-for-each-work-item

```iadd
target: 01a39f07eb77e882de80332cd3acbcef974e852e, fixes 38d21c9502d52e01f47c223354d300d885fac0d8..01a39f07eb77e882de80332cd3acbcef974e852e
```

This is a verifying round. Its range holds no merge (`git log --merges 38d21c95..01a39f07` prints nothing). The code it reviewed is the fix pass of round 2: `95733054` (`chain.ts#mergeOwed`, `daemon.ts#mergeRead`, the unit cases), `b8912eab` and `a2fe1666` (the end-to-end case of a clone with no remote), and `46a257c3` (`gaps.md`). It also reviewed the orchestrator's fold `01a39f07`, which writes `frame/design.md`, `frame/plan.md`, the round 2 close and the README, `docs/iadd.md` and `changelog.md` lines. The round read every record of the work item whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md`. No `pr.md` stands yet. The phase records and rounds 1 and 2 were read for their coordinates.

Facts carried from round 2 without searching again: where the merge stands (`chain.ts#mergeOwed`, `daemon.ts#mergeRead`, `daemon.ts#findPullRequest`), the stand-ins for `gh` the cases run, and that only the creation writes `StoredWorkItem.route` (`apps/desktop/src/daemon/repositories.ts:417`). The round opened each coordinate again at the target, and every verdict below is its own.

The fix pass's answer is the implementer's account. The round checked its claims against the code. The round did not run its mutation runs again. It ran the two files of cases they name, and both pass at the target.

The base, `origin/release/v0.3.0`, moved past the branch's merge base after round 2. Its new commits (the 0.2.2 settle, #416, and the merge of `main`) change `docs/roadmap.md` and `docs/testing.md` (both editions) outside the work item's records. Neither file holds a merge rule this work states, so the round found nothing that the merged tree would contradict. Taking the base in is the orchestrator's.

## Findings

### 1. The frame's fold of the chosen base states it as a given at Scope item 2, writes it beside the arm order instead of in it, and leaves it out of scenario 9's acceptance

```iadd
severity: should
location: `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:54`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:104`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:201`
evidence: executed `git grep -n -F -e 'which is none of the branches the person merges' -e 'only into the base the person chose' -e 'held at the base' -- .`; read `docs/iadd.md:170`, `apps/desktop/src/daemon/chain.ts:269-273`, `apps/desktop/src/daemon/daemon.ts:4988-4993`, `apps/desktop/test/pull-request.test.ts:94-103`, `apps/desktop/test/chain-pull-request.test.ts:465-488`
regression: round-2#1
```

Why it matters: the unit is `frame/design.md`'s text of the rule `95733054` built. The fold `01a39f07` wrote that text. Round 2's close named `:54`, `:104`, `:191` and `:200` (now `:201`) as owed to the fold. The plan's new row of 2026-11-29 says the merge goes only into the base the person chose, and a differing or missing base is held. The code does that. The fold restated it in three places, and at each the frame now says something other than item 7 and the code. The inspector reads the frame's acceptance rows against the cases, and a settle or a later work item reads *Scope* item 2 as the rule's statement.

- `:54`, *Scope* item 2, says "Item 7 says: ... only into the base the person chose it into, which is none of the branches the person merges". With "which is", the second clause describes the chosen base and is no longer a condition. Item 7 as it stands says "only where that base is none of the branches the person merges" (`docs/iadd.md:170`). The code holds both: the base arms at `chain.ts:270-271`, then `mergesInto` at `:273`. The unit case at `pull-request.test.ts:100` keeps the second condition for a chosen base that GitHub's default branch or the patterns, changed after the creation, now cover. So *Scope* item 2 quotes item 7 wrongly, and the frame reads as if the creation's refusal made the merge-time check redundant.
- `:201` keeps "The arms are read in this order, and `why` is the first that fails: ...; the person chose no merge in the form ...; no facts; ...". Then, after that list ends, it adds "Right after the arm of `chosen`, it holds where ...". That is a correction written beside the sentence it corrects (contract rule 19). The list still names no base arm between `chosen` and "no facts".
- `:104`, scenario 9, still lists in its *then* the bases it owes no merge for without a pull request into a base other than the chosen one, and without a work item that stores no base. Its end-to-end sentence names neither the hold at the base the person chose nor the clone with no remote. The fold changed only the cases cell. That cell now says "four cases end to end, a pull request whose base is not the base the person chose and a clone whose remote is gone among them, held at the base's arm". The clone's case is held at no arm. `pushTarget` throws inside `mergeRead`'s `Promise.all`, before `mergeOwed` runs, and the catch logs it (`daemon.ts:4989-4993`). The case expects `held` to be null (`chain-pull-request.test.ts:487`). "Four" is also a count of a list that stands in another file (contract rule 19).

The search printed `README.md:66`, `docs/iadd.md:170`, `changelog.md:10`, `frame/plan.md:94`, round 2's own lines and `frame/design.md:54` and `:104`. All but the last two say "only into the base the person chose" and then "only where that base", and they hold. The search is a sample: a statement of the rule in other words escapes it. The fix covers `:54`, `:104` and `:201`. `:68` (*Scope* item 12) lists what `mergeOwed` reads without `chosenBase`. That leaves something out but is not wrong, and the fix adds it so the item is whole.

```markdown
<!-- frame/design.md:54, Scope item 2: in "Item 7 says: ...", replace -->
only into the base the person chose it into, which is none of the branches the person merges, which are
<!-- with -->
only into the base the person chose it into, only where that base is none of the branches the person merges, which are

<!-- frame/design.md:201: replace the arm list's "the person chose no merge in the form (`chosen` false), so an edit of `routing.md` can withdraw a merge and never grant one; no facts;" with -->
the person chose no merge in the form (`chosen` false), so an edit of `routing.md` can withdraw a merge and never grant one; the work item stores no base the person chose (`chosenBase` null); a pull request's base that is not `chosenBase`, so a base a proofer's record, a pane's `gh pr create --base` or a `gh pr edit --base` set never takes the merge; no facts;
<!-- and remove the sentence that opens "Right after the arm of `chosen`," keeping its last clause as its own sentence: -->
Where `pushTarget` throws, `mergeOwed` is not read, the log says why, and nothing is merged.

<!-- frame/design.md:104, scenario 9: after "It owes none where the person chose no merge in the form, whatever the routing answers," insert -->
it owes none for a pull request into a base other than the work item's stored base as `pushTarget` names it, such as `release/y` where the person chose `release/x`, nor where the work item stores no base, each with its sentence,
<!-- after "refuses one arm with its sentence on `held`," insert -->
holds a pull request whose base is not the one the person chose with that arm's sentence, makes no merge and writes no held sentence where `pushTarget` cannot name the base, as in a clone whose remote was removed,
<!-- and in the cases cell replace "`apps/desktop/test/chain-pull-request.test.ts`, four cases end to end, a pull request whose base is not the base the person chose and a clone whose remote is gone among them, held at the base's arm" with -->
`apps/desktop/test/chain-pull-request.test.ts`, the cases of scenario 9 end to end

<!-- frame/design.md:68, Scope item 12: after "reads the person's answer in the form, `StoredWorkItem.route`, as `chosen`," insert -->
the base the person chose, the work item's stored base as `github.ts#pushTarget` names it, as `chosenBase`, which the pull request's base must equal,
```

```iadd
verdict: fixed 7c3ea85e
location: `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:54-201`
answer: The orchestrator's `7c3ea85e` applies the round's paste-ready fix to `frame/design.md` alone: *Scope* item 2 quotes item 7's condition, the arm list holds the base's two arms in their place and the sentence beside it is gone, scenario 9 states the other base, the stored base missing and the clone with no remote, and *Scope* item 12 names `chosenBase`. Only the work item's records change, so the inspector is the first reader of this fix.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a delegated merge goes only into the base the person chose, and only through the one path to `gh pr merge`. The round listed the callers with `git grep -n -E 'pr", *"merge|pr merge|mergePullRequest\(' -- ':!*.md' ':!apps/desktop/test'`. It printed one call, `daemon.ts:5000`, inside `mergeRead`, after `owed.owed`. `mergeRead` is reached from the watch (`daemon.ts:4943`) and from `findPullRequest` (`daemon.ts:5039`). On that path each of the four conditions the spawn names holds, in this order:

- The person's choice: `!given.chosen` holds (`chain.ts:269`), and `chosen` is the stored route (`daemon.ts:4988`).
- The person's base: a null `chosenBase` holds (`:270`), and so does a pull request's base other than `chosenBase` (`:271`). `chosenBase` is `pushTarget(item.worktree, item.baseBranch)`'s `base` (`daemon.ts:4989`). For a remote base it is the branch after the longest remote name (`worktrees.ts#remoteOf`). For a local base it is the stored name, the base the form showed without a remote's name. A `pushTarget` that throws is caught and logged, and nothing is merged (`daemon.ts:4991-4993`).
- A base outside the person's patterns and the default branch: no facts holds (`:272`). Otherwise `mergesInto` against GitHub's default branch holds (`:273`). Both still run after the new arms, so a chosen base that the patterns or the default branch cover later is still refused (`pull-request.test.ts:100-103`).
- The inspection's `SUCCESS` at that head: the head arm holds (`:279`), and so does no cleared inspection at the head the daemon read (`:280`, with `inspectionOf(item, head)`). Then a pending or failed check holds, and finally `!pullRequest.inspected` (`:284`). `mergePullRequest` names that head with `--match-head-commit`.

The fix pass claimed it holds both sentences and that the null case does not print "into no base". `pull-request.test.ts:94-96` does. It claimed that a work item that chose no merge reads no `pushTarget`. `daemon.ts:4989` passes `null` unless `chosen`. It claimed that the case at `chain-pull-request.test.ts:465` makes no merge only because of the read of the base. The round read the case: a cleared head into `release/x`, every check passed, the repository's facts answered, and only the remote removed. The mutation that showed it red was not run again (`## Not judged`). The docstrings of `mergeOwed` (`chain.ts:226-254`) and `mergeRead` (`daemon.ts:4956-4977`) say what the code does. Executed: `node scripts/test-in-electron.mjs test/pull-request.test.ts` passed 40 of 40, and `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts`, alone, passed 21 of 21, in `apps/desktop` at the target.

What matched: `README.md:66` and `README.ko.md:66`, `docs/iadd.md:170` and `docs/iadd.ko.md:170` say "only into the base the person chose it into, only where that base is none of the branches the person merges" (the Korean editions say "사람이 그때 고른 base로 가고 그 base가 ... 아니며"). `changelog.md:10` says the same. Read.

What matched: `gaps.md`'s two new *Not verified* rows name the suite, the typecheck, the broad gate and `test:app` as unrun and the orchestrator as their answerer. Its two new *Not done* rows match the code. A `pushTarget` that throws leaves no held sentence (`daemon.ts:4991-4993`; `chain-pull-request.test.ts:487`). The fix pass's read of `daemon.ts` was a sample, and the row says so. No row left `gaps.md`: the range's diff of it only adds lines. Read.

What matched: `frame/plan.md:94` names round 2's finding 1 and `docs/iadd.md` item 7 as its home. The new signature line, `frame/design.md:192`, says what `mergeRead` passes. Read.

The case at `pull-request.test.ts:79-80` now gives `chosenBase: "feature/y"` with its base. It holds the same fact as the first line of that case under another name of a base. The round judged that no gap, since it keeps a base outside `release/*` in the owed set.

The round read one window it does not raise. `gh pr merge` names the head with `--match-head-commit` but no base, so a `gh pr edit --base` made between `mergeRead`'s view and the call merges into the new base. The window is one call of `gh` long, the default-branch arm has had it since phase 4, and no flag of `gh pr merge` closes it. `changelog.md:10` says "whatever base ... `gh pr edit --base` gave the pull request", which holds for every edit made before the read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The fix pass's mutation runs, among them the fallback of `pushTarget` to `item.baseBranch` that it says went red on the `pr merge` line of the case at `:465`. Not run again: the round edits no file of the worktree | `apps/desktop/src/daemon/daemon.ts:4989`, `apps/desktop/test/chain-pull-request.test.ts:465` | the inspector, by `agentic mutate` on that line |
| Whether GitHub refuses `gh pr merge --match-head-commit` at a head that moved after the read (`frame/questions.md` Q4), carried from rounds 1 and 2 | `apps/desktop/src/daemon/github.ts#mergePullRequest` | the orchestrator, on a scratch pull request of a repository the owner names, or at the first merge Owlery makes |
| The whole unit suite, the typecheck of the whole app, `test:app` and the broad gate over `chain.ts` and `daemon.ts`. The suite is `unverified`. The spawn withheld them, and contract rule 2 keeps them from the round | `gaps.md` *Not verified* | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/pull-request.test.ts`, in `apps/desktop` | 1 file, 40 of 40 passed, exit 0 |
| `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts`, in `apps/desktop`, alone | 1 file, 21 of 21 passed, exit 0 |
