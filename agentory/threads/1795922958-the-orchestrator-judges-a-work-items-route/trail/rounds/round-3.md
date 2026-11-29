# Review round 3: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: fa998e5d, fixes fb5def9f..fa998e5d
```

This round reads three things together, as `frame/plan.md` *Judgments of the run* rows 7 and 8 decided: round 2's fix pass (`b9bc0c59`, `d4a1fd29`, `3fd10c2a`, closed by `c9a4abef`), the merge `dc73f2eb` of `release/v0.3.0` that brought #50 (`aced9dfb`, PR #439), and phase 5 (`81088844`, `1092ee1c`, `86513510`, `9ae5ec92`), with the orchestrator's fold `fa998e5d`. Round 2's target is `fb5def9f`, so the range starts there.

The range holds a merge of the base. The code the round reviewed is what the branch's own commits changed, which `git log --no-merges -p fb5def9f..fa998e5d ^origin/release/v0.3.0` prints, and what the merge's resolution changed, which `git show --remerge-diff --format= dc73f2eb` prints at its seven conflicts. The round reviewed none of #50's own text. It held this work item's diff and records against the tree as merged. `origin/release/v0.3.0` is `aced9dfb`, an ancestor of the target (executed, `git merge-base --is-ancestor`).

The round read these files whole at `fa998e5d`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-4.txt`, `gaps.md`, `trail/phases/phase-5.md`, and `trail/rounds/round-2.md`. It read `trail/phases/phase-1.md` to `phase-4.md` and `trail/rounds/round-1.md` for their coordinates. No `changelog.md`, `pr.md` or `pr.<lang>.md` stands at the target, so the round read none. No `agentory/parity.json` stands, so no legacy comparison applies. It opened the four shots under `screenshots/`, and the view's shot in Night watch's dark appearance shows the facts "Issue" first and "Route" after "Base", as `docs/design.md:474` and `view.ts:2151-2164` say.

The round carried these facts as coordinates from round 2 and did not establish them again: where the step `route` stands in `chain.ts#stepOwed`, and the reading of `built` through `worktrees.ts#pathsSinceFork`. It ran round 2's probe of finding 2 again (*Probes*).

**The merge.** Each of the seven resolutions keeps both works' facts. `chain.ts` imports #50's `ISSUE_FILE` beside this work's `ROUTE_ANSWER_BLOCK`, `ROUTE_BLOCK` and `assemble`. `routingText` for `left` keeps #50's `picked` and this work's `LEFT_SAYS`, and `86513510` set the issue's sentence last in the prose, which #50's case reads. `daemon.ts` keeps `recordIssue` and #50's `issue` in `readRecord`'s read, beside `recordRouteJudgment`, `routeStage` and `routeUnreadOf`. `readRecord`'s docstring holds #50's sentence on `issue.md` and then round 2's sentence on the `route` blocks. `view.ts#viewFacts` gives "Issue" first and "Route" after "Base", and its docstring says both. `view.test.ts` keeps the cases of both works. `screenshots.test.ts` commits #50's `issue.md` with this work's judged routing, and waits for both the issue's fact and the judgment's grounds before the shot. The settle anchors of #50's `frame/design.md` *Rule changes* each still stand in `docs/` (executed: each `from:` line searched with `grep -rqF` over `docs`, all found). So do those of the other three work items under `agentory/threads/`.

**#372's delegated merge.** The orchestrator's judgment cannot give a merge the person did not choose. `chain.ts#mergeOwed` owes a merge only where `chosen` holds (`chain.ts:285`), and `Daemon#mergeRead` reads `chosen` from `StoredWorkItem.route.destination` (`daemon.ts:5194`). `RepositoryStore#addWorkItem` writes that value once, at the creation (`repositories.ts:42`, `repositories.ts:417`), and nothing in this work writes it. The judgment writes only the `Review` and `Inspection` rows and the block (`decision-record.ts:438-455`, `withRow` at `decision-record.ts:413-422`). The `Merge` row a routing holds is not among them. The case `chain.test.ts:1033` judges a routing of `left` and `merge` and asserts every other line unchanged, the `Merge` row among them, and it passed (*Probes*). A judgment of the inspection alone lets a merge the person chose follow a cleared inspection with no review round. The person delegated that choice with "Leave it to the orchestrator", and `mergeOwed` still asks for a cleared inspection and every check passed at the head.

**`routeOnly`.** The round judged whether `routeOnly` is needed, as asked. It is needed, in both of its arms. A creation from an issue can check out a branch the person picked (`daemon.ts#recordPicked`, "A branch the person picked that was theirs stays"). Such a branch can hold a build, or a routing of its own with no `route` block. In the probe, a creation from an issue with "Leave it to the orchestrator" on a picked branch that holds a build runs the judgment, rests, and runs no other stage. With both arms of `routeOnly` taken out, the same creation ran the broad gate and an inspection that no person started. A picked branch whose routing stands with no block ran round 1, a fix pass, round 2, the gate and an inspection. The phase record says the surviving mutant is redundant because a creation from an issue holds no build. That is false, and no case holds either arm (finding 1).

`frame/plan.md` *Judgments of the run* row 6 answered round 2's question of whether `routeUnreadOf` reads the worktree or the head. The routing is read as the worktree holds it, as the view reads `decisions.md`'s refusals. The round takes that as answered.

Of the closing memo, `9ae5ec92` takes two items out of *Not done*. These are prose items of what was left undone, not rows of `## Not verified`. Each stopped being true when phase 5 built what it named: the block in an issue's routing and `Daemon#judgeRoute`. So neither removal is a finding. The diff of `gaps.md` adds two `## Not verified` rows for phase 5, each naming the orchestrator, and removes no row of that table (read, `git show 9ae5ec92 -- .../gaps.md`).

## Findings

### 1. Both arms of `routeOnly` are reachable through a picked branch and no case holds either, while the records say one is redundant and the other needs a race

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:4079-4084`, `apps/desktop/src/daemon/daemon.ts:3886-3897`, `apps/desktop/src/daemon/chain.ts:185`, `apps/desktop/test/daemon-work-items.test.ts:674`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:27`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/phases/phase-5.md:32`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:50`
evidence: executed, in a `git clone --no-local` at `fa998e5d` under `<scratch>/round-3/clone`, `test-in-electron.mjs test/test_tmp_route_only.test.ts -t PROBE`: at the target both probes pass; with `|| routeOnly` taken out of `daemon.ts:4084`, the built branch's run rests with "The records owe no judgment of the route, so the chain ran no stage."; with the guard of `daemon.ts:4080` also taken out, its stages are route, gate and inspection; with only the guard of `daemon.ts:4080` taken out, the branch whose routing stands runs round 1, a fix pass, round 2, the gate and an inspection; scenario 7's case and the refused start's case stayed green under every mutant. Executed `git grep -n -F -e "holds no build yet" -e "block away" -e "holds no build, so" -- apps agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route docs`. Read `daemon.ts:2531-2560`.
```

Why it matters: `Daemon#judgeRoute` runs right after a creation from an issue whose route is left to the orchestrator. Its run must stop after the one stage. Otherwise a creation in the window starts the review rounds, the broad gate and the inspection, and no person started them. *Scope* item 6 says "the daemon runs that one stage alone, `Daemon#judgeRoute`, and no other". Two guards hold that. `daemon.ts:4080` rests the run where the records owe anything but `route`. `daemon.ts:4084` rests it after the judgment where the branch holds a build, with the judgment's own sentence.

The records say these guards cover no reachable path, or one that only a race reaches. `trail/phases/phase-5.md:32` says the mutant without `routeOnly` survived because "A creation from an issue holds no build, so the rest for nothing built holds there too". `gaps.md:27` says the guard of `daemon.ts:4080` is met only "where a person's edit takes the routing's block away between a creation from an issue and the run that follows it", and that "a case would have to commit that edit inside the queue". `chain.ts:185` and the comment at `daemon.ts:4079` give the same edit as the case. The docstring of `judgeRoute` (`daemon.ts:3886-3897`) and *Scope* item 6 (`frame/design.md:50`) say the run "runs no round, since the branch holds no build yet".

A creation from an issue can check out a branch the person picked (`daemon.ts#recordPicked`, `daemon.ts:2531-2560`, whose docstring says "A branch the person picked that was theirs stays"). Such a branch can hold a build, and then `step.built` is true when the run reads its standing. A picked branch can also hold a routing of its own with no `route` block. Then `recordIssue` writes `issue.md` alone (`daemon-work-items.test.ts:779`), and the records owe round 1 or the gate. Both paths come from the form, with no race. The probes reached both. Under the mutants they ran stages no person started, and the two cases phase 5 added stayed green.

The arm `|| routeOnly` is not redundant. Without it, the guard at `daemon.ts:4080` still stops the loop's next turn. The line then says "The records owe no judgment of the route, so the chain ran no stage." after a judgment stage ran, which is false. Taking `routeOnly` away whole lets a creation run the chain, as the probe showed. So `routeOnly` stays. The fix is two cases that hold each arm, and the sentences that say the paths cannot be reached are corrected.

The grep printed the statements the snippet covers: `frame/design.md:50`, `gaps.md:27`, `trail/phases/phase-5.md:22`, `trail/phases/phase-5.md:32`, `chain.ts:185` and `daemon.ts:4079`. It also printed `chain.ts:1296`, which states the words of `routeJudgedSays` and is right. `phase-5.md:22` gives the edit only as "This happens where", and the fix pass owes it the picked branch as well. The `judgeRoute` docstring spans lines, so the grep missed it, and the snippet names it too. A search on these words is a sample: a statement of the same fact in other words escapes it.

The cases, in `apps/desktop/test/daemon-work-items.test.ts` after the case at line 674. They use the file's `picking`, `create`, `roles`, `judges` and `routingText`:

```ts
  it("judges the route alone after a creation from an issue on a picked branch that holds a build, and rests with the judgment's sentence and no stage after it (*Scope* item 6)", async () => {
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: The issue names one heading's words.\n```\n" : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    git(repo, "switch", "--quiet", "-c", "built", "main");
    writeFileSync(join(repo, "feature.txt"), "A greeting\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: a greeting");
    git(repo, "switch", "--quiet", "main");
    c.send(create(repo, 1, { title: "Built", branch: "built", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const ended = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain !== null && item.chain !== undefined && item.chain.state !== "running"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(ended?.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
    expect(ended?.says).toBe("The orchestrator judged the route: the inspection alone.");
  });

  it("runs no stage after a creation from an issue left to the orchestrator on a picked branch whose own routing holds no `route` block, and rests saying that no judgment is owed", async () => {
    const { repo, c } = await picking(true, { roleAdapter: roles({}) }, { "Record language": "English", "Broad gate": "true" });
    git(repo, "switch", "--quiet", "-c", "declared", "main");
    const directory = join(repo, "agentory", "threads", "1-declared");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "routing.md"), routingText("1-declared", "declared", "2026-11-29"));
    writeFileSync(join(repo, "feature.txt"), "A greeting\n");
    git(repo, "add", "agentory", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: declared, with a greeting");
    git(repo, "switch", "--quiet", "main");
    c.send(create(repo, 1, { title: "Declared", branch: "declared", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const ended = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain !== null && item.chain !== undefined && item.chain.state !== "running"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(ended?.stages).toEqual([]);
    expect(ended?.says).toBe("The records owe no judgment of the route, so the chain ran no stage.");
  });
```

The probes showed each case red with its one guard taken out. The first failed on the `says` line when `|| routeOnly` was gone. The second failed on the `stages` line when the guard at `daemon.ts:4080` was gone.

The sentences, rewritten in place:

```ts
// chain.ts:185
/** The sentence of a chain run for the judgment of the route alone (`Daemon#judgeRoute`) where the records owe another step, as where the creation checked out a picked branch whose own routing holds no `route` block, or a person's edit took the block away before the run began. */

// daemon.ts:4079
        // A run for the judgment of the route alone runs no other stage: a picked branch's own routing, or an edit of it, can leave the records owing another step.

// daemon.ts, judgeRoute's docstring, the clause after `(runChain` with `routeOnly`)`
   * which rests with `chain.ts#routeJudgedSays` and runs no other stage,
   * whether or not the branch holds a build: a branch the person picked can
   * hold one. Where the records owe another step, as a picked branch's own
   * routing can, it rests with `chain.ts#ROUTE_NOT_OWED_SAYS`.
```

```md
<!-- frame/design.md:50, Scope item 6, the sentence after "and no other:" -->
a run of the chain would owe a round or the gate, which no person started, and where the person picked a branch that holds no build yet, a round on records alone.

<!-- gaps.md:27, the item rewritten, or taken out once the cases stand -->
- **Phase 5: the rests of a judgment run for the route alone carry the cases of a picked branch.** A creation from an issue on a picked branch that holds a build reaches the rest after the judgment, and one on a picked branch whose own routing holds no block reaches `ROUTE_NOT_OWED_SAYS`.

<!-- trail/phases/phase-5.md:32 -->
- One mutant survived: the rest after a judgment run for the route alone, with `routeOnly` removed. No case then checked out a picked branch that holds a build, which reaches that rest; round 3's finding 1 gives the case.
```

```iadd
verdict: fixed a388c536
answer: Added the record's two cases after the refused start's case in `daemon-work-items.test.ts`, as given. Each was shown red by `agentic mutate` with its one guard removed, against `test/daemon-work-items.test.ts -t 'picked branch'`: `|| routeOnly` taken out of `runChain` failed the built branch's case on its `says` line ("expected 'The records owe no judgment of the ro…' to be 'The orchestrator judged the route: th…'"); the guard that rests a run for the route alone where the records owe another step taken out failed the declared branch's case on its `stages` line ("expected [ …(5) ] to deeply equal []"). The sentences were rewritten in place as the record gives them: the docstring of `chain.ts#ROUTE_NOT_OWED_SAYS`, the comment of that guard in `runChain` and `judgeRoute`'s docstring, in `a388c536`. `gaps.md`'s item that said only a race reaches the guard left *Not done* in `985a96b9`, since the cases stand. `trail/phases/phase-5.md` keeps its past and carries two dated corrections, under item 5 and under the mutant that survived, in `985a96b9`. The orchestrator folded `frame/design.md:50` in `67645f8d`. The case's line that states `ROUTE_NOT_OWED_SAYS` matches phase 4's search, so `985a96b9` adds it to `frame/keep-4.txt`; the orchestrator folds *Kept lines*' row "This work's own sentence" to name the case beside `chain.ts`. `git grep -n -F -e "holds no build yet" -e "block away" -e "holds no build, so" -- apps <records> docs` after the fix prints `chain.ts:185`, the corrected docstring, which names the picked branch beside the edit; `chain.ts:1296`, the words of `routeJudgedSays`, which are right; `frame/design.md:50`, which the orchestrator's fold `67645f8d` wrote; `phase-5.md:22` and `:33`, past lines each with its dated correction under it; and this record. `test/daemon-work-items.test.ts` alone passed at `985a96b9`, 131 cases.
location: `apps/desktop/test/daemon-work-items.test.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/chain.ts`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/phases/phase-5.md`
```

### 2. `docs/architecture.md` does not say the daemon judges the route right after a creation from an issue, and still says nothing in the window starts a chain

```iadd
severity: must
location: `docs/architecture.md:325-326`, `docs/architecture.ko.md:325-326`, `docs/architecture.md:337`, `docs/architecture.ko.md:337`
evidence: read `frame/design.md:54`, `docs/architecture.md:325`, `docs/architecture.md:337`, `docs/architecture.ko.md:325`, `docs/architecture.ko.md:337`, `daemon.ts:1227`, `daemon.ts:3897-3912`; executed `git grep -n -i "creation from an issue" -- docs`, which prints nothing
```

Why it matters: *Scope* item 10 asks the new paragraph of `docs/architecture.md` *Code runs the order, the orchestrator judges* to state "when it is made (after a creation from an issue, at the step `route`, and again on the built diff ...)". Phase 4 wrote the paragraph while `Daemon#judgeRoute` waited for #50, so it names the step `route` and the judgment made again. Phase 5 built the judgment after a creation (`daemon.ts:1227`), and no commit of the range gave the paragraph that moment, in either edition. A reader of the policy learns the step's place in the order, but not that a creation in the window starts a judgment run.

The same section's paragraph at line 337 says "The daemon starts its chain itself (`Daemon#startChain`) ... Nothing in the window starts it". At the target, the window's "Create" with an issue and "Leave it to the orchestrator" starts a run of the chain through `beginChain` (`daemon.ts:3897-3912`). That run shows in the work item's line as `running`, and then as `rested` or `stopped`. The Korean edition at line 337 says the same ("창에는 이 체인을 시작하는 것이 없습니다"). The search on "creation from an issue" over `docs` is a sample, and the grounds name each sentence the round read. The fix adds daemon-work-items.test.ts to the paragraph's `check:` line, since *User scenarios* row 7's case stands there.

```md
<!-- docs/architecture.md:325, after the sentence that ends "(`chain.ts#stepOwed`)." -->
The daemon makes the judgment right after a creation from an issue whose route the person left to the orchestrator, as a run of the chain that runs that one stage and rests (`Daemon#judgeRoute`), and otherwise at the chain's start, where the step stands first.
check: apps/desktop/test/decision-record.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-work-items.test.ts

<!-- docs/architecture.ko.md:325, the same place -->
데몬은 사람이 경로를 orchestrator에게 맡긴 채 이슈에서 작업을 만들면, 만든 직후 그 한 단계만 돌리고 쉬는 체인 실행으로 판단을 내립니다(`Daemon#judgeRoute`). 그 밖에는 체인을 시작할 때, 맨 앞에 선 그 단계에서 내립니다.
check: apps/desktop/test/decision-record.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-work-items.test.ts

<!-- docs/architecture.md:337, the sentence "Nothing in the window starts it: ..." -->
Nothing in the window starts its rounds: handing over an issue does, from milestone 3 (issue #55), a creation from an issue whose route is left to the orchestrator runs only the judgment of the route, and a branch a person drives takes its inspection from its pane's chain.

<!-- docs/architecture.ko.md:337, the same sentence -->
창에는 이 체인의 회차를 시작하는 것이 없습니다. 마일스톤 3부터 이슈를 맡기면 시작되고(이슈 #55), 경로를 orchestrator에게 맡긴 채 이슈에서 만든 작업은 경로 판단만 돌리며, 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받습니다.
```

The documents' leg reads each twin for as many `#` and `|` lines. The snippet adds no such line, and the leg passed at the target (*Probes*).

```iadd
verdict: fixed d5bd08b9
answer: Applied the record's text in both editions: the sentence on `Daemon#judgeRoute` after the one that ends `(chain.ts#stepOwed).` in the paragraph on the route's judgment, `daemon-work-items.test.ts` on its `check:` line, and the sentence that now says nothing in the window starts the chain's rounds. `node scripts/documents-check.mjs` printed "The documents' leg passed: 8 documents, each with its Korean twin."
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. Phase 4's search prints a line at the target, so *User scenarios* row 12 fails

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:186`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/keep-4.txt`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:72-74`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:51`
evidence: executed the search of `frame/plan.md:48` from the worktree's top at `fa998e5d`, which exits 1 and prints `4d3` and `< apps/desktop/src/daemon/chain.ts:export const ROUTE_NOT_OWED_SAYS = "The records owe no judgment of the route, so the chain ran no stage.";`
```

Why it matters: *User scenarios* row 12 and `frame/plan.md:45` say the search "is to print nothing". It guards against #372's sentences coming back. Its pattern `no judgment of the route` was written for "Owlery's code holds no judgment of the route yet". `1092ee1c` added `ROUTE_NOT_OWED_SAYS`, whose words "owe no judgment of the route" match the pattern. That sentence is right: it says no judgment is owed, not that none exists. Phase 5 records no run of the search (`trail/phases/phase-5.md`), and the fold `fa998e5d` changed neither the keep list nor the pattern. The inspector, or a later round that runs the search, meets a failure the records do not explain. The fix keeps the sentence and records it as kept, as the frame's *Kept lines* do for the other kept lines. `frame/plan.md:51` counts "The three lines of `frame/keep-4.txt`", and that count turns false. It is rewritten to state no count (contract rule 19).

```text
# frame/keep-4.txt, a fourth line after the three, as the search's sort places it
apps/desktop/src/daemon/chain.ts:export const ROUTE_NOT_OWED_SAYS = "The records owe no judgment of the route, so the chain ran no stage.";
```

```md
<!-- frame/design.md, a row of *Kept lines* after the row "Another work item's records" -->
| This work's own sentence | `apps/desktop/src/daemon/chain.ts#ROUTE_NOT_OWED_SAYS` | It says the records owe no judgment of the route, so no judgment is owed, and not that Owlery's code holds none. |

<!-- frame/plan.md:51, the second sentence -->
The lines of `frame/keep-4.txt` are the kinds `frame/design.md` *Kept lines* gives.
```

```iadd
verdict: fixed 67645f8d
answer: The orchestrator's fold `67645f8d` added the kept line of `ROUTE_NOT_OWED_SAYS` to `frame/keep-4.txt`, its row to *Kept lines*, and rewrote `frame/plan.md:51` with no count. After `985a96b9`, which keeps the case's line of the same sentence, phase 4's search from the repository's top printed nothing, `diff` exit 0. The read of the pass's range: `agentic range agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route --from fa998e5d --out <scratch>/fix-3/range.txt` printed `agentic range: fa998e5d514407538a728ddde580348431fd77ec..985a96b9680227267dc5a86a7124358d1a1d3235`, `wrote: <scratch>/fix-3/range.txt, 5947 lines` and `not printed: .../changelog.md, absent`. The pass read the lines its commits added and removed, not the 5947 lines whole.
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/keep-4.txt`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `readRecord`'s docstring stands on `readRecord` again (`daemon.ts:900-921`), and `routeUnreadOf` has its own one-line docstring above it (`daemon.ts:888`). After the merge, the docstring holds #50's sentence on `issue.md` and then the sentence on the routing's `route` blocks, so the resolution kept both. Read at the target. `daemon-inbox.test.ts` passed, 109 cases (*Probes*). Its close also names a new sentence of `worktrees.ts#pathsSinceFork`'s docstring. The round read it against `chain.ts#whyNoBase` and `daemon.ts#inspectionOf` and found it true.

```iadd
confirms: round-2#2
```
What holds: the case "gives the judgment's prompt the order's reading of the build ..." stands at `chain-judgments.test.ts:616`. It calls `routeStage` with `standingOf` on the base `gone`. Round 2's probe changed `stage-records.ts:231` (the line moved from 175 with the merge) to `built: changed.paths.length > 0`, and the case then failed on its `toContain`, exit 1. At the target the file passed, 31 cases. Executed (*Probes*).

```iadd
confirms: round-2#3
```
What holds: `frame/plan.md` *Judgments of the run* row 1 says that `built` reads the tree of the head against the tree at the fork (`pathsSinceFork`), as the prompt's `changedOutside` does. Row 6 records round 1's finding 3, taken by one reading of the build, with its grounds. `git grep -n -F "commits the base lacks"` prints only round 2's record (executed). The new row states what the design (`frame/design.md:44`) and the code (`chain.ts`, `Standing.built` through `pathsSinceFork`) hold. Read.

What matched: `chain.ts#issueRecordPath` names the record by `issue-record.ts#ISSUE_FILE` (`81088844`), and the prompt's case of `chain.test.ts` holds it. `chain.test.ts` passed, 122 cases (executed).

What matched: *User scenarios* row 7. `judgeRoute` runs after the creation's commit, behind the daemon's queue of changes (`daemon.ts:1227`, `daemon.ts:3897-3912`). The case at `daemon-work-items.test.ts:647` asserts that the routing at the head reads `straight to the PR` with `read: nothing built`, that one stage `route` of round 0 ran, and that the chain rests with "The orchestrator judged the route: the inspection alone. The chain goes on once the work is built." Given the answer `review`, it asserts that the chain stops with the refusal's sentence and the block stays unjudged, with one commit on the branch. The refused start's case at `daemon-work-items.test.ts:674` holds `whyNoChain`'s refusal. The file passed, 129 cases (executed).

What matched: the routing that a creation from an issue writes for `left` ends with the issue's sentence and then the block. *Scope* item 1's folded last sentence says that (`frame/design.md:42`). The cases at `chain.test.ts:1026` and #50's case at `chain.test.ts:1065` hold it, and both passed (executed).

What matched: `ROUTE_NOT_OWED_SAYS` reads as *Data & interfaces* *The words* gives it (`frame/design.md:150`, `chain.ts:186`). The `Chain` state's docstring names both new rests (`protocol.ts:668`). Read.

What matched: the documents' leg passed at the target, with 8 documents and each Korean twin (executed, `node scripts/documents-check.mjs`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole app and the broad gate over the merge and phase 5, `unverified`. The round ran the narrow files *Probes* names and no typecheck | `agentory/config.json` | the orchestrator, at the broad gate |
| The built-app files `role-bundle.test.ts`, `work-item-form.test.ts` and `screenshots.test.ts`, which the merge and phase 5 touch, were not run. The round read the view's shot against `docs/design.md:474` and `view.ts#viewFacts` | `apps/desktop/test/screenshots.test.ts` | the orchestrator, at the built-app batch or the broad gate |
| Carried from rounds 1 and 2: `frame/questions.md` Q1 stands `open`. Its measurement was owed after phase 4 and before the first review round | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator |
| A judgment run right after a creation is refused by `whyNoChain` where the creation's pane session already works, or where the person's first edits stand uncommitted outside the directory. The chain then stops with a sentence about a round, and the step stays owed. *Scope* item 6 accepts `whyNoChain`'s refusals for this run. Whether a refusal about a round should show as a stopped chain on a work item the person just created is the frame's to say | `apps/desktop/src/daemon/daemon.ts:3962-3999` | the orchestrator, with the framer where it judges otherwise |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the worktree into `<scratch>/round-3/clone`, checked out at `fa998e5d`, with the worktree's two `node_modules` linked in | the clone stands at `fa998e5`; every source edit below was reverted with `git checkout --` before the next |
| `test-in-electron.mjs test/test_tmp_route_only.test.ts -t PROBE`, in the clone's `apps/desktop` at the target. The file is a copy of `daemon-work-items.test.ts` with the two cases of finding 1 added | 2 passed: the picked built branch rests with "The orchestrator judged the route: the inspection alone." after one stage `route`; the picked branch with its own routing rests with `ROUTE_NOT_OWED_SAYS` after no stage |
| The same, with `\|\| routeOnly` taken out of `daemon.ts:4084`, and the cases of scenario 7 | the built branch's run rests with "The records owe no judgment of the route, so the chain ran no stage." after one stage; scenario 7's case passed; exit 1 |
| The same, with the guard of `daemon.ts:4080` also taken out, and the refused start's case | the built branch's run held the stages route, gate and inspection, and stopped at the inspector's session; scenario 7's case and the refused start's case passed; exit 1 |
| The same, with only the guard of `daemon.ts:4080` taken out | the picked branch with its own routing ran round 1, a fix pass, round 2, the gate and an inspection; the first probe passed; exit 1 |
| `test-in-electron.mjs test/chain-judgments.test.ts -t "order.s reading of the build"`, with `stage-records.ts:231` changed to `built: changed.paths.length > 0` | 1 failed, on its `toContain`; exit 1 |
| `test-in-electron.mjs test/chain.test.ts`, then `test/chain-judgments.test.ts`, `test/daemon-work-items.test.ts`, `test/daemon-inbox.test.ts`, each alone, in the clone at the target | 122, 31, 129 and 109 passed, each exit 0 |
| `test-in-electron.mjs test/view.test.ts test/record-blocks.test.ts test/decision-record.test.ts` | 3 files, 764 passed, exit 0 |
| Phase 4's search of `frame/plan.md:48`, from the worktree's top at the target | exit 1, one line that opens with `<`: `ROUTE_NOT_OWED_SAYS` (finding 3) |
| `node scripts/documents-check.mjs`, from the worktree's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| Each `from:` line of the four other work items' `frame/design.md` *Rule changes*, searched with `grep -rqF` over `docs` | every one found |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top with this record written | exit 0; it names this record's three findings as open, with no close block, and says that git carries no `trail/gate.md` and no `inspection.md` yet; it judges no ready pull request, since none stands for the branch. The `__pycache__` folders it left under `pr-check/` were removed |
