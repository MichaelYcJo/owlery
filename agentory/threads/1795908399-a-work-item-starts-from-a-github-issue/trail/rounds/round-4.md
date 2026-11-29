# Review round 4: 1795908399-a-work-item-starts-from-a-github-issue

```iadd
target: b441bfc4, fixes 20dd8cf7..b441bfc4
```

This verifying round reviewed `20dd8cf7..b441bfc4`. The range holds no merge and no code: `git diff --stat 20dd8cf7..b441bfc4` lists `changelog.md`, `frame/design.md`, `frame/plan.md`, `gaps.md`, `inspection.md`, `pr.md`, `trail/gate.md` and `trail/rounds/round-3.md` of this work item alone. The commits are the fix pass `ba853abd` and its closes `c8f82ed9`, the gate record `1bb5cdf8`, the pull request part `38701203` and `70d2d846`, the two inspection records `b43b3a57` and `b441bfc4`, and `50c847a9`, the orchestrator's one-line fix of what the first inspection withheld on. Beside that bound, the round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` whole at the target. The work item holds no `pr.<lang>.md`, since `Commit and pull request language` is English. Carried from round 3 and not re-established: who calls `githubCli`, where the merge's delegation is read (`daemon.ts#mergeRead`, `chain.ts#mergeOwed`), and the coordinates of `issues.ts` and `issue-record.ts`. Re-established this round: each `gh` subcommand the daemon runs, read in `github.ts#pr`, `github.ts:365` and `issues.ts#issue`; what `stage-records.ts#recordIssue` and `daemon.ts#recordPicked` write for a picked branch; and that every op of `## Rule changes` applies to the documents at the target. The inspection records were read as claims. Their verdicts were not carried.

## Findings

### 1. The heading of *Scope* item 3, which the pull request body quotes, says every creation from an issue makes the branch and the directory

```iadd
severity: should
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:58`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/pr.md:4`
evidence: executed `git grep -n -F "makes the branch, the directory" -- agentory docs`, `git grep -n -o -E ".{0,80}makes (the|its) branch.{0,60}" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs`, `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts -t "makes a work item from one|writes issue.md alone into the directory"`; read `apps/desktop/src/daemon/daemon.ts:2510-2523`, `apps/desktop/src/daemon/stage-records.ts:184-194`, `apps/desktop/test/daemon-work-items.test.ts:740`
```

Why it matters: `pr.md` is new in this range (`38701203`), and its second bullet is what the pull request body tells the owner the work does: "A creation with an issue makes the branch, the directory and their commit before anything else of the work item." It quotes the heading of *Scope* item 3 at `frame/design.md:58` word for word. The code makes the branch only where none is picked: `recordPicked` calls `makeBranch` only while `place.branch` is null (`daemon.ts:2513-2519`). It makes the directory only where none names the branch: `recordIssue` sets `made` only where `workItemDirectories` finds none, and writes `issue.md` alone into a directory that stands (`stage-records.ts:190-194`). The case at `daemon-work-items.test.ts:740` pins the second, and it passed this round. So the heading is false for every creation on a picked branch, and fully false where that branch's directory stands. The body of the same item states both cases right.

This is the class round 3's finding 4 named, one case of the creation stated as every case. Round 3 read *Scope* item 3 by its body and called it right (`round-3.md:120`). The fix pass's searches, on "branch at once" and "브랜치를 바로 만들고", could not reach this wording. Its answer calls them a sample. The first search above printed `frame/design.md:58` and `pr.md:4` alone. The second printed `changelog.md:6` and `frame/design.md:141`, both scoped by `ba853abd`, and `docs/product.md:58`, which speaks of a creation with no issue. `frame/design.md:14` and `frame/plan.md:79` say a work item from an issue "has its branch" from the creation, which holds for a picked branch too, so they stay. A search on these words is a sample: the same claim in other words escapes it. `agentic pr-body` compares each quote of `pr.md` with the frame, so the two lines change in one commit.

```markdown
frame/design.md:58, the bold heading of item 3 becomes, and the rest of the line stays as it is:
3. **A creation with an issue makes the branch where no branch is picked, the directory where none names the branch, and the commit of what it wrote, before anything else of the work item.**

pr.md:4 becomes:
- "A creation with an issue makes the branch where no branch is picked, the directory where none names the branch, and the commit of what it wrote, before anything else of the work item." (`frame/design.md` *Scope* item 3)
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the two ops at `frame/design.md:158-167` amend the sentence of `docs/architecture.md:343` and `docs/architecture.ko.md:343` as #372's merge wrote it. Each `from` counts 1 in its document at the target, and every op applies, in order, with no reason returned (executed, the probe below). Each `to` keeps the merge and the reads of the default branch and the merge method, adds the two reads of issues, and says no "merges nothing" and no "머지하지 않". The applied `docs/architecture.md` holds "writes no review and writes nothing to an issue", and no applied document holds "merges nothing" (executed). The `to` matches the code: the daemon runs `gh pr` for `list`, `create`, `edit`, `view` and `merge` alone (`github.ts#pr`), `gh repo view` for `defaultBranchRef,viewerDefaultMergeMethod` (`github.ts:365`), and `gh issue` for `list` and `view` alone (`issues.ts#issue`). `git grep -n -E 'ghCall\(|"(pr|issue|repo)", *"'` over `apps/desktop/src/daemon` printed no other call (executed, a sample over the spellings it searched). `git grep -n -F "merges nothing"` over the work item and `docs` printed `frame/plan.md:60` alone outside the round records. That cell is the overlap table, dated to the framer's read on 2026-11-29, and it stays.

```iadd
confirms: round-3#2
```
What holds: the four ops at `frame/design.md:206-225` stand, and each `from` counts 1 at the target (executed, the probe below). The product ops at `:210` and `:215` scope the routing's write at the creation to a work item picked from an issue whose branch no directory names, which is where `recordIssue` writes a `routing.md` (`stage-records.ts:190-194`, read). `declaredDirectory` returns a found directory and writes nothing, so a chain's first start writes no rows for a directory that already stands (`stage-records.ts:142-145`, read). The English `docs/architecture.md` op at `:220`, as `50c847a9` left it, opens with "Where no directory names the branch". Its sentence "There, the creation of a work item picked from an issue makes both at once" then takes that clause, and it ends with "a picked branch whose directory stands gets only `issue.md`", which the case at `daemon-work-items.test.ts:740` pins (executed). The applied `docs/architecture.md` holds both sentences (executed). The Korean op at `:225` puts the creation from an issue inside "브랜치를 가리키는 디렉터리가 없으면" and does not state the picked branch's case. That is one fact fewer than the English, and nothing it says is false. The product op at `:146` states the case in Korean. `git grep -n -F "first start" -- docs` printed `docs/iadd.md:89` and `docs/product.md:61`, which the ops at `:178-187` and `:206-215` amend (executed).

```iadd
confirms: round-3#3
```
What holds: `## Rule changes` opens with its first item at `frame/design.md:138`. The plugin 0.41.0's `rule_changes.parse`, given the design and the policy root `docs`, returned 18 ops, no error and nothing unread (executed, the probe below). `frame/plan.md:76` keeps the judgment that the rows of `docs/design.md` move into this pull request (read).

```iadd
confirms: round-3#4
```
What holds: `changelog.md:6` makes the branch "where no branch is picked" and writes `routing.md` "where no directory names the branch". The `add` at `frame/design.md:141` and its Korean edition at `:146` make the branch where no branch is picked and write `issue.md` alone into the directory of a picked branch. This matches `daemon.ts:2513-2519` and `stage-records.ts:190-194` (read) and the two cases run this round (executed). `frame/plan.md:77` and `gaps.md:23` name issue #435, which `gh issue view 435 --json number,state,title` read as open, "feat: the form offers "Direct, no records" while an issue is picked, and refuses it only after Create" (executed). The heading of *Scope* item 3 is the same class at a coordinate round 3 judged right, and finding 1 of this round holds it as new work.

What matched: `50c847a9` changes the one line `frame/design.md:220`, and `git show 50c847a9 --stat` lists that file alone (executed). It answers what the inspection at `70d2d846` withheld on: the earlier `to` said "The creation of a work item picked from an issue makes both at once" outside the opening clause.

What matched: `gaps.md` loses no row. The diff of `20dd8cf7..b441bfc4` rewrites the row of the direct route in place, adding "Issue #435 holds the form's side.", and adds the screenshot links under `## Not done` (read). Each of the ten links names `d65a7674`, and each file's blob at `d65a7674` is its blob at the target (executed, `git rev-parse` of both for each file).

What matched: `pr.md` quotes the headings of *Scope* items 1, 3, 4 and 7, each word for word at `frame/design.md:56`, `:58`, `:59` and `:62` (read). Finding 1 holds what the quote of item 3 says.

What matched: `trail/gate.md` holds `run: c8f82ed9 against 5467eda3`, and every commit after `c8f82ed9` touches this work item's records alone, by the stat above (read). The rows of `gaps.md` *Not verified* that name `node scripts/gate.mjs` as their answerer stay open. `docs/checks/the-fold.md` of the plugin has the settle close a row that a later run answered, naming that run, so this is no finding. The parts of those rows that name `OWLERY_BACKGROUND=1 pnpm run test:app` are not answered by the gate, since `scripts/gate.mjs` runs `pnpm -r run check`, and `apps/desktop`'s `check` is the typecheck and the unit suite (read).

The range adds no test, so no case was read against its group.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite over the target. The broad gate ran at `c8f82ed9`, and only records follow it. This round ran two cases and no more, so the suite stays `unverified` | `trail/gate.md` | the orchestrator, by `node scripts/gate.mjs` |
| `OWLERY_BACKGROUND=1 pnpm run test:app` over the merged tree and the swap, which `gaps.md` *Not verified* names as owed | `gaps.md:7`, `gaps.md:10`, `gaps.md:13`, `gaps.md:14` | the orchestrator |
| The pull request's body against `agentic pr-body` at the target. The base's check reads the working tree here, and says it reads no body | the pull request's body | the orchestrator, by `agentic pr-body --check` |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/round-4/test_tmp_apply_ops.py <plugin 0.41.0> <the branch worktree>`, which parses `## Rule changes` with `rule_changes.parse`, counts each `change` op's `from` in its document, and applies every op in order with `apply_op` | ops 18, errors none, unread none; each of the 12 `change` ops' `from` counted 1; every op returned no reason; the applied `docs/architecture.md` holds "writes no review and writes nothing to an issue", "Where no directory names the branch, the first step" and "a picked branch whose directory stands gets only"; the applied `docs/product.md` holds "or, for a work item picked from an issue whose branch no directory names, at its creation"; no applied document holds "merges nothing"; exit 0 |
| `ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/daemon-work-items.test.ts -t "makes a work item from one\|writes issue.md alone into the directory"`, alone, in `apps/desktop` of the worktree at `b441bfc4` | 1 file, 2 passed and 125 skipped, exit 0 |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, the base's check, before this record was written | exit 1; it judged a ready pull request, read the working tree and no body, and refused round 3's findings 1 and 2 at `round-3.md:38` and `:83`: "reads `verdict: fixed ba853abd` in the last record, and no round after it read it: a verifying round is owed" |
| The same command, the base's check, with this record in the working tree | exit 1; the two refusals of round 3's findings are gone, and it refuses this record's finding 1 alone, at `round-4.md:11`, as open for having no close block, which the fix pass appends |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, the plugin 0.41.0's check, with this record in the working tree | exit 1; the same one refusal of finding 1 as open, and no notice at a line of `frame/design.md` |

```iadd
verdict: fixed 2aaab460
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:58`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/pr.md:4`
answer: the orchestrator writes the paste-ready heading into *Scope* item 3 and the same words into `pr.md`'s quote, in one commit, so `agentic pr-body` still finds the quote in the frame. The heading now says the branch is made where no branch is picked and the directory where none names the branch, as `daemon.ts:2513-2519` and `stage-records.ts:190-194` do.
```
