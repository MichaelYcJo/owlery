# Review round 1: 1795924369-a-role-session-builds-what-the-design-says

```iadd
target: fc835c0a against origin/release/v0.3.0
```

This round reads the whole branch against `60b54542`, the base it holds through the merges `df80b29d` and `388c7d88`. It read the diff of every source file and of the role bundle, the remerge diff of `388c7d88` (`git show --remerge-diff --ignore-submodules=none 388c7d88`), the new and changed cases of `test/chain.test.ts`, `test/chain-judgments.test.ts`, `test/chain-inspection.test.ts`, `test/role-bundle.test.ts`, `test/role-session.test.ts` and `test/view.test.ts`, and the work item's records at `fc835c0a`, each to its end. No earlier round stands, so no fact is carried; every coordinate below was opened at the target.

Phase 2's builder left the units around its range's hunks unread (`gaps.md` *Not done*, its third row). This round read the units the change reaches: `chain.ts#stepOwed`, `#standingOf`, `#sinceRound`, `#buildPrompt` and `#rulingPrompt`; `stage-records.ts#buildStage`, `#recordBuild`, `#recordFixPass` and `#recordVerdict`; `daemon.ts#whyNoChain`, `#runChain`, `#runBuild`, `#runRuling`, `#beginHeadless` and `#workflowNow`; `inspection-state.ts#inspectionAt`; `adapters/claude.ts#launchOf`; and `daemon/main.ts`, where the app builds its daemon. Findings 2, 3 and 4 come from that read.

The orchestrator asked whether the ledger or the case is wrong where the real run's ledger names `model` `null` for each build and `test/role-session.test.ts:579` expects `opus`. The case is wrong, and finding 1 says why.

## Findings

### 1. The real crafter run's case builds its daemon with no bundle, so the ledger names no model and the case's assertion of `opus` fails on a correct ledger

```iadd
severity: must
location: `apps/desktop/test/role-session.test.ts:499`, `apps/desktop/test/role-session.test.ts:578-582`
evidence: read `apps/desktop/test/role-session.test.ts:499`, `apps/desktop/src/daemon/main.ts:100-102`, `apps/desktop/src/daemon/daemon.ts:485`, `apps/desktop/src/daemon/daemon.ts:3094-3095`, `apps/desktop/src/daemon/daemon.ts:3027`, `apps/desktop/src/daemon/daemon.ts:3188`, `apps/desktop/src/daemon/daemon.ts:5558-5565`, `apps/desktop/src/daemon/stage-models.ts:44-49`, `apps/desktop/src/daemon/adapters/claude.ts:543`, `apps/desktop/src/shared/protocol.ts:893`, `apps/desktop/test/daemon.test.ts:407-413`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/ledger.json`; executed `git grep -n "new Daemon(" -- apps/desktop/test/role-session.test.ts`, which prints `:336`, `:409` and `:499`
```

Why it matters: scenario 14 is the one check that a real crafter builds a frame, and at the target it is red. The fault is in the case, not the ledger, so the fix belongs in the case. Changing the ledger to pass it would break #129's record of the model each stage launched on.

The grounds. The case at `role-session.test.ts:499` gives `bundleDir` to `claudeAdapter` and not to the `Daemon`. The app's daemon gets both (`daemon/main.ts:100` and `:102`). A daemon given no bundle reads no workflow (`daemon.ts:485`, `#workflowNow` at `:5558`). So `beginHeadless` asks `modelFor` with `{ model: null }` (`daemon.ts:3094-3095`), which returns `{ model: null, from: "cli" }` (`stage-models.ts:48`). The ledger entry then names that `null` (`daemon.ts:3188`), as `LedgerEntry.model` says it does for the CLI's default (`protocol.ts:893`). The launch passes no model (`daemon.ts:3027`), so the adapter falls back to its own bundle's stage model, `opus` (`adapters/claude.ts:543`). That is how both sessions ran on `claude-opus-5-5` (`crafter-run/run.json`). A daemon given the bundle launches the stage on the workflow's `opus` and records it, as #129's case `test/daemon.test.ts:407-413` shows. The case reads `opus` at `:578` from the workflow, while its daemon never read one.

The implementer's account claims, in `trail/phases/phase-3.md` decision 5, that the case reads the model the stage runs on from the workflow, "since the case's daemon has no person's default and the routing no `Models` row". The workflow is read in the case and never in its daemon, which is the gap.

The same file builds a daemon with the adapter's bundle and none of its own at `:336` and `:409`. Neither case asserts a model, so neither fails. The fix gives all three the bundle, so each run measures the daemon the app builds.

```ts
// apps/desktop/test/role-session.test.ts:499, and the same `bundleDir` key on the daemons at :336 and :409
daemon = new Daemon({ token, runDir: run, paneKinds: PANE_KINDS, roleAdapter: claudeAdapter(process.env, { bundleDir, rulesDir: join(run, "roles") }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: repository.root, bundleDir });
```

The kept run at `ae0c32f2` stays as it was measured. Only a new `pnpm run role:run:crafter`, which is the orchestrator's heavy command, shows the case green. Finding 6 says how Q1's Status cell states this.

```iadd
verdict: fixed 6595842b
answer: The three daemons of `test/role-session.test.ts`, the launch case's, the framer's run's and the crafter's run's, take `bundleDir` as `daemon/main.ts` gives it to the app's daemon, so the crafter's run's daemon reads the workflow's model for the stage `build` and its ledger entries name it, and the case's assertion stands as written. The pass ran no `pnpm run role:run:crafter`, which the spawn leaves to the orchestrator, and no built-app run of the file with no variable set, since the display is off (#496); `gaps.md` *Not verified* names both.
```

### 2. `recordBuild` measures one stage and not the phase: a failed or asking stage moves its base, so its commits escape the record check, and a phase whose code a failed stage committed cannot close

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:708`, `apps/desktop/src/daemon/stage-records.ts:711`, `apps/desktop/src/daemon/stage-records.ts:718`, `apps/desktop/src/daemon/stage-records.ts:663-672`, `apps/desktop/src/daemon/chain.ts:1676`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:131`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:286`
evidence: read `apps/desktop/src/daemon/stage-records.ts:697-730`, `apps/desktop/src/daemon/stage-records.ts:663-672`, `apps/desktop/src/daemon/daemon.ts:4510-4516`, `apps/desktop/src/daemon/daemon.ts:4744-4750`, `apps/desktop/src/daemon/chain.ts:853-872`, `apps/desktop/test/chain.test.ts:1836-1838`, `apps/desktop/test/chain.test.ts:1880-1906`
```

Why it matters: the frame names the protection: "the one on the records other stages write keeps a crafter from rewriting the route that decides whether its build is reviewed" (`frame/design.md:286`). Scope item 7 lists `routing.md`, `decisions.md`, the frame files, `trail/` and `inspection.md` (`frame/design.md:131`). That protection holds for one stage that succeeds, and it lapses at the next start of any stage that fails or asks.

The grounds. `recordBuild` checks the stage's commits from `standing.head`, the head the stage's prompt named (`stage-records.ts:711` and `:718`). That head is the worktree's head when the chain starts (`chain.ts:853-872`, read through `daemon.ts:4744-4750`). Three paths move it before any check reads the commits:

- A stage that asks and leaves no phase record returns at `:708`, before any check. The case pins this: "A question with no phase record is given back with nothing checked" (`test/chain.test.ts:1836`). Its commits stand. After the ruling, the next build's prompt names the new head, so they never fall inside a checked range.
- A stage that fails a check leaves its commits on the branch. The check of a commit that touches a record the build does not write is one of those checks (`:718`). The next start is let through, since none of those commits is a change no commit holds (`daemon.ts:4516`). `standing.head` is then the head after them, and the next build's check starts after them. A crafter that committed `| Review | straight to the PR |` and failed thus leaves the route rewritten for every later step.
- A stage that committed the phase's code and then failed, for example with no phase record or with a record missing its heading, cannot close. The next stage's prompt says "The worktree holds no path an earlier stage of this phase left." (`chain.ts:1676`), though the commits stand. A next crafter that only writes the record is refused at `:711` with "it left no commit after", at each start. This is the loop of the plan's failure scenario (`frame/plan.md:13`), from a cause the plan does not name.

The cases of scenarios 7 and 8 each read one stage of one call (`test/chain.test.ts:1804`, `:1880`), so none sees a base move across stages.

The fix, in sentences, since the start of a phase is a name the tree does not have. Both checks run over the phase's commits, from the phase's start to the head, and not from the stage's head. The phase's start is the newest commit Owlery made before the phase: the record commit of the phase before, `chain.ts#buildSubject(phase - 1)`, or the frame's commit, `FRAME_SUBJECT`. Within that range, Owlery's own commits are left out, the ruling's `chore: record the orchestrator's judgment during the build of phase N` among them. "Another commit" then means that the range holds a commit of the crafter's. The check of commits that touch those records runs before the early return at `:708` as well, so a stage that asks is refused where it touched one. `buildStage` names the commits a failed stage of the phase left beside its uncommitted paths, so the next crafter is told of both. The frame's statements of these checks change with the code: Scope item 7 (`frame/design.md:131`), the paragraph *What this work adds as a mechanism* (`:286`), `changelog.md:6`, `recordBuild`'s docstring and the name of the case at `test/chain.test.ts:1804`.

```ts
// stage-records.ts#recordBuild, in place of :708 to :718. phaseStart and crafterCommitsSince are NAMES NOT IN TREE.
const start = await phaseStart(worktree, standing, step); // NAME NOT IN TREE: the newest record commit before the phase, or the frame's commit
const head = await worktreeHead(worktree);
const committed = (await pathsOfCommits(worktree, start, head)).filter((path) => notTheBuilds(path, standing.directory, step.phase));
if (committed.length > 0) throw new ChainStop(`a commit of the phase changed a record the build does not write, at ${committed[0] ?? ""}${committed.length > 1 ? ` and ${String(committed.length - 1)} more` : ""}`);
if (text === null && asks.length > 0) return { asks };
if (given.builtBy === null || !isSessionId(given.builtBy)) throw new ChainStop("its session named no id a verdict block can name, and the phase's record commit names the session that built it");
if (!(await crafterCommitsSince(worktree, start, head))) throw new ChainStop(`the phase holds no commit after ${start.slice(0, 7)}`); // NAME NOT IN TREE
```

```iadd
verdict: fixed d09cc5d0
answer: The fix follows *Scope* item 7 as the fold `04b3003c` settled it, in place of the paste-ready block. The reader of the phase's start and commits that *Data & interfaces* has the fix pass name is `stage-records.ts#phaseCommits`, which reads `head`'s first-parent line through `worktrees.ts#lineCommits` and leaves Owlery's own commits out through `chain.ts#isRecordSubject`, the one function beside the subjects, into which `BEFORE_BUILD_SUBJECT` moved from `stage-records.ts`. `buildStage` and `recordBuild` both read it; the check of the records runs before an asking stage's questions are given back; "the phase holds no commit of the build after <start>, where it starts" replaces "it left no commit after"; and `buildPrompt` names the commits an earlier stage of the phase made. In `test/chain.test.ts` the case of scenario 7, renamed, holds an asking stage and a later stage of the phase refused for a routing commit, a Status cell that no record commit follows, and a commit with Owlery's subject that changes code; scenario 8's case names the failed stage's commit in the next prompt; a new case closes a phase whose code a failed stage committed with a stage that writes the record alone; and a case pins each subject `isRecordSubject` reads and some it refuses (`b5221ebc`, `b562e4cf`). The start rule this pass built refused a plan committed after a commit outside the directory; the frame settled it again at `f383d433` (*Scope* item 7, plan row 38), and `185b8817` builds the newer rule: the start is the plan's newest commit, the phase's commits run from the start or the prompt's head, whichever stands earlier, and the case of *Scope* item 10 stands on a branch whose plan is committed after a commit outside the directory. `recordBuild`'s docstring and `changelog.md` (`0a53f905`) state the checks. `test/worktrees.test.ts`, which reads `worktrees.ts` and which no *Verified by* cell names, ran in the cell's `node scripts/test-in-electron.mjs` command of the `logic` and `process` files.
```

### 3. Under `Implementation` `crafter` every standing reads the plan, so a plan whose Status cell another builder wrote stops the chain and lapses a cleared inspection after the build and its rounds

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:864`, `apps/desktop/src/daemon/chain.ts:436-437`, `apps/desktop/src/daemon/inspection-state.ts:153-155`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:127`
evidence: read `apps/desktop/src/daemon/chain.ts:822-872`, `apps/desktop/src/daemon/plan-record.ts:36`, `apps/desktop/src/daemon/plan-record.ts:78`, `apps/desktop/src/daemon/inspection-state.ts:86-97`, `apps/desktop/src/daemon/chain-command.ts:310`, `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/routing.md:8`, `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/plan.md:35-36`, `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/inspection.md:45`; executed `grep -n "^## Phases" -A6` over that plan and `grep -n "Implementation"` over its routing
```

Why it matters: only the build's arm of `stepOwed` reads the phases, and only where no round record stands (`chain.ts:682-686`). `standingOf` reads and refuses the plan under `crafter` whatever the head holds (`chain.ts:864-871`), and every reader of the order calls it. `inspection-state.ts#inspectionAt` then reads a cleared inspection as lapsed, with "The records at the head do not read" (`:86-97`). The pane's `owl chain owed` refuses at every step (`chain-command.ts:310`), and `Daemon#unreadRecords` names the work item as refused.

The grounds. *Grounding*'s own row says the repository's plans write a closed Status cell "both as `` `38dadef5` `` and as `456b0af7`" (`frame/design.md:36`). `readPhases` takes only the first spelling (`plan-record.ts:36`, refusal at `:78`). One instance stands in the tree at the target. The work item `1795908392-a-line-keeps-the-agents-words-beside-its-marks` answers `Implementation` with `crafter` (`routing.md:8`). Its plan's Status cells read `456b0af7` and `564e0925` with no backticks (`frame/plan.md:35-36`), and its inspection reads `Verdict: cleared` (`inspection.md:45`). Its standing now throws "the reader refuses line 35 of …/frame/plan.md". So a work item a pane's session built under AgenticSeal's routing, which writes `crafter`, reads as lapsed once Owlery reads it.

The fix reads the plan only where the build's arm can use it, before the first round record. Where the head holds no round record, a plan that does not read still stops the chain, as Scope item 6 asks. The sentences that state the read change with it: `Standing.phases` (`chain.ts:436-437`), `standingOf`'s docstring, `refusedAt`'s docstring (`inspection-state.ts:153-155`) and Scope item 6's sentence "A plan that does not read throws a `ChainStop`" (`frame/design.md:127`). A case belongs in `test/chain.test.ts`, beside scenario 10's case, over a head that holds a round record and a plan with an unbackticked Status cell, which reads and owes what the round record owes.

```ts
// chain.ts:864
const plan = implementation === "crafter" && rounds.length === 0 ? await fileAt(worktree, head, planFile) : null;
```

```ts
// chain.ts:436-437, Standing.phases
/** The plan's phases as `plan-record.ts#readPhases` reads the work item's `frame/plan.md` at the branch's head, the lowest first. Null where `implementation` is not `crafter`, where the head holds a round record, and where the head holds no such plan. */
```

```iadd
verdict: fixed d09cc5d0
answer: `standingOf` reads the plan only where `implementation` is `crafter` and the head holds no round record, as the first paste-ready block has it, and `Standing.phases`', `standingOf`'s and `inspection-state.ts#refusedAt`'s docstrings say so. Scenario 10's case in `test/chain.test.ts`, renamed, commits after round 1 a plan whose Status cell reads `456b0af7` with no backticks, and the chain rests at `reviewed` after round 1 again with no stage started.
```

### 4. A build that asks leaves its draft, and once its ruling parks the question, the next start is refused for that draft

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:4515-4516`, `apps/desktop/src/daemon/daemon.ts:4469-4475`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:133`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/changelog.md:6`
evidence: read `apps/desktop/src/daemon/stage-records.ts:708`, `apps/desktop/src/daemon/daemon.ts:4510-4516`, `apps/desktop/src/daemon/daemon.ts:4746-4750`, `apps/desktop/src/daemon/daemon.ts:5075-5092`, `apps/desktop/src/daemon/chain.ts:1676-1678`, `apps/desktop/role-bundle/agents/crafter.md:102-112`, `apps/desktop/test/chain-judgments.test.ts`
```

Why it matters: the issue's *Done when* 7 asks that a crafter that stops can be started again from the files, and Scope item 7 has a build that asks owe the same phase again. A build that asks returns before any check (`stage-records.ts:708`), so the code it wrote before asking stays uncommitted outside the directory. Its stage is `finished`. Then the ruling runs and is the newest stage (`daemon.ts:4746-4750`). Where the ruling decides, the same run builds the phase again and names the draft. Where it parks the question for the person (`daemon.ts:5089`), the person's answer starts the chain again. `whyNoChain` then lets a draft through only after a build stage that did not finish (`daemon.ts:4515`). So that start is refused with "A round reads a committed tree: commit the change or remove it first.", which names a round where a build is owed. The person must remove the crafter's draft by hand. The prompt gives the crafter no word to commit or undo what it wrote before asking (`chain.ts:1676-1678`, `agents/crafter.md:102-112`). The case of scenario 11 builds nothing before its question (`test/chain-judgments.test.ts`, `crafter` returns at once on the first build), so no case reaches the draft.

The fix lets the start through where the newest stage is a ruling during the build, round 0, as well. A finished build is still refused, so the round after the last phase still starts on a clean tree. `gaps.md` *Not done*, its second row, names a start between a finished build and the next stage as refused. The daemon reaches that state only after a build that asked, so that row and this finding are one gap, and the fix pass answers both. Scope item 9 (`frame/design.md:133`), `changelog.md:6` ("At every other start…"), `whyNoChain`'s docstring (`daemon.ts:4469-4475`) and the case of scenario 8, which pins the refusal after a failed round, change with it. A case belongs in `test/chain-judgments.test.ts` beside scenario 11's: a build that writes a file outside the directory and asks, a ruling that parks, an answer, and a start that builds the phase with the draft named.

```ts
// daemon.ts:4515
const drafted = newest !== undefined && ((newest.kind === "build" && newest.state !== "finished") || (newest.kind === "ruling" && newest.round === 0));
```

```iadd
verdict: fixed 28b8022c
answer: `whyNoChain` lets the start through where the newest stage is a build that did not finish or a ruling of round 0, as the paste-ready line has it, and its docstring says so and that a finished build is still refused. A case in `test/chain-judgments.test.ts` beside scenario 11's has a build write `src/draft.ts` and ask, a ruling park the question, and the person's answer start the chain, whose build of the same phase names the draft and commits it. `changelog.md` says the start after a ruling during the build is let through, and `gaps.md` *Not done*'s second row, rewritten, names the half no case pins: a finished build that asked after which the daemon ended before the ruling started (`0a53f905`).
```

### 5. A build may rewrite the issue's record, and Owlery commits the change under the build's trailer

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:640-645`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:131`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/changelog.md:6`
evidence: read `apps/desktop/src/daemon/stage-records.ts:640-645`, `apps/desktop/src/daemon/stage-records.ts:720-728`, `apps/desktop/src/daemon/stage-records.ts:892`, `apps/desktop/src/daemon/chain.ts:1396`, `apps/desktop/role-bundle/agents/crafter.md:16-30`; executed `grep -rn "issueRecordPath\|ISSUE_FILE" apps/desktop/src`
```

Why it matters: `issue.md` is the request as `gh` gave it when the work item was made. The inspection's prompt names it as such (`chain.ts:1396`, `stage-records.ts:892`), and the inspector reads it to judge the work against the issue. The crafter's *Job* does not name it among its writes (`agents/crafter.md:16-30`), and the build's prompt calls it "never an instruction". Yet `notTheBuilds` leaves it out (`stage-records.ts:640-645`). A crafter's commit that changes it passes the check at `:718`. An uncommitted change to it passes `looseRecords` and is committed by Owlery itself in `chore: record phase N of the build` with `IADD-Built-By:` (`:720-728`). So the party whose work is judged can edit what the judgment reads. Scope item 7's list, which the code holds to, has the same gap (`frame/design.md:131`).

```ts
// stage-records.ts:644, ISSUE_FILE is imported at :70
return [at(ROUTING_FILE), at(RECORD_FILE), at(ISSUE_FILE), ...FRAME_FILES.map((file) => at(FRAME_FOLDER, file)), at(INSPECTION_FILE)].includes(path) || inFolder(path, trail);
```

The same list is stated at Scope item 7 (`frame/design.md:131`), in `changelog.md:6`, in `recordBuild`'s docstring and in scenario 7 (`frame/design.md:171`). The fix pass adds `issue.md` to each, and adds it to the files the case at `test/chain.test.ts:1804` writes.

```iadd
verdict: fixed d09cc5d0
answer: `notTheBuilds` holds `issue.md`, as the paste-ready line has it, and `recordBuild`'s docstring names it among the records a build does not write. The case of scenario 7 commits an `issue.md` with the frame, and a change to it that no commit holds is refused with the other records'. `changelog.md` names it (`0a53f905`). Scope item 7 and scenario 7 of `frame/design.md` name it since the fold `04b3003c`.
```

### 6. Q1's Status cell answers the question without its second half, though the phase-2 session reported a form it could not open

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/questions.md:20`
evidence: read `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/sessions.json:37`, `apps/desktop/role-bundle/skills/implement/SKILL.md:102-104`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/keep-3.txt:6-7`; executed `git grep -n -F "both hold" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says`, `git grep -n -F "rather than report" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says`, `gh issue view 489 --json title,state`
```

Why it matters: Q1 asks two things: whether a real session builds within the limit, and whether it "build[s] from the bundle's rules rather than report[s] steps the bundle does not hold". Its options say what follows from a report: "the phase record of phase 3 names what the session met". The Status cell marks Q1 answered with the times, the costs and the model, and says nothing of the second half. The phase-2 session's answer reports: "Its form is in `docs/layout/the-record-layout.md`, which the bundle does not ship, so I followed how the proofer reads it" (`crafter-run/sessions.json:37`). The citation stands in `skills/implement/SKILL.md:102-104`, which the build's launch carries. It is a line `frame/keep-3.txt:6-7` keeps and *Out* leaves to issue #489, which is open. A reader of the cell takes the bundle's text as sufficient for a build, and the kept run shows one step it was not.

The search for the question's words prints `frame/questions.md:20`, `frame/plan.md:43` and `trail/phases/phase-3.md:21`. Plan row 25 and phase 3's decision 4 state the question and hold no answer, so the cell alone changes. The search is a sample under contract rules 12 and 19.

```markdown
answered 2026-11-30 by the orchestrator's run of `OWLERY_ROLE_KEEP=<folder> pnpm run role:run:crafter` at `ae0c32f2`, kept in `crafter-run/`: both phases built in their own sessions on a real login, 1.3 and 2.0 minutes, $0.62 and $0.59, each on `claude-opus-5-5`, and the chain rested after them. The session of phase 2 met one step the bundle does not hold: the changelog's form, which `skills/implement/SKILL.md` cites in `docs/layout/the-record-layout.md` (a line of `frame/keep-3.txt`, left to #489), and it wrote the changelog as the proofer reads it. The case failed on one assertion, the ledger's `model` of each build `null` where it expects `opus`: its daemon was given no bundle, so the daemon launched with no model and the adapter launched the workflow's `opus` (round-1 finding 1)
```

```iadd
verdict: fixed 04b3003c
answer: The orchestrator's cell, rewritten in the framer's fold `04b3003c`, the commit that holds it: it says both sessions built from the bundle's rules but for one step, phase 2's session's `changelog.md` with no form to read, and names #489. The fix pass changed nothing for this finding. The spawn named `46f37f56`, which holds the round record alone and no line of `frame/questions.md`, so this block names the commit that changed the finding's location.
```

### 7. `gaps.md` says the real run's case was never run, while the run is kept in `crafter-run/`

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:17`
evidence: read `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:17`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/run.json`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:90`; executed `git grep -n -F "never run" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says ':!agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run'`
```

Why it matters: a row of `## Not verified` is read by the inspector and by whoever closes the memo. This row says "The fourth case of `test/role-session.test.ts` was written and never run: its setup …, the chain's two build stages, what it keeps and each assertion after the rest are unproved". At the target the orchestrator's run stands at `ae0c32f2` (`crafter-run/run.json`, `frame/plan.md:90`). It proved the setup, both build stages, the record commits and what the run keeps, and failed one assertion. The row stays open, since the case is not green, and is reworded in place to what the run left. The search prints this line alone.

```markdown
| Phase 3: `OWLERY_ROLE_KEEP=<folder> pnpm run role:run:crafter`, scenario 14 and `frame/questions.md` Q1. The orchestrator ran the fourth case of `test/role-session.test.ts` at `ae0c32f2`, kept in `crafter-run/`: both build stages finished and the chain rested at `reviewed`, and the case failed on the ledger's `model` of each build, whose daemon was given no bundle (round-1 finding 1). A run after that fix shows the case green. It spends the person's usage on two crafter sessions on the model in force for `build` | the orchestrator's run, alone on the machine, with its kept files copied under `crafter-run/` and read by the round |
```

```iadd
verdict: fixed 0a53f905
answer: The row is reworded in place and stays open, as the paste-ready row has it, and names `6595842b`, the fix of finding 1, after which a run shows the case green or not. A row beside it names the built-app files this pass leaves to the orchestrator's run (`647176bf`).
```

### 8. The kept copy of the run's work item directory holds a `routing.md` under `agentory/threads/`, so the pull request check judges it as a second work item of this pull request

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/directory/routing.md`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:54`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:138`
evidence: executed `python3 -I pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root . --worktree` in the branch worktree, and the plugin's `skills/code-review/scripts/chain_check.py` with the same arguments; read `pr-check/skills/code-review/scripts/chain_check.py:469-477`, `apps/desktop/src/daemon/decision-record.ts:364-373`; executed `find agentory/threads -mindepth 3 -name routing.md`, which prints this file alone
```

Why it matters: the repository's own check, which `check.yml` runs at the pull request, reads each changed `routing.md` under `agentory/threads/` as a declaration this pull request judges (`changed_routing`, `pr-check/skills/code-review/scripts/chain_check.py:469-477`). It reads them at any depth. The run's copy of the fixture's work item directory sits at `crafter-run/directory/` and holds the fixture's `routing.md`. So both checks judge it as a work item. They name its missing gate record and inspection file:

> agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/directory/trail/gate.md:0  git carries no gate record: once the review rounds settle, Owlery's daemon runs the repository's broad gate on the branch's head and commits this record where the run passes

> agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/directory/inspection.md:0  git carries no inspection file: the inspector's stage of Owlery's daemon writes it once the broad gate's newest run holds at the branch's head

The checks also read its design's `## Rule changes` (finding 9). No pull request is open, so the check read the branch as not ready. Whether these lines fail the ready pull request, under the copy's `Inspection` `none` and `stop before the pull request`, was not settled by this round. Either way, a kept measurement that the check reads as work owing an inspection is a record the check misreads. The daemon reads one level under `threads/` (`decision-record.ts:364-373`), so only the checks are misled. #52's kept run holds the frame's three files and `run.json` and no routing (`agentory/threads/1795922966-a-role-session-frames-the-work/framer-run/`).

The fix keeps the copy without its `routing.md`. Its text stands in `crafter-run/log.txt`, the patch of the run's first commit, `chore: record the frame of the work item`. The *Verified by* cell of phase 3 (`frame/plan.md:54`) and Scope item 14's list of kept files (`frame/design.md:138`) then say the copy leaves the routing to `log.txt`. The fix pass removes `crafter-run/directory/routing.md` and adds this clause to the cell:

```markdown
whose kept files it copies under `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/`, the work item's directory less its `routing.md`, whose text `log.txt` holds and which the pull request check would read as a second work item's declaration,
```

```iadd
verdict: fixed 0a53f905
answer: `crafter-run/directory/` is removed whole, its `routing.md` among it, as the fold `04b3003c` chose in `frame/plan.md` *Alternatives considered* row 36 over the paste-ready copy less its routing (row 37, rejected), and the case writes no copy (`6595842b`): its header and its name say the kept log's patches hold each file of the directory. The plan's cell of phase 3 and *Scope* item 14 state it since the fold. No sentence of `gaps.md`, `changelog.md` or `pr.md` named the copy: `grep -n 'crafter-run\|copy'` over the three printed one line after the fix, `gaps.md:17`, the row of finding 7, which says that the case keeps no copy.
```

### 9. Two designs this pull request carries hold a `## Rule changes` that does not parse, so the settle reads each whole

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:269`, `apps/desktop/test/fixtures/build-run/frame/design.md:34-37`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/directory/frame/design.md:34-37`
evidence: executed the plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` with `--root` the branch worktree; read the plugin's `skills/settle/rule-changes.md` *Rule changes*, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:196-269`, `apps/desktop/test/fixtures/build-run/frame/design.md:32-37`
```

Why it matters: the settle groups the unsettled designs by the sections their `## Rule changes` name. A section that does not read joins no group, so the settling session reads the design whole (the plugin's `skills/settle/rule-changes.md`, the bullet "A block that does not match whole is refused at its line"). The check prints:

> agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:269  `## Rule changes` does not parse, so `settle` cannot group this design by the sections it names and the settle has to read it whole: a line that is not a field of the item above

> agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/directory/frame/design.md:35  `## Rule changes` does not parse, so `settle` cannot group this design by the sections it names and the settle has to read it whole: a line outside an item

In this work's design, the paragraph at `:269` is prose inside the section, after the last operation. It says in which order the settle applies these operations beside #52's. That is a note for the settle and no operation, so it belongs outside the section, as the last row of *Grounding*'s section for `62d34cca`, where the counts it rests on were made. In the fixture, the no-change block stands inside a fence (`test/fixtures/build-run/frame/design.md:34-37`). The fence's lines are lines outside an item, so a real crafter's frame states its no-change block in a form the readers refuse. Finding 8 takes the copy under `crafter-run/` out of the check's reading. The fixture is the copy's source, so the fixture's fix reaches the next run's copy too.

```markdown
## Rule changes

- nothing
  why: the work adds two functions and changes no rule of the policy root.
```

```iadd
verdict: fixed 79d49a3b
answer: The fixture's `## Rule changes` holds the no-change block unfenced, as the paste-ready block has it, so the next run's frame states it in the form the readers take. The work item's own design moved its paragraph out of the section into *Grounding* in the fold `04b3003c`, and the run's copy under `crafter-run/directory/` went with finding 8's fix (`0a53f905`).
```

## Confirmations

What matched: the pair, the kind and the grant (*Scope* items 1 and 2). `protocol.ts` holds `crafter at build` after `framer at frame` and `build` after `frame` in `CHAIN_STAGE_KINDS`, and `role-grants.ts#GRANTS` gives it the fix pass's grant. Read at `apps/desktop/src/shared/protocol.ts:664` and `:819`, and `apps/desktop/src/daemon/role-grants.ts:43`.

What matched: the workflow's stage `build` names `agents/crafter.md` with `skills/implement/SKILL.md` and `skills/verify/SKILL.md` on `opus`, the fix pass's model. `writeDefinitionModels` refuses stages that share a definition and name two models (*Scope* item 3). Read at `apps/desktop/role-bundle/workflows/owl-chain.json:6` and `apps/desktop/src/daemon/workflow.ts:245-260`.

What matched: the merge `388c7d88` resolved its eleven paths as `trail/phases/phase-2.md` *The merge of the release after #129 landed* says. `routeRows`' docstring keeps both works' clauses and "The daemon and the chain command read a route through it alone". `protocol.ts` holds `PairKey` and `pairKey` before #129's `QuestionSets`. `stage-records.ts` imports no `routingAnswer`. The test literals hold both `implementation` and `models`. Read in `git show --remerge-diff --ignore-submodules=none 388c7d88` and at `apps/desktop/src/daemon/decision-record.ts:300-317`.

What matched: `stepOwed` places the build's arms after `parked`, the first arm of `route` and `frame`, and before `framed` and the second arm of `route` (*Scope* item 6). Read at `apps/desktop/src/daemon/chain.ts:675-689`.

What matched: `buildPrompt` names what *Scope* item 8 lists, with `TAKES_NO_UNMERGED_WORK` after the sentence on the commit and the worktree quoted by `shellQuote`. `rulingPrompt` opens with "The judgment during the build of phase N", and the ruling is listed at round 0 with its own subject (*Scope* item 10). Read at `apps/desktop/src/daemon/chain.ts:1446-1451` and `:1655-1680`, and `apps/desktop/src/daemon/daemon.ts:5075-5079`.

What matched: `composeBack` puts the build's lines and a ruling of round 0 in `before`, and `STAGE_NAMES` and `view.ts#STAGES` name the stage as *Scope* item 1 gives (*Scope* item 12). Read at `apps/desktop/src/shared/inspection-sheet.ts:90-94` and `:270`, and `apps/desktop/src/renderer/view.ts:663`.

What matched: `recordVerdict` reads `Implementation` through `routeRows` alone, and the inspection names the build stages' sessions from their trailers, as scenario 4's case shows (*Scope* item 6). Read at `apps/desktop/src/daemon/stage-records.ts:951` and `apps/desktop/test/chain-inspection.test.ts`.

What matched: the crafter's definition cites only bundle paths, and the verify skill states the keep file (*Scope* item 17). Phase 3's keep command is the plan's block, and the bundle's citations the case reads stand in the bundle. Read at `apps/desktop/role-bundle/agents/crafter.md:14-30` and `apps/desktop/role-bundle/skills/verify/SKILL.md:63-125`.

What matched: each `from:` of `## Rule changes` on a policy document stands once in its file at the target. The two on *Code runs the order, the orchestrator judges* each stand once in #52's unsettled `add`, as the paragraph after the operations says. Executed: a count of each quote with `grep -c -F` over its file, and over `agentory/threads/1795922966-a-role-session-frames-the-work/frame/design.md` for the two. #129's operations on *What each session loads* quote other sentences (read at `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/frame/design.md:290-300`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck over the merged tree, the build's `Step` members and `Standing` fields, and the suite outside each phase's *Verified by* cell; this round ran no test and the suite is `unverified` | `gaps.md` rows of the typecheck and the suite | the orchestrator's broad gate, after the rounds settle |
| The screenshot run and the shots of the view `build` in Night watch's dark and light appearances, which `docs/design.md` *A pull request that changes the window carries its screenshots* asks of this pull request; the work item's directory holds no `screenshots/` at the target | `gaps.md:14` | the orchestrator's run on this machine |
| `OWLERY_BACKGROUND=1 pnpm run test:app` at each phase's end, which failed in `approval-line` and `terminal-basics` while the display was off (#496) | `gaps.md:9`, `gaps.md:15`, `gaps.md:16` | the orchestrator's run, with the display on |
| `pnpm run role:run:crafter` after finding 1's fix, which the spawn forbids this round to run | `apps/desktop/test/role-session.test.ts:477` | the orchestrator's run, alone on the machine |
| The kept run's files hold the machine's temporary folder by its absolute path (`crafter-run/ledger.json`, `crafter-run/sessions.json`). Other work items' records hold such paths too, and this round found no rule of the repository on them | `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| none | The round ran no probe. Each finding rests on reading the code and the kept run, and on the searches its `evidence:` line names. |
