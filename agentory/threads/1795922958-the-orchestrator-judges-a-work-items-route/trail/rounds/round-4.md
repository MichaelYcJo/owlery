# Review round 4: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: 998059d3, fixes fa998e5d..998059d3
```

This round verifies round 3's fix pass. Round 3's target is `fa998e5d`, so the range starts there. It holds the orchestrator's folds `67645f8d` and `8c2bd0d3`, the crafter's commits `a388c536`, `d5bd08b9` and `985a96b9`, and the close blocks of `998059d3`. The range holds no merge (executed, `git log --merges fa998e5d..HEAD` printed nothing). `origin/release/v0.3.0` is `aced9df`, an ancestor of the target (executed, `git merge-base --is-ancestor`).

The round read these files whole at `998059d3`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-4.txt`, `gaps.md`, `trail/phases/phase-5.md` and `trail/rounds/round-3.md`. It read the headings and `target:` lines of `trail/phases/phase-1.md` to `phase-4.md`, `trail/rounds/round-1.md` and `round-2.md` for their coordinates, since the fix diff touches none of them. No `changelog.md`, `pr.md` or `pr.<lang>.md` stands at the target, so the round read none. No `agentory/parity.json` stands, so no legacy comparison applies. The fix diff changes no figure, so the round opened no shot.

The round carried these facts from round 3 and did not establish them again: that `daemon.ts#recordPicked` keeps a branch the person picked, that scenario 7's case and the refused start's case stay green under each mutant of `routeOnly` (round 3's *Probes*), and the merge's resolution, which the range does not touch. It re-ran round 3's executed evidence for findings 1 and 3: each new case shown red with its one guard removed, and phase 4's search (*Probes*).

The code of the fix diff is the two cases at `apps/desktop/test/daemon-work-items.test.ts:685` and `:700`, the docstring of `chain.ts#ROUTE_NOT_OWED_SAYS` (`chain.ts:185`), the comment at `daemon.ts:4082` and the docstring of `judgeRoute` (`daemon.ts:3885-3899`). No line of logic changed. `recordIssue` writes `issue.md` alone where a routing stands (`stage-records.ts:200`), so the picked branch of the second case keeps its own routing, as that case's name says.

## Findings

### 1. *Scope* item 6 says the judgment run after a creation runs the one stage and rests with `routeJudgedSays`, while the picked branch its fold names runs no stage and rests with `ROUTE_NOT_OWED_SAYS`

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:50`
evidence: read `frame/design.md:50`, `frame/design.md:151`, `apps/desktop/src/daemon/daemon.ts:4081-4087`, `apps/desktop/src/daemon/stage-records.ts:200`, `apps/desktop/test/daemon-work-items.test.ts:700-714`; executed `git grep -n -F -e "that one stage alone" -e "own routing holds no" -e "that one stage and rests" -e "runs only the judgment of the route" -- apps docs agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/rounds'`
regression: round-3#1
```

Why it matters: the orchestrator's fold `67645f8d` rewrote *Scope* item 6 for round 3's finding 1. Round 3's snippet gave that clause only the picked branch that holds no build yet. The fold also named "one whose own routing holds no block" among the branches where "the daemon runs that one stage alone, `Daemon#judgeRoute`, and no other". The next sentence then says "The chain then rests with `routeJudgedSays`", for every such branch. The code does otherwise for the branch the fold added. Where a routing stands, `recordIssue` writes `issue.md` alone (`stage-records.ts:200`). The routing keeps no `route` block, so `stepOwed` owes another step, and `runChain` rests with `ROUTE_NOT_OWED_SAYS` before any stage (`daemon.ts:4083`). The case at `daemon-work-items.test.ts:700` asserts `stages` equal to `[]` and that sentence. Where the records hold an open question, the run rests parked first (`daemon.ts:4081`). The frame names the sentence only in *Data & interfaces* *The words* (`frame/design.md:151`). The inspector reads *Scope* against the code, and would meet a branch that the frame's scope says runs a stage, while the code runs none.

The search printed `frame/design.md:50`, `chain.ts:185`, the case's name at `daemon-work-items.test.ts:700`, `docs/architecture.md:325` and `:337`, and `trail/phases/phase-5.md:18`, `:23` and `:34`. `chain.ts:185` and the case's name are right. `phase-5.md` is the phase's past, with its dated corrections. `docs/architecture.md:325` and `:337` speak of a routing that holds the block, which that paragraph opens with, and a picked branch's own routing is not one, so they stand. The snippet covers `frame/design.md:50` alone. A search on these words is a sample: a statement of the same fact in other words escapes it.

```md
<!-- frame/design.md:50, Scope item 6, from "Right after a creation" through "(*Data & interfaces*)." -->
Right after a creation from an issue whose route is left to the orchestrator commits its records, the daemon runs that one stage alone, `Daemon#judgeRoute`, and no other: where the person picked a branch that holds a build, a run of the chain would owe a round or the gate, which no person started, and where the branch holds no build yet, a round on records alone. The chain then rests with `routeJudgedSays` (*Data & interfaces*). Where the person picked a branch whose own routing stands with no block, the creation keeps that routing, which owes no judgment, so the run runs no stage and rests with `ROUTE_NOT_OWED_SAYS`. Where the records hold an open question, the run rests parked first, as every run of the chain does.
```

```iadd
verdict: fixed 345c9131
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:50`
answer: the orchestrator writes the record's paste-ready Scope 6 into `frame/design.md:50`: a picked branch whose own routing stands with no block keeps that routing, owes no judgment, runs no stage and rests with `ROUTE_NOT_OWED_SAYS`, as `daemon.ts:4083` and the case at `daemon-work-items.test.ts:700` hold.
```

### 2. The fold of `frame/plan.md:51` left a fragment of the old sentence, and its odd backtick breaks the code spans of the rest of the paragraph

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:51`
evidence: read `frame/plan.md:51`; executed `git show 67645f8d -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md`, and `sed -n 51p .../frame/plan.md | tr -cd` with a backtick, piped to `wc -c`, which printed 13
regression: round-3#3
```

Why it matters: round 3's snippet gave the second sentence as "The lines of `frame/keep-4.txt` are the kinds `frame/design.md` *Kept lines* gives." The fold `67645f8d` wrote "... the kinds `frame/design.md` *Kept lines* gives.md` *Kept lines*." The words "`.md` *Kept lines*" are left over from the old sentence. The line now holds 13 backticks, so one code span opens and never closes. In the rendered plan the spans after it pair the wrong way. The text from that backtick to the next one reads as code, `keep-4.txt` and `skills/verify/SKILL.md` read as plain words, and the last backtick stands alone. That sentence tells the builder where #372's lines go, and a builder or the inspector reads the paragraph rendered.

```md
<!-- frame/plan.md:51, the second sentence -->
The lines of `frame/keep-4.txt` are the kinds `frame/design.md` *Kept lines* gives.
```

```iadd
verdict: fixed 345c9131
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:51`
answer: the fragment "`.md` *Kept lines*." is gone, and the line's backticks pair again.
```

### 3. Fix pass 3 read only the lines of its commits, the account says so, and `gaps.md` *Not done* holds nothing of it, while what it left unread held finding 1

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:23`
evidence: read `trail/rounds/round-3.md:177`, `gaps.md:23-26`; executed `git diff fa998e5d..HEAD -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md`, which removes one *Not done* item and adds none
regression: round-3
```

Why it matters: the account of the pass's read stands in the close of round 3's finding 3 (`round-3.md:177`). It says `agentic range` wrote 5947 lines from `fa998e5d` to `985a96b9`, and "The pass read the lines its commits added and removed, not the 5947 lines whole." The plugin's `skills/implement/SKILL.md` *Before the builder closes a phase or a fix pass* asks the builder to read that file to its last line, and the work item's `frame/design.md` and `frame/plan.md` whole. It also says that what the builder did not finish goes to `gaps.md` `## Not done` with why. The pass's own diff of `gaps.md` takes one *Not done* item out and adds none, so nothing in the memo says its read was not whole. Phases 2 to 4 recorded the same kind of read in *Not done* (`gaps.md:26`). The range of 5947 lines holds `67645f8d`, the fold of `frame/design.md:50`. A read of `frame/design.md` whole against HEAD meets the sentence of finding 1, and the account names it nowhere. This is a finding on the method, not on an instance: the pass fixed what round 3 listed, and its read missed a statement that HEAD contradicts.

```md
<!-- gaps.md, ## Not done, an item after the last one -->
- **Fix pass 3: the read of the range was not whole.** `agentic range` wrote 5947 lines from `fa998e5d` to `985a96b9`. The pass read the lines its commits added and removed, and not the code and records around the hunks that the range widens to, nor `frame/design.md` and `frame/plan.md` whole. Round 4's finding 1 stood in what it did not read.
```

```iadd
verdict: fixed 345c9131
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md`
answer: the orchestrator adds the record's item to `gaps.md` *Not done*: fix pass 3 read its commits' lines and not the range whole, and round 4's finding 1 stood in what it did not read.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: both arms of `routeOnly` hold a case. In a `git clone --no-local` at `998059d3`, with only `|| routeOnly` taken out of `daemon.ts:4087`, the case at `daemon-work-items.test.ts:685` failed on its `says` line ("expected 'The records owe no judgment of the ro…' to be 'The orchestrator judged the route: th…'"), and the case at `:700` passed. With only the guard at `daemon.ts:4083` taken out, the case at `:700` failed on its `stages` line ("expected [ …(5) ] to deeply equal []"), and the case at `:685` passed. Each case fails on the line that names its own guard, so neither is held by the other guard. At the target the file passed, 131 cases. Executed (*Probes*). The docstring of `ROUTE_NOT_OWED_SAYS` (`chain.ts:185`), the comment at `daemon.ts:4082` and the docstring of `judgeRoute` (`daemon.ts:3885-3899`) say that a picked branch reaches both rests, which the cases show. `gaps.md` no longer says that only a race reaches the guard. `phase-5.md:23` and `:34` carry dated corrections under the lines round 3 named. Read. Finding 1 of this round stands on the fold of `frame/design.md:50`, which the same close names.

```iadd
confirms: round-3#2
```
What holds: `docs/architecture.md:325` says the daemon judges the route right after a creation from an issue left to the orchestrator, through `Daemon#judgeRoute`, and otherwise at the chain's start. Its `check:` line names `daemon-work-items.test.ts`. `docs/architecture.md:337` says nothing in the window starts the chain's rounds, and that such a creation runs only the judgment. `docs/architecture.ko.md:325` and `:337` say the same. Read, both editions, against `daemon.ts:1227` and `daemon.ts:3900-3915`. `node scripts/documents-check.mjs` printed "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 (executed).

```iadd
confirms: round-3#3
```
What holds: phase 4's search of `frame/plan.md:48`, run from the worktree's top at `998059d3`, printed nothing, and `diff` exited 0 (executed). `frame/keep-4.txt` holds the line of `chain.ts#ROUTE_NOT_OWED_SAYS` and the line of the case at `daemon-work-items.test.ts:714`, in the order `LC_ALL=C sort` gives. *Kept lines* (`frame/design.md:75`) names both. `frame/plan.md:51` states no count. Read. Finding 2 of this round stands on the same line's leftover words.

What matched: `frame/plan.md` *Judgments of the run* row 79 answers round 3's *Not judged* row on a judgment run that `whyNoChain` refuses: the chain stops with the refusal's sentence, and the next start owes the judgment again. The code does that (`daemon.ts:3900-3915`). Read.

What matched: each new case covers what no other case of its group covers. Round 3's probe showed scenario 7's case and the refused start's case green under each mutant, and this round's mutants failed each new case alone. Executed, and carried from round 3 for the older cases.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole app and the broad gate after the fix pass, `unverified`. The round ran `daemon-work-items.test.ts` alone, and no typecheck | `agentory/config.json` | the orchestrator, at the broad gate |
| The built-app batch after a fix pass that changed `daemon.ts`, from which the built app is built, though only in comments. Not run | `apps/desktop/test/screenshots.test.ts` | the orchestrator, at the built-app batch or the broad gate |
| Carried from rounds 1 to 3: `frame/questions.md` Q1 stands `open`. Its measurement was owed after phase 4 and before the first review round | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator |
| A judgment run on a picked branch whose records hold an open question rests parked (`daemon.ts:4081`), before the guard of `routeOnly`. The person's answers then start `resumeChain` (`daemon.ts:1583`), which calls `beginChain` without `routeOnly` (`daemon.ts:3931`), so the run goes on to the rounds, the gate and the inspection. The window shows such a chain as waiting for the answers. Whether answers on a work item the person only created should start its rounds is the frame's to say. So is whether `docs/architecture.md:337` "Nothing in the window starts its rounds" holds then. Read, not probed. The code is phase 5's, outside this fix diff | `apps/desktop/src/daemon/daemon.ts:4081` | the orchestrator, with the framer where it judges otherwise |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the worktree into `<scratch>/round-4/clone`, checked out at `998059d3`, with the worktree's two `node_modules` linked in | the clone stands at `998059d`; each source edit below was reverted with `git checkout --` before the next |
| `test-in-electron.mjs test/daemon-work-items.test.ts`, in the clone's `apps/desktop` at the target | 131 passed, exit 0 |
| `test-in-electron.mjs test/daemon-work-items.test.ts -t 'picked branch'`, with `\|\| routeOnly` taken out of `daemon.ts:4087` | the case at `:685` failed on its `says` line, the case at `:700` passed; exit 1 |
| The same, with only the guard at `daemon.ts:4083` taken out | the case at `:700` failed on its `stages` line, the case at `:685` passed; exit 1 |
| Phase 4's search of `frame/plan.md:48`, from the worktree's top at the target | no output, exit 0 |
| `node scripts/documents-check.mjs`, from the worktree's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top with this record written | exit 0. It names this record's three findings as open, with no close block. It says that git carries no `trail/gate.md` and no `inspection.md` yet. It judges no ready pull request, since `gh pr view` found none for the branch, and it printed no notice at a line of a `frame/design.md`. The `__pycache__` folders it left under `pr-check/lib/` and `pr-check/skills/settle/scripts/` were removed |
