# Review round 2: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

```aicd
target: 28a049679, fixes 624940494..28a049679
```

This is a verifying round after a withheld inspection's repair and a merge of the base. It opened round 1's record first. The range holds the merge `668a1b6a8` of `origin/release/next` at `1a4d116b6`, which is #602 merged as #1775. So the round reviewed what `skills/code-review/merge-round.md` names. The first part is the branch's own commits, which `git log --ignore-submodules=none --no-merges -p 624940494..28a049679 ^origin/release/next` prints. Those are `854c845a0`, `817f3c65f`, `13e42113a`, `23109bad8` and `0c9f16f10`, which touch the work item's records alone; `128bebf11`, which changes the helper `apps/desktop/test/left-child.ts`; and `28a049679`, which changes `docs/architecture.md`, `docs/testing.md`, their Korean editions, `changelog.md`, four operations of `frame/design.md` *Rule changes* and the helper's docstring. The second part is the merge's resolution, and `git show --ignore-submodules=none 668a1b6a8` prints no diff, so git resolved it alone. Stage 1 read issue #1620, those diffs and the code they call. It also read the merged tree where #602's reading of a run's leftovers meets this work's folders. Then it opened the work item's records.

Facts this round carried and did not re-establish: round 1's reading of the launcher, the runner and their folders at `624940494` stands as a coordinate. `git diff --stat 624940494 28a049679 -- apps/desktop/scripts apps/desktop/src/daemon/gate-folder.ts apps/desktop/src/daemon/chain-command-own-ends.ts apps/desktop/src/daemon/chain-main.ts apps/desktop/src/daemon/chain-command-here.ts` printed nothing. So neither the fixes nor the merge changed those units, and this round re-judged them only where the repaired sentences state them. Round 1's finding 1 stays closed `deferred #1774`, and this round does not write it up again. The merge did not touch `chain-main.ts`, the entry that finding names.

## Findings

## Confirmations

```aicd
confirms: round-1#2
```
What holds: the #615 row of *Overlap with the release* at `frame/plan.md:54` holds round 1's text word for word. Its "Merges first" cell reads "#615, merged as #1771". Its first cell names the three files both works change, and the target holds all three. The second row of *Judgments of the run* at `frame/plan.md:66` now ends "#615 first, and this work merges after it", so no judgment row says that a frame sentence no longer holds. The class is every statement in the frame of the order between #615 and this work. The phase 2 judgment row at `frame/plan.md:67` and H2's "(#1771)" at `frame/design.md:99` state the same order, and nothing in the frame states the old order. Read at `28a049679`.

What matched: whether the change does what #1620 asks. No unit that meets *Done when* 1 or 2 changed since round 1's target (the carried facts above). The two fixes `128bebf11` and `28a049679` change what the documents say of those units and how the helper's child starts, and no behaviour of the launcher or the runner. Read, and executed through the empty `git diff --stat` above.

What matched: whether the repaired sentences state what the code does. `docs/architecture.md:465` and its Korean edition now say that a runner's folder stays where the runner was killed, or where its removal failed, which the runner says in one line naming the folder. `gate-folder.ts#removal` (`apps/desktop/src/daemon/gate-folder.ts:76-84`) logs "the folder of a heavy command's run, `<folder>`, was not removed" and leaves the folder. Every way the runner leaves `run` reaches that removal: the `finally` at `apps/desktop/src/daemon/chain-command-own-ends.ts:249`, and the removal before the raise at `chain-command-own-ends.ts:183` for a signal during the wait. `docs/testing.md:186` and its Korean edition now say the same of the launcher. `suite-folder.mjs` writes one line naming the folder where its `rmSync` fails (`apps/desktop/scripts/suite-folder.mjs:127`), and both of the launcher's removals call it (`apps/desktop/scripts/test-in-electron.mjs:227`, `:249`). After the folder is made, the launcher makes no `process.exit` call that skips the `finally`. So each sentence drops the inspection's "only" and names the failed removal beside the kill. A test file on each paragraph's `check:` line holds the failed removal: `apps/desktop/test/heavy-run-command.test.ts:249` for the runner and `apps/desktop/test/suite-folder.test.ts:128` for the launcher. Those two tests check the documents' fact, not their wording. The four `to` texts of `frame/design.md` *Rule changes* (`frame/design.md:119`, `:129`, `:135`, `:140`) match the documents word for word, and `changelog.md:7` states the same fact. The round searched for the old universal with `git grep -n -E "stays only|only where the (runner|launcher)|끝난 때만|was killed"` over `docs`, `apps/desktop/src`, `apps/desktop/scripts`, `apps/desktop/role-bundle`, `scripts`, `CLAUDE.md`, `README.md` and the work item's directory. It printed only lines on other subjects, and the inspection's and round 1's quotes of the old sentences. This search is a sample under contract rules 12 and 19, since a sentence in other words escapes it. The round then read S3, S10 and S13 of `frame/design.md` and the docstrings of `suite-folder.mjs`, `gate-folder.ts` and `chain-command-own-ends.ts#run`, and each already names the failed removal or states no universal. Executed and read.

What matched: whether the helper's change holds what its commit says. `apps/desktop/test/left-child.ts:18-23` writes a script whose first command writes `started` into the case's folder. The program then waits for that file, for 30 s at most, before it writes `left.json` and exits. So the runner or the gate removes its folder only after the child's `/bin/sh` has opened the script. The open file then keeps the script readable after the folder is gone. The docstring at `left-child.ts:10` now says "for 30 s at most", which is what lines 22-23 do. The class is every helper of the suite that starts a detached child on a script in a run's folder and then ends. `grep -rn "detached: true\|unref()"` over `apps/desktop/test/*.ts` found no other helper of that shape. `left-processes.ts#leaves` already waits for its process's `.on` file before it ends. Probes P1 and P2 re-derived the commit's red run. Executed.

What matched: whether what worked before still works where the merge meets this work. #602's `gate-leftovers.ts#leftoversOf` (`apps/desktop/src/daemon/gate-leftovers.ts:110`) lists a run's leftovers in two ways: a process still in the group the command's shell led, or one whose arguments name the gate run's own folder. `daemon-gate.ts:416` and `chain-command-stages.ts:597` pass that folder as `gateFolder` made it, by its real path, and this work keeps `gateFolder` and its real path. A launcher inside a gate makes its `owlery-suite-` folder inside the gate's `tmp` and keeps that `TMPDIR` (`apps/desktop/scripts/suite-folder.mjs:106`). So a leftover of a gate's suite still names the gate's folder followed by `/`, which `holdsPath` matches (`gate-leftovers.ts:95`). A runner's `owlery-heavy-` folder and a launcher's `/tmp/owlery-suite-` folder are other paths directly in `/tmp`. `holdsPath` matches no folder whose name only begins with the gate folder's name, so no gate's reading names a heavy command's or a launcher's processes. #615's `gate-folders-left.ts` reads `owlery-gate-` alone (`apps/desktop/src/daemon/gate-folders-left.ts:16`), as the frame states. #602 added an assertion to the two cases that run `leavingCommand`: the committed record names exactly one process, the helper's `/bin/sh`. Probe P3 ran those two cases at the merged tree with `128bebf11`'s helper, and both passed. Read and executed.

What matched: whether the tests protect the fixes. The fix diff changes documents, records and a test helper, and it touches no seam between units of the product's code. Round 1 listed the seams and broke them, and the merge's resolution is empty. So no seam break was owed. P2 broke the helper's wait and P3 ran the merge's meeting point. Executed.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. Executed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the three `paired` lines round 1 printed, and the fix diff changes none of their cases. This round re-read each pair at `28a049679`. Each case of `apps/desktop/test/suite-folder.test.ts` tests `suite-folder.mjs#suiteFolder`, the launcher's plain Node module. Each case of `apps/desktop/test/gate-folder.test.ts` tests the daemon's `gate-folder.ts#gateFolder`. So each pair's two cases fail on different units, and each case stands:
- `gate-folder.test.ts:73` and `suite-folder.test.ts:131`, a parent that is a file: each tests its own unit's sentence. The launcher's names the folder the run's folder would stand in, and the gate's does not.
- `gate-folder.test.ts:47` and `suite-folder.test.ts:105`, the removal with all the folder holds: `suiteFolder`'s removal is the synchronous `rmSync`, and `gateFolder`'s is the asynchronous `removal`.
- `gate-folder.test.ts:109` and `suite-folder.test.ts:138`, a `tmp` that cannot be made: each tests that its own unit's `mkdtemp` folder is taken back.

Executed and read.

When this round leaves nothing open, the next steps are the orchestrator's. First come its runs on the real path, then the broad run at `28a049679`, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives. The newest run block of `trail/gate.md` is at `128bebf11`, before the merge brought #602's code. The inspector is spawned after those runs.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the lint at the merged tree, labelled `unverified`. This round ran only its probes. The gate's newest run is at `128bebf11`, before the merge with #602 | `trail/gate.md` | the orchestrator, at the broad run |
| Round 1's two `## Not judged` rows: whether a session under Claude Code's own sandbox runs the heavy commands, and which signal Claude Code's tool sends at a person's interrupt. The fix diff does not reach them, and this round did not judge them again | `trail/rounds/round-1.md` *Not judged* | the orchestrator, at its runs on the real path |

## Probes

All three runs were made in `<clone>`, a `git clone --no-local` of the branch at `28a049679` in this round's scratch folder, with the worktree's two `node_modules` folders copied in. Each edit was made through the `Edit` tool and restored with `git -C <clone> checkout`. Afterwards, `git -C <clone> status --porcelain` printed nothing. No `owlery-gate-`, `owlery-heavy-` or `owlery-suite-` folder stood in `/private/tmp`, and no `left.sh` process ran.

| Command | Result |
|---|---|
| P1: the helper's child delayed by 0.5 s, `spawn("/bin/sh", ["-c", "sleep 0.5; exec /bin/sh \"$0\" \"$1\"", script, out], …)` at `apps/desktop/test/left-child.ts:19`, then `node scripts/test-in-electron.mjs test/heavy-run-command.test.ts -t "S8 of #1620"` in `<clone>/apps/desktop` | exit 0, `Tests 1 passed \| 13 skipped (14)`: the program waited until the delayed child had opened its script |
| P2: the same delay, and the wait at `left-child.ts:23` stopped with `while (false && …)`, the helper's ending as it stood before `128bebf11`, then the same command | exit 1, `Tests 1 failed \| 13 skipped (14)`. S8's case failed at the command line: it read `/bin/sh -c sleep 0.5; exec /bin/sh "$…` where it expected `/bin/sh /private/tmp/owlery-heavy-<id>-<characters>/tmp/left.sh <out>`, so the program ended before its child had opened the script |
| P3: `node scripts/test-in-electron.mjs test/chain-gate.test.ts test/chain-command-stages.test.ts -t "S6 of #604"` in `<clone>/apps/desktop`, the two cases where #602's record of leftovers meets this work's helper | exit 0, `Tests 2 passed \| 60 skipped (62)` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `<root>` | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `<root>` | exit 0, three `paired` lines, judged under `## Confirmations` |
