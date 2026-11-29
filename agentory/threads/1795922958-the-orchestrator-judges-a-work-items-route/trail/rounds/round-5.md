# Review round 5: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: a4f57dc4, fixes 998059d3..a4f57dc4
```

This round verifies what followed round 4's target, `998059d3`. The range holds the orchestrator's records of round 4 and its close (`2934e5f5`, `345c9131`, `dd0541ba`), the gate record `0505f183`, the changelog and the pull request part `a572271a`, the inspection `cc697cc3`, the crafter's code fix `49517647` and the orchestrator's records fix `a4f57dc4`. The range holds no merge (executed, `git log --merges 998059d3..HEAD` printed nothing), and `origin/release/v0.3.0`, at `aced9dfb`, is an ancestor of the target (executed, `git merge-base --is-ancestor`). Before `49517647` the range changes no path under `apps/` (executed, `git diff --name-only 998059d3 49517647~1 -- apps` printed nothing), so the code this round reviews is `49517647` alone.

The round read these files whole at `a4f57dc4`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `inspection.md`, `trail/gate.md` and `trail/rounds/round-4.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. It read the earlier rounds and the phase records for their coordinates only, since the range changes none of them but `round-4.md`. No `agentory/parity.json` stands, so no legacy comparison applies. The range changes no figure, and the four shots are the same files as at `fa998e5d` (executed, `git diff --stat fa998e5d HEAD -- .../screenshots` printed nothing), so the round opened none.

The inspection is the account this round checks for grounds 1, 2 and 4. Its ground 3 is the account `49517647`'s message repeats. The round carried, without establishing them again: round 4's probes of the two `routeOnly` guards (`daemon.ts:4083`, `:4087`), the inspection's re-runs of `chain.ts:1249`, `withRouteJudgment` and `recordRouteJudgment`'s in-turn check, and the merge's resolution, which the range does not touch. The range changes none of that code.

## Findings

### 1. `frame/plan.md:53`, `frame/questions.md:16` and `gaps.md:17` still owe Q1's measurement before the first review round, while the fix's new row and `pr.md:1` move it after the merge

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:53`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:17`
evidence: read `frame/plan.md:53`, `frame/plan.md:82`, `frame/questions.md:16`, `gaps.md:17`, `pr.md:1`, `frame/design.md:93`, `inspection.md:34`; executed `git grep -n -F -e 'before the first review round' -e 'after the last phase' -e 'stays open' -e 'after the merge' -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/rounds' ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/inspection.md'`
regression: round-4
```

Why it matters: the inspection's ground 2 named three places that held *Done when* 5 open: `frame/questions.md:16` Q1 stands `open`, `gaps.md:17` leaves it to the orchestrator, and `frame/plan.md:53` orders it before the first review round. `a4f57dc4` took the decision the inspection left open. Its new row `frame/plan.md:82` says the pull request closes no issue and "#51 stays open for *Done when* 5 ... The run spends the person's usage and stands after the merge". `pr.md:1` says the measurement "waits for that run after the merge". The fix rewrote none of the three places. `frame/plan.md:53` still says "After phase 4, the orchestrator answers `frame/questions.md` Q1 ... before the first review round." Q1's *Who can answer* cell still reads "after phase 4 and before the first review round". `gaps.md:17` still names "the orchestrator, after phase 4 and before the first review round, as the row says". The frame's *User scenarios* row 13 says "a measurement after the last phase" (`frame/design.md:93`), which both moments meet. The fix wrote the new moment beside the old one and left both, so the inspector who reads the records next meets two moments for one measurement. The plan's own sentence still orders a step the run did not take. Contract rule 19 asks a change to rewrite in place the text it amends.

The search printed `frame/design.md:93`, `frame/plan.md:53`, `frame/plan.md:82`, `frame/questions.md:16`, `gaps.md:17`, `pr.md:1` and `trail/phases/phase-5.md:5`. `frame/design.md:93` stands, as above. `phase-5.md:5` is the phase's own past and names the merge of the base. `frame/plan.md:82` and `pr.md:1` are the new decision. The snippet covers the other three. A search on these words is a sample: a statement of the same moment in other words escapes it.

`pr.md:1` also says "#51 stays open until it is made". That predicts the state of an issue after later acts. One of those acts is the release's merge into `main`, which `docs/roadmap.md` *Releases and the tracker* says "closes the release's issues", and it makes no commit on this branch. Contract rule 19 holds such a sentence to what the work item decided. The snippet gives that wording too.

```md
<!-- frame/plan.md:53, the sentence whole -->
After phase 4, the orchestrator was to answer `frame/questions.md` Q1, the measurement of *User scenarios* row 13, before the first review round. The run left it for after the merge (*Judgments of the run*, the row on the pull request's part of #51).

<!-- frame/questions.md:16, Q1's "Who can answer" cell -->
a measurement, by the orchestrator, after the pull request merges (`frame/plan.md` *Judgments of the run*, the row on the pull request's part of #51)

<!-- gaps.md:17, the row's "Who must answer" cell -->
the orchestrator, after the pull request merges, as `frame/plan.md` *Judgments of the run* decides; this pull request closes no issue for it

<!-- pr.md:1 -->
Part of #51. This pull request closes no issue: its *Done when* 5, two judgments made with a real login on a small issue and a large one, is measured after the merge (`frame/questions.md` Q1).
```

The fix sets beside the frame: *User scenarios* row 13 asks for the measurement after the last phase, and `frame/plan.md:53` set it before the first round. The fix moved it after the merge in one new row and in `pr.md:1`. The defect came from adding the decision as a new row without rewriting the sentences that stated the old one.

```iadd
verdict: fixed 2b18fbe7
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:53`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:17`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/pr.md:1`
answer: the orchestrator writes the record's four lines in place: Q1 is measured after the merge, in every record that names its time, and `pr.md` says the pull request closes no issue, with no word on a state outside the branch.
```

### 2. `changelog.md:5` sets review only apart from the routes outside IADD and gives only review only to the person, while `docs/iadd.md:71` counts review alone among the routes outside IADD and both are the person's

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/changelog.md:5`
evidence: read `changelog.md:5`, `docs/iadd.md:68`, `docs/iadd.md:71`, `apps/desktop/src/renderer/view.ts:3768-3769`, `apps/desktop/src/daemon/chain.ts:1249`, `frame/design.md:9`; executed `git grep -n -F -e 'review only' -e 'outside IADD' -e 'Review only' -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/rounds' ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/inspection.md' docs/iadd.md apps/desktop/role-bundle/agents/orchestrator.md`
regression: round-4
```

Why it matters: the inspection's ground 1 refused "the whole chain, inspection only, or review only" at `changelog.md:5`. `a4f57dc4` now writes: "the whole Owl Chain or inspection only. A route outside IADD is refused, and so is review only, which stays the person's." The first half now holds: `chain.ts:1249` takes `whole` and `inspection` alone. The second sentence states two things the policy contradicts. First, "and so is review only" sets review only apart from "a route outside IADD". `docs/iadd.md:71` reads "A route outside IADD, the review alone or the direct route, is never the orchestrator's choice", and issue #51's re-triage says the same (`frame/design.md:9`). Second, "which stays the person's" attaches to review only alone. The direct route, "Direct, no records" in the form (`view.ts:3769`), is the person's too, and the sentence leaves the reader to infer that it is refused outright. The release's note is built from this fragment (`docs/roadmap.md` *Releases and the tracker*), so a person reads it as the release's account of which routes they keep.

The search printed `changelog.md:5`, `frame/design.md:53`, `:84` and `:168`, two lines of `frame/keep-4.txt`, `docs/iadd.md:68` and `docs/iadd.md:71`. The frame's lines and `docs/iadd.md` agree with the policy. The lines of `keep-4.txt` are #372's records, kept as *Kept lines* says. The snippet covers `changelog.md:5` alone. A search on these words is a sample.

```md
<!-- changelog.md:5, the bullet's last two sentences -->
the orchestrator judges the route before the first stage it changes: the whole Owl Chain or inspection only. It never chooses a route outside IADD, review only or the direct route, which stay the person's.
```

The fix sets beside the frame: *Scope* item 4 refuses review alone and the direct route as the orchestrator's answer, and *Grounding* row 1 calls both a route that leaves IADD. The fix named review only as refused beside the routes outside IADD instead of as one of them.

```iadd
verdict: fixed 2b18fbe7
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/changelog.md:5`
answer: the orchestrator writes the record's sentence: the orchestrator never chooses a route outside IADD, review only or the direct route, which stay the person's.
```

## Confirmations

```iadd
confirms: round-4#1
```
What holds: `frame/design.md:50` reads as round 4's snippet. A picked branch whose own routing stands with no block keeps that routing, runs no stage and rests with `ROUTE_NOT_OWED_SAYS`, and a run whose records hold an open question rests parked first. Read at `a4f57dc4`, against `daemon.ts:4081-4087`, which the range does not change.

```iadd
confirms: round-4#2
```
What holds: `frame/plan.md:51` holds 12 backticks (executed, `sed -n 51p .../frame/plan.md | tr -cd` with a backtick, piped to `wc -c`), and it no longer holds the fragment "`.md` *Kept lines*." Read.

```iadd
confirms: round-4#3
```
What holds: `gaps.md:29` holds round 4's item word for word. Fix pass 3 read its commits' lines and not the range whole, and round 4's finding 1 stood in what it did not read. `git diff 998059d3..HEAD -- .../gaps.md` adds rows and items and removes none (executed).

What matched: the inspection's ground 3, which `49517647` fixes. `protocol.ts#Unread` gains `file?: "routing.md"`. `Daemon#routeUnreadOf` sends each refused `route` block with `file: ROUTING_FILE` and the reader's reason without the old `routing.md: ` prefix (`daemon.ts:897`). `view.ts#unreadLines` words a line as "Line N of <file> was not read: ...", with `decisions.md` where `file` is absent (`view.ts:481`). The record's own lines are rebuilt as `{ line, why }` before the routing's are appended (`daemon.ts:958`), so no line of `decisions.md` carries a `file`. The view's docstring (`view.ts:470-479`) and `Unread`'s (`protocol.ts:237`) say so, and `daemon.ts:888` names `file`. `unreadLines` is the one renderer of the field (`src/renderer/shared.ts:408`), and no code under `src` reads a reason for the old prefix (executed, `git grep -n -E 'routing\.md: ' -- src scripts test` from `apps/desktop` printed nothing). Executed in the clone: with only `file ?? "decisions.md"` made to give `decisions.md` for every line, the new case at `view.test.ts:1325` failed at its second line, received "Line 24 of decisions.md was not read: ...". With only `file: ROUTING_FILE` taken out of `daemon.ts:897`, the case at `daemon-inbox.test.ts:1381` failed on the missing `"file": "routing.md"`. At the target, `view.test.ts` passed 652 cases and `daemon-inbox.test.ts` 109. Each case fails on the line of its own guard, so the crafter's account that the new case was seen red holds.

`Daemon#routeUnreadOf` still declares its return as `{ line: number; why: string }[]` (`daemon.ts:889`), so the type checker does not hold the `file` it now sends against `Unread.file`. The case at `daemon-inbox.test.ts:1381` holds the value, and the release ships it right, so this round opens no finding for it.

What matched: the inspection's ground 4. `frame/plan.md:80` now cites #55's own row, which stands at `529ead61` on #55's branch (executed, `git show 529ead61`): "The build carries #51's judgment alone through a resume ... the person's answer resumes that judgment alone (`routeOnly`)". #55's `frame/design.md` *Removes* takes out `Daemon#park` (read, `git show 529ead61:.../frame/design.md`, line 328). The row states it of a named commit, which contract rule 19 lets stand. The grounds cell's "#55's frame removes the park this path stands on" names no commit. The judgment cell's `529ead61` holds that frame, so a reader can read it there.

What matched: the inspection's ground 2, as the pull request's claim. `pr.md:1` no longer closes #51. The first four quotes of `pr.md` match *Scope* items 1, 3, 6 and 12 word for word. Read. Finding 1 stands on the records the decision did not reach.

What matched: `changelog.md:6` to `:10` against the code and the frame. The judgment reads the directory, `issue.md`, the branch's change and the ledger. A judgment made before a build is made again, the record is written once for both chains, a creation from an issue runs the judgment alone, the view shows "Route", and `Review` and `Inspection` are the only rows rewritten. Read against `frame/design.md` *Scope* 3 to 7 and 12, and carried from the inspection's re-runs for the last. `changelog.md:8`'s "no round, gate or inspection that no person started" leaves out the parked path of `frame/plan.md:80`, where a person's answer resumes the whole chain. The plan's row leaves that path to #55, so this round reads the sentence against that row and opens nothing.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole app and the broad gate after `49517647`, which changes `daemon.ts`, `view.ts` and `shared/protocol.ts`, `unverified`. `trail/gate.md` names `dd0541ba`, and a commit that changes code follows it, so the gate is owed again before the next inspection. The round ran `view.test.ts` and `daemon-inbox.test.ts` alone, and no typecheck | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/gate.md` | the orchestrator, at the broad gate |
| The built-app batch after a change to `daemon.ts` and the renderer, from which the built app is built. `decisions-and-questions.test.ts` pins the unread lines of `decisions.md` in the built app. Not run | `apps/desktop/test/decisions-and-questions.test.ts` | the orchestrator, at the built-app batch or the broad gate |
| Whether the decision of `frame/plan.md:82`, that #51 stays open for *Done when* 5 after this pull request merges, is one that `docs/roadmap.md` *Releases and the tracker* puts into the issue's body: "A decision that shapes an open issue goes into that issue's body, as a section with its date". #51's body holds no section dated 2026-11-29 (executed, `gh issue view 51 --json body`, read only). After the settle removes this work item's records, the body is where the owed measurement would stand | issue #51 | the orchestrator |
| `frame/questions.md` Q1 stands `open`, carried from rounds 1 to 4. Finding 1 is about where the records say it is measured, and not about the measurement | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator, after the merge |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the worktree into `<scratch>/round-5/clone`, checked out at `a4f57dc4`, with the worktree's two `node_modules` linked in | the clone stands at `a4f57dc`. Each edit below was reverted with `git checkout --` before the next |
| `test-in-electron.mjs test/view.test.ts`, in the clone's `apps/desktop` at the target | 652 passed, exit 0 |
| `test-in-electron.mjs test/view.test.ts -t 'names a \`route\` block of the routing'`, with `view.ts:481` made to give `decisions.md` whatever `file` holds | the case failed at `view.test.ts:1327`, received "Line 24 of decisions.md was not read: ..."; exit 1 |
| `test-in-electron.mjs test/daemon-inbox.test.ts -t 'with \`file\` naming \`routing.md\`'`, with `file: ROUTING_FILE` taken out of `daemon.ts:897` | the case failed at `daemon-inbox.test.ts:1389`, its diff the missing `"file": "routing.md"`; exit 1 |
| `test-in-electron.mjs test/daemon-inbox.test.ts`, in the clone at the target | 109 passed, exit 0 |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top with this record written | exit 0. It names this record's two findings as open, with no close block. It says the newest gate run and the inspection are behind HEAD, since `49517647` touches `daemon.ts`, and that the inspection's verdict reads `withheld`. It judges no ready pull request, since `gh pr view` found none for the branch, and it printed no notice at a line of a `frame/design.md`. The `__pycache__` folders it left under `pr-check/lib/` and `pr-check/skills/settle/scripts/` were removed. The plugin's own check, run with `--root` on the worktree, printed the same, exit 0 |
