# Review round 1: 1796129243-a-gh-stand-in-spins-for-ever

```iadd
target: 6d39d8ab against origin/release/v0.3.2
```

The round read the branch's diff against its merge base `5e71528b`, which `routing.md` names as the cut. That covers the stand-in's lock wait in `apps/desktop/test/chain-run.ts`, the new file `apps/desktop/test/gh-stand-in.test.ts`, the bars in the eight test files of *Scope* item 3, and every record of the work item at the target. No earlier round stands, so no fact was carried from one. The phase record's runs are carried as claims: the run of 43 files, the run of the 7 built-app files, the typecheck and the mutation run. This round did not run them again, and *Not judged* names who answers them.

## Findings

### 1. The rule `## Rule changes` adds names a case as its check, though the case holds one stand-in's wait and no other

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129243-a-gh-stand-in-spins-for-ever/frame/design.md:89`, `agentory/threads/1796129243-a-gh-stand-in-spins-for-ever/frame/design.md:94`
evidence: executed `git grep -n -F 'check: apps/desktop/test/gh-stand-in.test.ts'` at 6d39d8ab, which printed `frame/design.md:89` and `frame/design.md:94`; read `docs/testing.md:3`, `apps/desktop/test/gh-stand-in.test.ts:37-92`, `gaps.md:10`, `frame/plan.md:31` (A16), and the plugin's `skills/settle/rule-changes.md` *A rule has one shape*
```

Why it matters: the settle writes each `to` value into `docs/testing.md` *Stand-ins* and *대역 스크립트*, and each value ends with `check: apps/desktop/test/gh-stand-in.test.ts`. The rule says that every stand-in's wait for a file to come ends once the case's folder is gone. The case holds only the lock's wait of `chain-run.ts#writeGhStandIn`. Both of its cases run that one stand-in (`gh-stand-in.test.ts:47`). The work item's own records say the rest of the rule has no case. `gaps.md:10` says "Removing one leaves every case of its file green", and A16 (`frame/plan.md:31`) rejected a case that reads the test tree and leaves later waits to review.

The reader who would do something wrong is the proofer of a later work item that adds a stand-in. `docs/testing.md:3` tells that reader: "A rule here ends with a `check:` line where a case holds it, and review reads the others." With the check line in place, the reader takes the rule as held by a case, and does not read a new wait against it. A16 makes that read the rule's only hold. The plugin's shape for a rule says the same: "A rule no case holds carries no check line, and review reads it" (`skills/settle/rule-changes.md` *A rule has one shape*). The `git grep` above printed only the two check lines. The search is on the line's own words, so it is a sample: a statement of the same claim in other words would escape it. `docs/testing.md` holds no such line yet, since the settle has not run.

The fix takes the check line out of both `to` values. The case keeps its place in *Scope* item 2 and in phase 1's *Verified by* cell, which is where it holds Done when 1 and 2.

```markdown
- add
  file: docs/testing.md
  section: Stand-ins
  to: **A stand-in's wait for a file to come also ends once the case's folder that would hold the file is gone.** A case can end and remove its folder while a call it started still waits, and a wait with no such bar then runs with no end, as an orphan of `launchd`. On 2026-11-30 two calls of the stand-in for `gh`, held at its lock, had run so for 16 and 19 hours (#491). The bar stands on the loop's own line. A stand-in script tests `[ -e "$0" ]`, since it stands under the case's folder. A command a case hands to `/bin/sh -c` tests that folder with `[ -d … ]`, since its `$0` is `/bin/sh`.
- add
  file: docs/testing.ko.md
  section: 대역 스크립트
  to: **파일이 생기기를 기다리는 대역의 반복문은, 그 파일이 생길 테스트 폴더가 사라지면 함께 끝납니다.** 테스트가 끝나 폴더를 지웠는데 그 테스트가 시작한 호출이 아직 기다리고 있으면, 이런 조건이 없는 반복문은 끝없이 돌며 `launchd`의 고아 프로세스가 됩니다. 2026-11-30에는 `gh` 대역의 잠금에서 기다리던 호출 둘이 그렇게 16시간과 19시간을 돌았습니다(#491). 이 조건은 반복문과 같은 줄에 둡니다. 대역 스크립트는 테스트 폴더 아래에 있으므로 `[ -e "$0" ]`를 검사합니다. 테스트가 `/bin/sh -c`로 넘기는 명령은 `$0`이 `/bin/sh`이므로, 그 폴더를 `[ -d … ]`로 검사합니다.
```

```iadd
verdict: fixed 783b66ea
location: `agentory/threads/1796129243-a-gh-stand-in-spins-for-ever/frame/design.md`
answer: The finding holds. The framer's fold `783b66ea` removed the `check: apps/desktop/test/gh-stand-in.test.ts` line from both `to` values of `frame/design.md` *Rule changes*, which now read as the paste-ready fix writes them; the case keeps its place in *Scope* item 2 and in phase 1's *Verified by* cell, and the pass changed no code for the finding. The evidence's command, `git grep -n -F 'check: apps/desktop/test/gh-stand-in.test.ts'`, run again at `4ed8c65f`, prints only `trail/rounds/round-1.md:17` and `:20`, this record's own quotes of the line, which are the proofer's text and stand, and no line of `frame/design.md`. The pass's own commit `4ed8c65f` writes the work item's `changelog.md`, which no finding named. `node apps/desktop/scripts/tests-reading.mjs` over `frame/design.md` and `changelog.md` printed no test file, so no suite file was owed a run, and no unit adds behaviour, so no mutation run was made. The read of the range: `agentic range agentory/threads/1796129243-a-gh-stand-in-spins-for-ever --from 6d39d8ab --out <scratch>/fix-1/range.txt` printed `agentic range: 6d39d8abcb46ba74414f7acb9d38db8a785d6d51..4ed8c65fa35dac9e5ad6df009871529df8a7620f`, `wrote: <scratch>/fix-1/range.txt, 352 lines` and `bound: 40 lines, printed hunks cut at it: 0`. Read to its last line, it holds the hunks of `changelog.md`, `frame/design.md` and `round-1.md`, and `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole; HEAD contradicts no statement in them, so no correction was made. The range rewords no rule of the tree, since the fold removed a `check:` line of the design and no rule's words, so no `git grep` sample was owed.
```

## Confirmations

What matched: *Scope* item 1 and H2. The phase record and the frame claimed that the lock's wait ends once the script is gone and exits with a code other than 0. `apps/desktop/test/chain-run.ts:241` tests `[ -e "$0" ] || exit 1` inside the `until mkdir` loop, before each `sleep`. A call whose folder stands gets past the bar at each poll and behaves as before. A call whose folder is gone exits 1 and has printed nothing, since no line before the lock writes. The change stays inside `writeGhStandIn`, and `standingWorld` (`chain-run.ts:473`) writes the same text, which reaches the folder `gh` that the orphans of the issue ran from (read).

What matched: the means of S1 (A18). The phase record claimed that the stand-in runs `sleep` only in the lock's wait before it holds the lock. Read at `chain-run.ts:236-241`, the lines before the lock run `k=`, `a=` and `mkdir`, and no `sleep`. The launcher's wrapper (`apps/desktop/scripts/test-in-electron.mjs:93`) runs no `sleep` either. So the note `waits` that the stand-in `sleep` touches (`gh-stand-in.test.ts:46`) says the call is in the lock's wait, and the case reads it with `chain-run.ts#until`, not with a time (read).

What matched: S1 and the fold of `3453fed3`. The case renames the folder and then removes the renamed one (`gh-stand-in.test.ts:67-69`). After the rename `$d` names no folder, so `mkdir "$d/lock"` fails for a call with no bar too. The call cannot write into the renamed folder while `removeFolder` removes it. The 1-second bound carries the comment that `docs/testing.md` *Waits* asks for, at `gh-stand-in.test.ts:70` (read).

What matched: the phase record's seen red. Read without the bar, the old loop at `chain-run.ts:241` has nothing that ends it once `$d` is gone. The race at `gh-stand-in.test.ts:71` then gives "still running", and the case fails at line 72, the line the phase record names (read). The round did not run the red run again.

What matched: S3. The cleanup that stops the call by its process id is pushed before the case waits for the note (`gh-stand-in.test.ts:53-59`). Cleanups run in reverse (`gh-stand-in.test.ts:19-21`), so the kill and its wait for `close` come before the check of `ghStandInAt` and before `made.remove` (read).

What matched: S2. The case reads that the call has not ended and has noted no call. It then removes the lock and reads the whole answer of `pr view` with the arguments of `VIEW_FIELDS` (`gh-stand-in.test.ts:79-91`) (read). The file passed 2 of 2 in this round's run (executed, *Probes*).

What matched: *Scope* item 3, H1 and Done when 3, checked by this round's own search. The search of S4 printed nothing and exited 1. A wider search for every shell loop under `apps/desktop/test` that holds neither bar printed only the loops G5 puts out of scope. Those are the `while :` loops of `chain-handover-cut.test.ts:198` and `daemon-panes-claude.test.ts:236`, the `for` and `while read` loops, the counting loop of `daemon-panes-sessions.test.ts:48`, `fixtures/printer.sh`, and the two waits for a file to go in `fixtures/claude-auth-stand-in/claude:23` and `fixtures/sample-cli.sh:29` (executed, *Probes*). The search is built from what makes such a wait, a loop of a shell text. A loop in another language is the part it does not reach. `fixtures/rerun-unstarted/gh.mjs` and `fixtures/claude-stand-in/prompt.cjs` were read for one, and neither waits on a file.

What matched: each bar against its loop. The hooks of `chain-pull-request.test.ts:680`, `daemon-restart.test.ts:474`, `daemon-word.test.ts:79,298,479`, `records-place.test.ts:193` and `worktree-stands.test.ts:121` are made by `standIn`, so they test `$0`. The wrapper's `. "$0.body"` needs that path to resolve for the stand-in to run at all, so the bar cannot end a wait whose file stands. The commands handed to `/bin/sh -c` test a folder. That folder is `$OUT` in `chain-gate.test.ts:211,255`, made by `outside()`, which only its cleanup removes (`chain-gate.test.ts:47-51`). It is `made.base` in `chain-handover-pane.test.ts:194,224,253,355`, and `on.made.base` in `daemon-work-items-pane-stage.test.ts:140`. No line of those cases removes the folder before it writes `go` (read).

What matched: the phase record's listing. `node apps/desktop/scripts/tests-reading.mjs` over the ten paths of `490c43fd` printed 50 files: 7 of the layer `logic`, 10 of `process`, 26 of `pty` and 7 of `app`. That is the count the phase record gives (executed).

What matched: `routing.md` names the cut `5e71528b`, which is the merge base of the target with `origin/release/v0.3.2` (executed: `git merge-base`). The quotes of `pr.md:3-4` are the `Judgment` and `Grounds` cells of `frame/plan.md:64` word for word, and `pr.md:5` says what A12 decides (read). The repository holds no pull request template and no contribution guide, so nothing else is asked of `pr.md`.

What matched: the new test against its group. No other case covers the lock's wait of `writeGhStandIn`. The cases that use the stand-in, in `chain-pull-request.test.ts` and `daemon-pull-request.test.ts`, read the daemon's calls and not the wait, so the new file covers nothing its group already covers (read). The test files declare no `TARGET` of `agentic layout --pairs`, and the constant of that name in `chain-answers.test.ts:14` is a round's target text.

The run of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." So no file is owed a one-subject line. `agentory/config.json` holds no `File length` key, and `chain_check.py` printed nothing for one.

`chain_check.py` printed no notice at a line of `frame/design.md` naming a test pin or a copy.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the desktop suite, its built-app layer and the typecheck. The crafter handed over with the suite labelled `unverified`, and the label is honest, since the phase ran only the files that read its paths. | `node scripts/gate.mjs` | the orchestrator |
| The runs of S5 and S6, which the phase record claims passed in its 43-file and 7-file runs at `490c43fd`. The round carried them as claims and did not run them again. | `trail/phases/phase-1.md:29-30` | the orchestrator's broad run |
| Whether the failure of "tries a change whose commit keeps failing again after a wait that doubles at each failure" in the phase's 43-file run is a case that fails under load or a defect. The phase changed nothing that case's hook runs, and the case passed 14 of 14 alone. `gh issue list --search` found no issue that names it. | `apps/desktop/test/daemon-route-commit.test.ts:489`; `trail/phases/phase-1.md:29` | the orchestrator, which the phase's hand-back named |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts`, in `apps/desktop` at 6d39d8ab | exit 0; 1 file, 2 of 2 cases passed, in 1.7 s; `git status --short` printed nothing afterwards |
| the search of S4 (`frame/design.md:71`), from the top at 6d39d8ab | printed nothing, exit 1 |
| `git grep -n -P 'do sleep\|; do\b\|\bdo\\n\|\bdo$' -- apps/desktop/test`, with the lines that hold `[ -e "$0" ]` or `[ -d ` left out | printed the out-of-scope loops that the confirmation of *Scope* item 3 lists, and no wait for a file to come |
| `node apps/desktop/scripts/tests-reading.mjs` over `git diff --name-only 490c43fd~1 490c43fd`, with the first line of each printed file counted | 50 files: 7 `logic`, 10 `process`, 26 `pty`, 7 `app` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the top | exit 0; no file named |
