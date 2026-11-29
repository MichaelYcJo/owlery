# Review round 1: 1795946109-a-base-merge-keeps-the-inspection

```iadd
target: 198687a9 against origin/release/v0.3.0
```

The round read the branch against `git merge-base HEAD origin/release/v0.3.0`, `76fef6bf`, which is the release branch's tip after `git fetch`. It read the branch's own commits by hunk, and it read each merge's resolution with `git show --remerge-diff` for `4fcff1d4`, `b4dc48b9` and `cfd81edb`. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/phases/phase-2.md` whole at the target. No `pr.md` and no earlier round record stands, so no coordinate was carried. Probes ran in a `git clone --no-local` of the worktree under `<scratchpad>/1795946109-a-base-merge-keeps-the-inspection/round-1/clone`.

## Findings

### 1. A merge whose own resolution takes the branch's change back, at a path the base never changed, keeps the inspection in the check and in the daemon

```iadd
severity: must
location: `pr-check/skills/code-review/scripts/chain_check.py:1096-1146`, `apps/desktop/src/daemon/worktrees.ts:1618-1628`, `apps/desktop/test/pr-check.test.ts:886`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:57`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:72`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:82`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/changelog.md:7`, `README.md:54`, `README.ko.md:54`, `pr-check/README.md:5`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_probe_454.test.ts` from `apps/desktop` of the clone (histories P3 and P4 of `## Probes`); executed `git grep -n -F -e 'still changes' -e 'own resolution' -e '여전히 바꾸는' -- .` at the target; read `pr-check/skills/code-review/scripts/chain_check.py:1128-1146`, `apps/desktop/src/daemon/worktrees.ts:1618-1628`, `apps/desktop/src/daemon/chain.ts:597-603`
```

Why it matters: the frame says a merge's own resolution "owes the gate and the inspector, through D1 and D2" (`frame/design.md:57`, *Out of scope*). S3 says that where "the merge commit edits a file", "the inspection lapses at that path, in the check and in the daemon" (`frame/design.md:72`). The changelog claims that "A merge commit whose own resolution changes a path of the work ... still lapse it" (`changelog.md:7`). The code does not do this where the resolution writes the base's own content back over the branch's change.

The probe built two histories on the merge case's world (`clearedHistory`, `mergeMain`, `gatedAtHead` of `apps/desktop/test/pr-check.test.ts`). In each, the base gained an empty commit, the merge's resolution took a change of the branch back, and the gate ran at the merge. In P3 the resolution wrote `shared.txt` back to the base's nine lines, which drops the branch's first line. In P4 the resolution removed `x`, a file the branch added. Both times `workItemInspection` read `{ state: "cleared" }` and the check exited 0 with no line of the work item's records. No party read either resolution. The rounds read no merge (`chain_check.py#follows` runs `--no-merges`, and `worktrees.ts#pathsOfCommits` lists no merge's own change). The gate passed the tree. The inspector cleared a change that held `x`, and the head the pull request carries does not hold it. The core's row *No pull request without a cleared inspection* protects exactly this: nothing reaches the base that the last independent party did not clear.

The cause is the loop's domain. `chain_check.py:1139` walks D2a alone, the paths `git diff <fork> HEAD` names. A path the resolution set back to the fork's content leaves D2a. So the code never reads that the head's content moved since the cleared commit (D1a names it), or that the base never moved it (D3a does not name it). `worktrees.ts:1628` reads the same domain. `frame/design.md:82` (D1) states the formula the code holds, so D1's formula contradicts D1's own words, S3 and *Out of scope*. D5 names one loss of this kind only: "a merge that takes the base's side whole of a file the branch changed", a path the base changed, which D3a names. Probe P6 holds that loss as D5 states it. P3 and P4 are not that case. The base never touched `shared.txt`'s first line or `x`.

The same domain also keeps the inspection under `Review` `straight to the PR` where a commit of the branch's own takes a path back to the base's content (`read`: `chain.ts:586-588` owes no round under that route, so no round record follows the commit, and the check's rounds arm reads none). Under the review chain, P1 and P2 show that the round record a branch's own commit owes lapses the inspection in both readers. So that route alone carries the branch-commit form of this defect.

The fix keeps the inspection at a path that D2a leaves out, D1a names and D3a does not name only where that path is a closing record. The rest of D5's cost stands as framed. The check:

```python
    fork, left = fork.strip(), left.strip()
    held = set(moved)
    based = set(nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", left, fork)))
    still = nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", fork, "HEAD"))
    for path in still:
        if path in allowed:
            continue
        if path in held:
            return ("differs", full, path)
        if path in based and not under(path, item):
            return ("dropped", full, path)
    # HEAD holds the base's fork's content at a path whose content moved since
    # `sha` and that the base never moved: a commit after `sha`, a merge's own
    # resolution among them, took the pull request's change there back.
    kept = set(still)
    for path in moved:
        if path not in allowed and path not in kept and path not in based:
            return ("differs", full, path)
    return None
```

The daemon, `worktrees.ts#pathsSinceCleared`, in place of its last line:

```ts
  const still = await pathsBetween(worktree, fork, to);
  const kept = new Set(still);
  const lapsed = still.flatMap((path): LapsedPath[] => (held.has(path) ? [{ path, on: "head" }] : based.has(path) && !own(path) ? [{ path, on: "base" }] : []));
  // A path `to` holds as its fork with the base holds it, whose content moved since `cleared` and that the base never moved: a commit after `cleared`, a merge's own resolution among them, took the change there back.
  return [...lapsed, ...moved.filter((path) => !kept.has(path) && !based.has(path)).map((path): LapsedPath => ({ path, on: "head" }))];
```

The merge case's `MERGES` (`apps/desktop/test/pr-check.test.ts:886`) gains the two histories P3 and P4, each `(gate) => LAPSED_AT(<path>, gate)` and `(gate) => CHANGED_AFTER(<path>, gate)`, shown red against the code at the target. `worktrees.test.ts`'s case of `pathsSinceCleared` gains a merge whose resolution removes `own.txt`. The search on the evidence line printed the other statements of the rule that the fix pass owes too. That search is a sample, since a statement in other words escapes it. The statements are D1 at `frame/design.md:82`, whose formula gains "or each path of D1a that is no closing record and that neither D2a nor D3a names", and D1's words, which gain "or where the head took back a change of its own that the base never made". They are the docstrings of `chain_check.py#since_cleared`, `#inspection` and the module's *inspection* line, and of `worktrees.ts#pathsSinceCleared`. They are the paragraph of `pr-check/README.md:5`, the row *Failed* of `README.md:54` and `README.ko.md:54`, the first item of `changelog.md:7`, and the `## Rule changes` operations at `frame/design.md:95`, `:100`, `:105`, `:110`, `:115`, `:120`, `:145`, `:150`, `:165`, `:170`, `:175` and `:180`, whose words "a path the pull request still changes" each leave out the path this fix lapses.

```iadd
verdict: fixed 0616b93b
answer: Both readers now lapse the inspection at each path of D1a that is no closing record and that neither D2a nor D3a names, in 0616b93b, and 3daed90d adds the daemon's case for the same path under `Review` `straight to the PR`, where a commit of the branch's own removes the file the work added. The daemon's code is the paste-ready fix. The check's loop is written in the pass's own words: it drops the paste-ready `kept` set, because the loop over D2a above it has already returned at every path of D1a that D2a names, so the set changed no answer and left a mutant no case could kill. `MERGES` gains P3 and P4, `worktrees.test.ts`'s case of `pathsSinceCleared` gains a merge that removes `own.txt`, and each was seen red against the code at 6e54a8f1 (executed). The docstrings of `chain_check.py#since_cleared`, `#inspection` and the module's *inspection* line, of `worktrees.ts#pathsSinceCleared` and of `chain.ts#stepOwed`, the row *Failed* of `README.md` and `README.ko.md`, the paragraph of `pr-check/README.md`, the first item of `changelog.md` and the two cases' names now state the path taken back. The search on the evidence line, run again at 3daed90d, still prints those places, each of which now states the path taken back; `worktrees.ts:1613`, `:1636` and `chain_check.py:1111`, `:1157`, which state the new rule; `apps/desktop/test/view.test.ts:2466` and `frame/plan.md:18`, which state other facts; and `frame/design.md:57`, `:72`, `:82`, `:95`, `:100`, `:105`, `:115`, `:120`, `:125`, `:130`, `:145`, `:150`, `:165`, `:170`, `:175`, `:180` and `:217`, frame lines the pass does not write, which the hand-back names for the orchestrator's fold. The check on that route's history has no case of its own, a row of `gaps.md` *Not verified*.
location: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/test/worktrees.test.ts`, `apps/desktop/test/inspection-state.test.ts`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/gaps.md`
```

### 2. Five `to`s of `## Rule changes` write the merge rule's wording into three policy documents, so the settle leaves the rule stated three times

```iadd
severity: should
location: `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:95`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:115`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:145`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:165`, `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md:175`
evidence: executed `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` at the target
```

Why it matters: the core says that a fact has one source and that every other place links to it. The check's run printed these notices, quoted from its output with the work item's directory shortened to `frame/`:

```text
frame/design.md:95  this `to` repeats a passage of `docs/architecture.md`: 12 of its runs of 15 words stand there, one of them "at a path the pull request still changes whose content moved since the inspected commit,"
frame/design.md:95  this `to` repeats a passage of `docs/product.md`: 14 of its runs of 15 words stand there, one of them "as the base holds it, and owes the broad gate at the merged head; it"
frame/design.md:115  this `to` repeats a passage of `docs/product.md`: 1 of its runs of 15 words stand there, one of them "no path the pull request still changes has content at the head that moved after"
frame/design.md:145  this `to` repeats a passage of `docs/iadd.md`: 12 of its runs of 15 words stand there, one of them "at a path the pull request still changes whose content moved since the inspected commit,"
frame/design.md:165  this `to` repeats a passage of `docs/iadd.md`: 14 of its runs of 15 words stand there, one of them "as the base holds it, and owes the broad gate at the merged head; it"
frame/design.md:175  this `to` repeats a passage of `docs/iadd.md`: 1 of its runs of 15 words stand there, one of them "no path the pull request still changes has content at the head that moved after"
```

The run printed two notices more, at `frame/design.md:95` and `:145`, for `README.md`. That README sentence is *Scope* item 4's, outside the policy root, and this finding leaves it as it is. After the settle, `docs/iadd.md`, `docs/architecture.md` and `docs/product.md` would each state when a merge keeps the inspection and when it lapses it. Finding 1 then shows the cost: the fix pass has to rewrite each statement, and a later edit that misses one leaves two rules for an agent to choose between. `docs/iadd.md` *The three states, as Owlery reads them* already holds the rule in its rows `cleared` and `lapsed` (`frame/design.md:105`, `:115`), so the other documents cite that section. The paste-ready `to`s, each with its Korean edition rewritten to the same sentence (`frame/design.md:100`, `:150`, `:170`, `:180`):

```text
- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: | A merge of the base after the inspected commit | it lapses the inspection where it changes a path other than the closing records, as every other commit does |
  to: | A merge of the base after the inspected commit | it keeps or lapses the inspection as *The three states, as Owlery reads them* says, and owes the broad gate at the merged head |
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The check's inspection arm compares the tree of the inspected commit with HEAD's, as the daemon's gate does, and reads the base's commits a merge brought after the inspection, as the daemon's rounds do. So a merge commit after the inspection is read as any other commit.
  to: The check's inspection arm and the daemon read a merge of the base after the inspection by one rule, the one `docs/iadd.md` *The three states, as Owlery reads them* states. The check's broad gate arm compares the newest run's tree with HEAD's, as the daemon's gate does, so an inspection kept across a merge stands on a tree the broad gate passed.
- change
  file: docs/product.md
  section: The inspection
  from: Any other commit that lands after the inspection lapses it, and a merge of the base is such a commit.
  to: Any other commit that lands after the inspection lapses it. A merge of the base keeps it or lapses it as `docs/iadd.md` *The three states, as Owlery reads them* says, and owes the broad gate at the merged head.
- change
  file: docs/product.md
  section: The inspection
  from: An inspection is cleared at a branch's head commit where nothing but the closing records differs between the inspected commit and that head, and a round read every commit that changed anything else.
  to: An inspection is cleared at a branch's head commit as `docs/iadd.md` *The three states, as Owlery reads them* reads the state `cleared`, and a round read every commit of the branch's own that changed anything else.
```

The `to` at `frame/design.md:115` keeps the rule's wording as its one home once the `to` at `:175` cites it. The fix pass reruns the check's command and reads that none of the six notices above stands.

The fix pass of round 1 leaves this finding open. The `to`s it names are lines of `frame/design.md` `## Rule changes`, which only the orchestrator's fold writes, so the finding waits for that fold.

```iadd
verdict: fixed 85c47291
location: `agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md`
answer: the fold gives the merge rule one home, the `cleared` row of `docs/iadd.md` *The three states, as Owlery reads them* and its Korean twin, and the other `to`s of `docs/iadd.md`, `docs/architecture.md` and `docs/product.md` link it; the home's sentence holds round 1 finding 1's taken-back path.
```

## Confirmations

What matched: D1 answers the frame's histories in both readers, as the merge case pins them (`apps/desktop/test/pr-check.test.ts:886-939`, read). A base that brings another file or a line of `CLAUDE.md` keeps the inspection. A merge commit that edits `x` lapses it. A clean merge of two hunks into `shared.txt` lapses it. A `-s ours` merge over the base's change lapses it on the base's side. Same bytes and a commit with its revert keep it. The probe's P6, a `-X theirs` merge over a file both sides changed with a gate run after, kept the inspection in both readers (executed), which is the loss `frame/design.md` D5 and `frame/plan.md` A7 accept.

What matched: under the review chain, a commit of the branch's own after the inspection lapses it. In P1 the commit removed `x`, and in P2 it wrote `shared.txt`'s base line back. A round record and a gate run followed each. Both readers read the inspection as lapsed at `trail/rounds/round-2.md`, and the check exited 1 (executed). The round record is no closing record and the base does not hold it, so D2a and D1a name it.

What matched: `frame/questions.md` Q1's answer, that a base the daemon reads behind the check's base owes what a merge owed before. In P5 the branch merged `upstream`, one commit past `main`, with `-s ours`, and the daemon read `against` `main`. The daemon read `Review round 2 is owed`, and the check against `upstream` lapsed the inspection at `README.md` on the base's side. After round 2 and a gate run, both readers read the inspection as lapsed (executed).

What matched: the two readers keep one domain. `chain_check.py#since_cleared` leaves out `CLOSING_RECORDS` on the head's side and `under(path, item)` on the base's. `worktrees.ts#pathsSinceCleared` leaves out `own(path)` on the base's side, and its callers leave out `chain.ts#closingRecord` (`apps/desktop/src/daemon/inspection-state.ts:97`, `apps/desktop/src/daemon/chain.ts:601`). Both fall back to the whole tree comparison where git names no fork (read). After the merge with #52, `stepOwed` (`chain.ts:581-604`) reads #52's `frame` and `framed` steps after the route's line, and this work's inspection condition after the gate, as `frame/design.md` D6 states (read).

What matched: the resolution of `b4dc48b9` keeps both sides, as `trail/phases/phase-2.md` *The merge of the release branch that took #52* states. `git show --remerge-diff b4dc48b9` printed the conflicted hunks resolved to #52's `planning`, `reads` and `framed` beside this work's `clearedCommit`, `droppedSinceGate` and `sinceCleared`, and printed `NOTHING` with all four fields (executed). For `4fcff1d4` and `cfd81edb` it printed no resolution (executed).

What matched: `scripts/gate.mjs` cannot skip the suite where code changed since the run it reads (`scripts/gate.mjs:68-73`, `:150-178`, `:191-200`, read). The run applies only where HEAD holds its commit. The change is then `git diff <run>...HEAD`, which is `<run>..HEAD`, joined with every path the working tree changes or does not track. A code path that any commit after the run touches, a merge's resolution and a commit a merge brought among them, therefore stands in the change, and a change that is empty runs the suite. The repository's own records write the run line in the shape `RUN_LINE` reads, for example `run: fcbc24b6 against b03e865b` (executed: `cat agentory/threads/*/trail/gate.md`).

What matched: `gaps.md`'s row for the proofer, what the gate's fallback costs for a routing or a gate record written in another spelling. The fallback is the gate as it stood before this work. After a merge of the base, the nearest base's merge base with HEAD is the merged tip, so the change is the branch's own. A documents-only change then runs no suite over a tree whose code is the base's own (read: `scripts/gate.mjs:95-106`). The round finds no defect in the fallback: its cost is a run the base's own gate already made.

What matched: no commit of `origin/release/v0.3.0..HEAD` carries another work item's trailer. `git log origin/release/v0.3.0..HEAD --format='%(trailers:key=IADD-Routing,valueonly)'` printed this work item's id twelve times and `no work item` three times, on the three merges (executed).

What matched: `frame/design.md` G22 left `rule_changes.py#parse` unrun over the folded section, for the proofer. Run from `pr-check/skills/settle/scripts` over `frame/design.md` at the target, it read 24 `change` operations, no error and nothing unread. Each operation's `from` stood once in its file with runs of whitespace collapsed (executed).

What matched: the branch's diff against the merge base changes no file of `docs/`. `git diff --stat 76fef6bf HEAD` names `README.md`, `README.ko.md` and `pr-check/README.md` outside the code and the work item's directory, which *Scope* item 4 names (executed). So the policy root is left to the settle, as G14 states.

The repository's check run at the target printed eight notices of `to`s that repeat a passage of another file, weighed in finding 2. It printed no refusal but the three lines for the records owed later: no `round-N.md`, no `trail/gate.md` and no `inspection.md`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository's typecheck and the broad gate at the target, the first run of the changed `scripts/gate.mjs` on this branch's own records among them: `unverified` | `gaps.md` *Not verified*, the rows of phases 1 and 2 | the orchestrator, at the broad gate |
| The built-app files that read the inspection's state, which run under `test:app`: `unverified` | `gaps.md` *Not verified*, phase 1's second row | the orchestrator, at the broad gate |
| The check's answer in CI, where `owlery-inspection.yml` clones the check at `v0.2.2` and reads the pull request's merge ref: `unverified` | `frame/plan.md` *Operational impact* | the orchestrator, at the first pull request whose workflow clones the release that carries this fix |
| Whether `frame/design.md` D5's accepted loss stands against the core's row *No pull request without a cleared inspection*: a merge that takes the base's side whole of a file the branch changed keeps the inspection, and the pull request's change at that file leaves unread (probe P6). The frame grounds it in #454's first line, and this round does not overrule the ticket | `frame/design.md` D5, `frame/plan.md` A7 | the inspector, at its audit against the issue |
| The phases' `seen red` and mutation claims, which this round did not run again: `unverified` | `trail/phases/phase-1.md` *Seen red* and *Mutation*, `trail/phases/phase-2.md` *Seen red* and *Mutation* | the inspector |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_probe_454.test.ts` from `apps/desktop` of the clone, the file a copy of `test/pr-check.test.ts` with one `it.only` case, run once, output at `<scratchpad>/1795946109-a-base-merge-keeps-the-inspection/round-1/probe-454.json` | 1 passed, 31 skipped, 7.6 s. P1, an own commit removing `x` with round 2 and a gate after: daemon lapsed, check exit 1, both at `trail/rounds/round-2.md`. P2, an own commit writing `shared.txt`'s base line back, with the same steps after: the same answer. P3, a merge whose resolution writes `shared.txt` back to the base's lines, with a gate after: daemon `cleared`, check exit 0, no line. P4, a merge whose resolution removes `x`, with a gate after: daemon `cleared`, check exit 0, no line. P5a, a `-s ours` merge of `upstream` with the check against `upstream`: daemon lapsed with `Review round 2 is owed`, check lapsed on the base's side at `README.md`. P5b, after round 2 and a gate: both lapsed. P5c, the same head with the check against `main`: both lapsed at `round-2.md`. P6, a `-X theirs` merge over `shared.txt`, which both sides changed, with a gate after: daemon `cleared`, check exit 0 |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` in the worktree, before this record | exit 0. It printed that the pull request's state is unknown, so the check did not judge a ready pull request, and that it read the working tree. It printed eight notices of repeated `to` passages (finding 2), a `not read:` line for the pull request's body, and three lines for the records owed later: no `round-N.md`, no `trail/gate.md`, no `inspection.md` |
| `rule_changes.parse` over `frame/design.md` from `pr-check/skills/settle/scripts`, with a count of each `from` in its file | 24 operations, no error, nothing unread, each `from` found once |
