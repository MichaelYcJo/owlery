# Review round 6: 1795924369-a-role-session-builds-what-the-design-says

```iadd
target: 57b786b4, fixes 1eaaae02..57b786b4
```

This round reads what followed round 5's target. The range holds no merge: `716434bc` (the orchestrator's fold of round 5's finding), `842d5016` (round 5's close block), `c2719972` (a *Judgments of the run* row), `bdd85854` (the case of `test/inspection-sheet-records.test.ts`), `74ac45e8` (two `gaps.md` rows and `trail/phases/phase-3.md` *The fix pass of the broad gate at `c2719972`*) and `57b786b4` (one sentence of that section). Of these, only `bdd85854` changes code, and it changes one case. The round reviewed it in a `git clone --no-local` of the worktree at `57b786b4`, with the worktree's installed packages linked into the clone.

The work item's records were read whole at `57b786b4`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the three phase records. The record language and `Commit and pull request language` are English, so no `pr.<lang>.md` stands. `changelog.md`, `pr.md`, `frame/design.md` and `frame/questions.md` did not change in the range, and the target contradicts no sentence of theirs that this round could check against the changed case or the closed finding.

Carried from earlier rounds and opened again at the target, not searched for again: `chain.ts#cellStage` and `#readRefusals` (`apps/desktop/src/daemon/chain.ts:2026-2077`), `stage-records.ts#recordBuild`'s commit (`apps/desktop/src/daemon/stage-records.ts:792`) and `Daemon#runStage`'s hand-over of the refused calls (`apps/desktop/src/daemon/daemon.ts:5279`). Round 3's finding 1 stands `deferred #497` and is not written up again. The broad gate's result at `c2719972` (2 failed, 3325 passed) is the orchestrator's claim. This round opened no output of that run and carries the count as a claim.

## Findings

### 1. No case pins that a build stage's refused calls are counted on its stage and committed as `build N` rows with the phase's record

```iadd
severity: should
location: `apps/desktop/test/chain.test.ts:1826`, `apps/desktop/src/daemon/stage-records.ts:792`
evidence: executed `node scripts/test-in-electron.mjs test/chain.test.ts test/chain-judgments.test.ts` in `apps/desktop` of the clone at `57b786b4` with `refused: given.refused` taken out of `stage-records.ts:792` (222 passed, exit 0); executed `grep -n -F '{ asks: (' test/*.ts` in `apps/desktop` (the fake adapter's only way to send a permission request); read `apps/desktop/src/daemon/adapters/fake.ts:23`, `:73`, `:95-100`, `apps/desktop/test/chain-judgments.test.ts:589-612`, `apps/desktop/test/chain.test.ts:1241-1245`, `:1826-1864`, `:2487-2488`
```

Why it matters: `frame/design.md` *Scope* item 7 has Owlery commit the phase's record "with `IADD-Routing:`, `IADD-Built-By:` with the session's id, and the rows of `trail/refusals.md` for the stage's refused calls". *Scope* item 1 names the row's `Stage` cell `build N`. The orchestrator asked whether `bdd85854` now pins both items for a build stage's refusals.

What `bdd85854` pins is the reader. Its build row is written through `chain.ts#refusalsText` and read through the inspection sheet's records at the head. Removing `build` from the kinds `cellStage` reads turns it red, as the fix pass claimed. The same break also turns `test/chain.test.ts:1241` red. Phase 1 wrote that case, and it already pins the written cell `build 2` and its read-back (executed, `## Probes`). So *Scope* item 1 is pinned twice.

*Scope* item 7's part is pinned by no case. `bdd85854` calls `refusalsText` directly and never runs `recordBuild`. In the suite, a stage's refused call reaches the daemon only through the fake adapter's `asks` option (`fake.ts:23`, `:95-100`). Two chain cases pass it. `chain-judgments.test.ts:597` refuses a proofer's and a fix pass's calls on a world with nothing to build. `chain.test.ts:2488` refuses a proofer's call alone. Neither runs a build stage that is refused a call. So with `refused: given.refused` taken out of `recordBuild`'s commit (`stage-records.ts:792`), `test/chain.test.ts` and `test/chain-judgments.test.ts` still pass, 222 of 222. That run is a probe and not a proof: it covers the two files that run build stages and refusals, and the rest of the suite is the broad gate's. The fix pass's grounds cite *Scope* item 7 for the writer, and no false claim follows from that. The gap is phase 2's unit. Round 1 read that unit and did not name the gap, so this finding takes neither a `regression:` nor a `reopens:` line.

The release would ship a build whose refused calls could leave `trail/refusals.md` and the stage's count with no failing case. `chain-judgments.test.ts:589` and `chain-inspection.test.ts:178` pin the same commit for a round, a fix pass and an inspection. The case belongs beside the build stage's case of scenarios 2, 3 and 6. Before it is committed, it is shown red with `refused: given.refused` taken out of `stage-records.ts:792` (contract rule 15). The path `../outside.txt` resolves against the session's working folder, the worktree, as in `chain-judgments.test.ts:592`. The case assumes nothing else about the file system. Every name it uses is imported at the head of `test/chain.test.ts` (`:12`, `:14`, `:83`) or used by the case at `:1826`.

```ts
    it("counts each call a build stage's rule refused on its stage, and commits its row, `build N`, in trail/refusals.md with the phase's record (Scope items 1 and 7 of #54)", async () => {
      const outside = { tool: "Write", action: "write" as const, path: "../outside.txt", text: "../outside.txt" };
      const { adapter } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }, { asks: (_prompt, role) => (role?.stage === "build" ? [outside] : []) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a);

      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, round, refusals }) => [kind, round, refusals])).toEqual([["build", 1, 1], ["build", 2, 1], ["round", 1, 0]]);
      const refusals = `${DIRECTORY}/trail/refusals.md`;
      const text = readFileSync(join(a.worktree, refusals), "utf8");
      expect(text.split("\n").slice(4)).toEqual(["| build 1 | crafter | Write | writes a file | outside-worktree |", "| build 2 | crafter | Write | writes a file | outside-worktree |", ""]);
      expect(text).not.toContain("outside.txt");
      const plan = `${DIRECTORY}/frame/plan.md`;
      expect(commitsAfterMain(a.worktree).filter(({ subject }) => subject.startsWith("chore: record phase ")).map(({ paths }) => paths)).toEqual([[plan, phaseRecord(1), refusals].sort(), [plan, phaseRecord(2), refusals].sort()]);
    });
```

```iadd
verdict: fixed e7d2f690
location: `apps/desktop/test/chain.test.ts:1866`
answer: The round's case stands after the case of scenarios 2, 3 and 6, as the round gave it but for two lines: the adapter is `roles(...)` itself, since the case reads none of `noted`'s events or starts, and a comment says why `../outside.txt` is refused as outside the worktree. It was shown red through `agentic mutate src/daemon/stage-records.ts --replace "{ write, refused: given.refused, trailers: ..." "{ write, trailers: ..." --tests "node scripts/test-in-electron.mjs test/chain.test.ts -t 'counts each call a build stage'"`, which reported `red` (exit 1) and restored the file: the case failed at `test/chain.test.ts:1878` with ENOENT on `trail/refusals.md`, the file that guard writes, after the stage counts at `:1876` had passed. Green without the mutation; `node scripts/test-in-electron.mjs test/chain.test.ts` in `apps/desktop`, its layer `pty`, alone: 184 passed, exit 0. The file was typechecked through a configuration naming it alone, and the repository's typecheck, lint and whole suite are the broad gate's (`gaps.md`).
```

### 2. The record of the gate's fix pass says what #305 holds as it stood before the orchestrator's comment, and reads one meaning into a message the docstring gives two

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/trail/phases/phase-3.md:108`
evidence: read `apps/desktop/test/built-app.ts:347-361`, `:422-436`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/trail/phases/phase-3.md:108`; executed `gh issue view 305 --comments`, `gh issue view 305 --json state,body,milestone`, `gh api repos/{owner}/{repo}/issues/305/comments --jq '.[] | [.created_at, (.body|.[0:60])] | @tsv'`, `git log -3 --format='%h %cI %s' 57b786b4`, and `git grep -n -o -F -e "#305" -e "last comment" -e "reached the" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says ':!*/trail/rounds/*'` at `57b786b4`
```

Why it matters: item 2 of *The fix pass of the broad gate at `c2719972`* is the record the inspector reads for the judgment that scenario 14's failure is #305's and not this work's. Two of its sentences state facts the sources do not hold.

First, "This is the first recurrence since #319 added that message, and #305's last comment waits for it." The issue's last comment is a state outside the branch. A comment needs no commit here to change it, so contract rule 19 keeps such a value out of the text. It changed one minute after the record was committed. `74ac45e8` is dated 21:36:12 +09:00. The orchestrator's comment reporting this recurrence was posted at 12:37:42Z, which is 21:37:42 +09:00. That comment is now #305's last. The comment that waits for a failure carrying the message is the first one, of 2026-11-27. The third comment, the move to *hardening*, says only that the case had not recurred with the message. "Issue #305 (open)" is a value of the same kind.

Second, "The gate's message names no missed click. By `BuiltApp#until`'s docstring, that means the last click reached the "+ Shell" button." The docstring says "a message that names no click is one whose last click reached its element, or one whose page could not be read" (`built-app.ts:350-352`). `missedPress` returns no words when its read of the page throws (`built-app.ts:434-435`). Under the whole suite's load, that second reading is the one the record leaves out. #305's *Done when* asks that the cause "is read … not guessed". The orchestrator's comment on #305 repeats the one reading. That comment is no file of this branch, so the orchestrator answers it on the issue.

Neither sentence changes the judgment. The judgment rests on the same case, the same message and the same 15.5-second miss as #305's report of 2026-11-27. The file passed alone twice in about a second. The branch's diff of `apps/desktop/src` holds no line that starts a pane, a shell or a pty (`## Confirmations`). The search above prints these lines and no others: `phase-3.md:108` (three times) and `gaps.md:28`. The `gaps.md` row says "the cause is #305's", which is the judgment and stays. A search on these words is a sample, since a statement of the same facts in other words escapes it.

```markdown
trail/phases/phase-3.md:108, replace
  Issue #305 (open) reports the same wait and the same message,
with
  Issue #305 reports the same wait and the same message,

trail/phases/phase-3.md:108, replace
  The gate's message names no missed click. By `BuiltApp#until`'s docstring, that means the last click reached the "+ Shell" button. This is the first recurrence since #319 added that message, and #305's last comment waits for it.
with
  The gate's message names no missed click. By `BuiltApp#until`'s docstring (`test/built-app.ts:347`), that means either that the last click reached the "+ Shell" button, or that the page could not be read when the wait ran out, which `BuiltApp#missedPress` reports as no click. This is the first failure with that message since #319 added it, and #305's first comment, of 2026-11-27, waits for such a failure.
```

```iadd
verdict: fixed 4f5791fd
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/trail/phases/phase-3.md:108`
answer: Both replacements of the round were applied, with one coordinate added: the sentence names `BuiltApp#missedPress` at `test/built-app.ts:422`, beside the docstring at `:347`. The round's search, `git grep -n -o -F -e "#305" -e "last comment" -e "reached the" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says ':!*/trail/rounds/*'`, run again after the fix, prints `phase-3.md:108` for `#305` three times (the item's title, "Issue #305 reports" and "#305's first comment, of 2026-11-27") and once for `reached the`, now in the sentence that gives both readings, and `gaps.md:28`, the judgment "the cause is #305's", which stays. It prints `last comment` nowhere. The fix changes the work item's records alone.
```

## Confirmations

```iadd
confirms: round-5#1
```
What holds: *Overlap with the release* now names #474 (#509) and #393 (#511), taken at `1085478d`, and #410 (#513), taken at `f65e831a`, among the merged works that have no row. Its merge order reads "#472 and #55 after this work", and #410's row is gone (`frame/plan.md:80`, read). The three pull requests are merged into `release/v0.3.0`: #509 at 2026-11-30T07:38:08Z, #511 at 11:01:25Z and #513 at 12:08:57Z. No pull request is open (executed: `gh pr view` of each, `gh pr list --state open`). The search of round 5's finding, widened to #474 and #393, prints only dated *Grounding* rows (`frame/design.md:87`, `:99`), dated judgments (`frame/plan.md:97`, `:100`, `:107`), the phase record's merge sections (`trail/phases/phase-3.md:63-75`, `:90`), `gaps.md:21` and `frame/plan.md:80` itself (executed). The new *Judgments of the run* row (`frame/plan.md:108`, `c2719972`) agrees with `trail/phases/phase-3.md` *The merge of the release after #513 landed*, which reports no conflict, and with round 5's record.

What matched: `bdd85854` still pins that a row whose stage its writer does not write counts as not read. `deploy` is no kind of `CHAIN_STAGE_KINDS` (`apps/desktop/src/shared/protocol.ts:672`, read). The `deploy 1` row holds five cells and the known rule `no-write`, so the stage guard alone refuses it. The case was run with `cellStage` changed to read every unknown word as `round`. It failed on the `deploy 1` row, which was read as `{ kind: "round", round: 1, rule: "no-write" }`, and the unread count was 1, not 2 (executed). The fix pass's own red reproduces too. With `build` filtered out of the kinds `cellStage` reads, the build row went missing and the count was 3 (executed). At `57b786b4` the case passes, 7 of 7 in its file (executed).

What matched: the class of `build` used as a stage nobody writes was listed by what produces it. The producers are the lines of the suite written before `build` was a kind. `git grep -n -P` over `apps/desktop/test` at the base `7cfd1a29`, which holds none of this work, prints 117 lines. They were matched against `"build`, `'build`, `` `build ``, `| build`, `build N`, `build:` and `at build` (executed, `## Probes`). Two of them use `build` as a stage. One is `ledger.test.ts:181` at the base, which phase 1 already changed to `deploy` (`ledger.test.ts:182` at the target, `trail/phases/phase-1.md` departure 6). The other is `inspection-sheet-records.test.ts:252`, which `bdd85854` changes. The other 115 are turn places (`place: "build"`), pane and tab names, pull-request check names, the app's own build (`daemon.json`'s `build`, `build.mjs`, the launch's parts), a `package.json` script, a command's text (`rm -rf build`) and prose. The list is whole for those spellings and a sample over spellings: a stage written another way escapes it. The broad gate at `c2719972` ran the whole suite and failed no third case of this class. That is the orchestrator's claim, carried. The defect stood since `9771b389`, where `build` became a kind. `git grep -n -F '| build 1 |' 9771b389` prints the row. Phase 1's search found the ledger's line and not this one. Phase 1's `gaps.md` row left "each test file outside the *Verified by* cell that reads `shared/protocol.ts`" to the broad gate, which caught it, so the label was honest.

What matched: the #305 judgment holds on its evidence. #305's body reports scenario 14 failing with "the window never showed 4 tabs" after 15,488 ms on `release/v0.1.0` (2026-11-27), and passing alone three times right after. Its second comment reports a recurrence under load in another work item's gate. The record reports 15,520 ms in this gate and about 1,060 ms in each of two runs alone (executed claims of the fix pass, not run again here). The case clicks "+ Shell" and waits for each tab (`apps/desktop/test/machine-dialog.test.ts:315-323`, read). The branch's diff of `apps/desktop/src` against `7cfd1a29` changes 14 files. Its added and removed lines hold no pty, spawn or tab code, and no pane start. Its "shell" lines are `hooks.ts#shellQuote` in the build's prompt, and its "pane" lines are the sentences that a pane hands no build (executed). `renderer/view.ts` changes `STAGES` and `ROLE_STAGE_SAYS` and draws no tab. Leaving scenario 14 under the whole suite's load to the broad gate, with #305 as its cause, is a label that names who answers (`gaps.md:28`).

What matched: `gaps.md:27` leaves the repository's typecheck and the whole suite after `bdd85854` to the broad gate. It says the pass ran only the one file, alone and through a configuration naming only that file. The label is honest, since the pass names no other run.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the repository-wide lint and the whole suite at `57b786b4`; the suite is `unverified` | `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:27` | the orchestrator's broad gate |
| Scenario 14 of `test/machine-dialog.test.ts` under the whole suite's load | `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:28` | the orchestrator's broad gate; #305 for its cause |
| The fourth comment on #305, which repeats the one reading of `BuiltApp#until`'s message that finding 2 names | issue #305 | the orchestrator, who posted it |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --project process test/inspection-sheet-records.test.ts` in `apps/desktop` at `57b786b4` | 7 passed, exit 0 |
| The same file and `test/chain.test.ts`, under `-t "refused calls\|build stage's row"`, with `CHAIN_STAGE_KINDS.filter((each) => each !== "build")` in `cellStage` | 2 failed, 188 skipped: the refusals case without its build row and with 3 unread; `chain.test.ts`'s case of `build 2` with `{ refusals: [], unread: 1 }` |
| `--project process test/inspection-sheet-records.test.ts -t "refused calls"`, with `cellStage` reading every unknown word as `round` | 1 failed: the `deploy 1` row read as a round, 1 unread where 2 are expected |
| `node scripts/test-in-electron.mjs test/chain.test.ts test/chain-judgments.test.ts`, with `refused: given.refused` taken out of `stage-records.ts:792` | 222 passed, exit 0 |
| `git grep -n -P "[\"'\`\|]\s*build\b\|\bbuild [0-9]\|\bbuild:\|\bat build\b\|\bbuild[\"'\`]" 7cfd1a29 -- apps/desktop/test ':!apps/desktop/test/fixtures'` | 117 lines; two use `build` as a stage: `ledger.test.ts:181` and `inspection-sheet-records.test.ts:252` |
| `git diff 7cfd1a29...57b786b4 -- apps/desktop/src \| grep -E '^[+-]' \| grep -i -E 'pty\|spawn\|shell\|tab\|pane\|addSession\|openPane\|\+ Shell'` | the `BUILD_IN_A_PANE` sentences, `shellQuote` in the build's prompt, and the Phases table reader's lines that hold the word "table" |
| `gh api repos/{owner}/{repo}/issues/305/comments` with each comment's date | 2026-11-27T01:02:17Z, 04:36:43Z, 14:23:11Z, and 2026-11-30T12:37:42Z, the last reporting this gate's failure |

The source edits of the three runs with a change were made with the `Edit` tool in the clone and taken back the same way. `git diff --quiet` exits 0 in the clone afterwards (executed).
