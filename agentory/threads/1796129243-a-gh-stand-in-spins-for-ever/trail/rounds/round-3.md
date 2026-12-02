# Review round 3: 1796129243-a-gh-stand-in-spins-for-ever

```iadd
target: b60979ed, fixes 51d02a40..b60979ed
```

This is a verifying round after a merge of the base. The range `51d02a40..b60979ed` holds three commits of the branch's own and one merge. The branch's own commits are records alone: the record of round 2 (`305d08ee`), the broad gate's record (`8ea3b943`) and the inspection (`8427448a`), as `git log --ignore-submodules=none --no-merges --name-only 51d02a40..b60979ed ^origin/release/v0.3.2` prints them (executed). The merge `b60979ed` takes `origin/release/v0.3.2` at `77c9999f`, its second parent, which brought #632, #585, #631 and #628 into the branch (executed: `git rev-parse b60979ed^2 origin/release/v0.3.2`, `git log --oneline 5e71528b..origin/release/v0.3.2`).

The round read the merge's resolution, which `git show --remerge-diff --ignore-submodules=none --format= b60979ed` prints for one path, `apps/desktop/test/chain-gate.test.ts`, as the spawn prompt says. It then held the work item's promises and the records a later step acts on against the merged tree. What the merge brought in from the base is other work items' text, and the round reviewed none of it beyond that hold.

Carried from rounds 1 and 2, not re-derived: where the stand-in's lock wait stands (`apps/desktop/test/chain-run.ts:241`), where each bar of *Scope* item 3 stands, and the runs of phase 1 that round 1 carried as claims. The merge changed neither `chain-run.ts` nor `gh-stand-in.test.ts` (executed: `git diff --stat 5e71528b origin/release/v0.3.2`). Round 2 had no finding, so no finding was closed, and no `confirms:`, `regression:` or `reopens:` line is owed.

## Findings

None. The resolution keeps both sides' intent. The merged tree holds every bar the work item promises, and it contradicts no sentence of the records a later step acts on where the sentence's reader would then do something wrong.

## Confirmations

What matched: the resolution at `apps/desktop/test/chain-gate.test.ts:255`. The orchestrator claimed that it kept #628's notes and added this branch's guard to the loop. At the branch's side (`8427448a`), `FAILS_ONCE` held `while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]` and no note. At the base (`77c9999f`), it held both lines `echo … > "$OWLERY_GATE_NOTES"` and the old loop `while [ ! -e "$OUT/go" ]`. The resolved line holds both notes, the `touch` of `.failed`, the guarded loop and `exit 3`, and the doc comment is #628's, which says each run leaves a note (read; executed: `git show --remerge-diff`). The bar keeps H1's form for a command handed to `/bin/sh -c`: it tests the folder `$OUT` with `[ -d … ]` on the loop's own line. `$OUT` is made by `outside()` (`chain-gate.test.ts:47-51`), and only the case's cleanup removes it. The case that runs the command (`chain-gate.test.ts:256-292`) writes `go` while `$OUT` stands and removes nothing before it, so the wait ends at `go` as before (S5). The case's assertion at line 272 compares the stage's command with the constant `FAILS_ONCE` itself, so the guard changes nothing it reads (read).

What matched: S5 for the resolved file, run. `node scripts/test-in-electron.mjs test/chain-gate.test.ts` in `apps/desktop` of the round's clone at `b60979ed` passed 21 of 21 cases. Scenario F, which runs `FAILS_ONCE`, is among them. Afterwards `pgrep -fl 'owlery-gate-case-'` printed nothing and exited 1, so no command of the file outlived it (executed, *Probes*).

What matched: S1, S2 and S3 against the merged tree. The merge changed `apps/desktop/vitest.config.mts`, which adds the reporter `scripts/test-failures.mjs` to every run. `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` at `b60979ed` passed 2 of 2 (executed, *Probes*).

What matched: S4 and *Scope* item 3 against the merged tree. The search of S4 (`frame/design.md` *User scenarios & acceptance*), run from the top at `b60979ed`, printed nothing and exited 1 (executed). The class of waits that #628 and #631 could bring in was listed from what makes such a wait, a polling loop of a shell text, by two commands. First, `git diff -U0 5e71528b origin/release/v0.3.2 -- apps/desktop/test`, kept to added lines that hold `do sleep`, `; do `, `until `, `while ` or `setInterval`, printed two shell waits (executed):

- the base's own `FAILS_ONCE`, which the resolution barred;
- the gate of `chain-command-stages.test.ts:433`, `while [ -d "$HOME" ] && [ ! -e "$HOME/go" ]`, which already held its bar at `5e71528b` (`chain-command-stages.test.ts:408` there) and where #628 added only the notes.

Second, G5's method, `git grep -n -E 'do sleep|; do ' -- apps/desktop/test` at `b60979ed`, with the lines that hold `[ -e "$0" ]` or `[ -d ` left out, printed only the loops G5 puts out of scope (executed). Those are the `while :` loops of `chain-handover-cut.test.ts:198` and `daemon-panes-claude.test.ts:236`, the counting loop of `daemon-panes-sessions.test.ts:48`, the `for` and `while read` loops, and the two waits for a file to go in `fixtures/claude-auth-stand-in/claude:23` and `fixtures/sample-cli.sh:29`. The other stand-ins the base added hold no wait for a file to come (read):

- the `git` stand-ins of `daemon-reads-build-commits.test.ts:146` and `:175`;
- the `pnpm` stand-in of `gate-reruns.test.ts:53`, whose `exec sleep 30` ends by itself, as the answers `hangs` and `stubborn` that *Scope* puts out do;
- the preload `fixtures/signal-at-discovery.cjs`, which holds no loop.

The held `git` of `daemon-reads-build-commits.test.ts:126` is `daemon-run.ts#heldGit`, whose wait already tests `[ -e "$0" ]` (`daemon-run.ts:159`). This list is built from shell loops. A loop in another language is the part it does not reach, and the base's new `.cjs` fixture was read for one.

What matched: the bar the base's auto-merge kept in `daemon-restart.test.ts`. #631 changed the file in other cases, and the hook's wait at `daemon-restart.test.ts:500` still reads `while [ ! -e '…' ] && [ -e "$0" ]` (read). The file is of the layer `app`, and the round did not run it (*Not judged*).

What matched: the records a later step acts on, read at `b60979ed` against the merged tree, each to its end. The records are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. The work item has no `pr.<lang>.md`, since both language keys of `agentory/config.json` read English.

- The merge changed no file under `docs/` (executed: `git diff --stat 5e71528b origin/release/v0.3.2 -- docs CLAUDE.md` printed nothing). So *Stand-ins* and *대역 스크립트* still stand where `## Rule changes` names them.
- No other work item at `b60979ed` names those sections in its `## Rule changes`. The load-flake item names *The runs of a work item* of `docs/testing.md` and its edition. The others name `docs/design.md`, `docs/iadd.md`, `docs/roadmap.md` and `docs/architecture.md` (executed: an `awk` over every `frame/design.md` of `agentory/threads/`).
- `changelog.md`'s second item says each wait of G2 holds a bar, and the search of S4 above holds it at the merged tree.
- The *Overlap with the release* row of #441, #443, #444 and #448 (`frame/plan.md:49`) said that item merges first and that this work's one line in `daemon-restart.test.ts` merges with the base. Both hold at `b60979ed`.

One sentence of the records is contradicted by the merged tree and changes nothing its reader does. `frame/plan.md:52` says #535 "none meets this work", and #628, its fix, changed the same `FAILS_ONCE` line this work bars, which made the merge's one conflict. The sentence served the order of merges. #628 has already merged, and its conflict is resolved, so no reader would now do anything different by it.

The run of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the worktree's top named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." and exited 0 (executed). `apps/desktop/test/chain-gate.test.ts` holds 624 lines at the target. `agentory/config.json` holds no `File length` key.

The range adds no test of this work item, so no new test is read against its group.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate after the merge. `trail/gate.md` records `run: 305d08ee against 5e71528b`, and the merge brought code under `apps/desktop/src/`, `apps/desktop/test/` and `scripts/`, so the broad gate is owed again at HEAD. The crafter's suite label `unverified` stays honest: this round ran two files and no whole suite. With this round nothing stays open. What comes due is the orchestrator's broad run at the merged head, or the pull request's checks standing in for it, as the plugin's `skills/code-review/orchestration.md` gives a merge after the newest broad run. The plugin's `chain_check.py --worktree` exited 0 at this tree with this record in it. | `node scripts/gate.mjs`; `trail/gate.md` | the orchestrator |
| `daemon-restart.test.ts`, a file of the layer `app` that the merge changed on both sides by auto-merge. The round read its barred wait and did not run it, since it needs the built app. | `apps/desktop/test/daemon-restart.test.ts:500` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-gate.test.ts`, in `apps/desktop` of a `git clone --no-local` at b60979ed after `pnpm install --frozen-lockfile` | exit 0; 1 file of the layer `pty`, 21 of 21 cases passed, in 29.4 s |
| `pgrep -fl 'owlery-gate-case-'`, after that run | printed nothing, exit 1 |
| `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts`, in the same clone | exit 0; 1 file of the layer `process`, 2 of 2 cases passed |
| the search of S4 (`frame/design.md` *User scenarios & acceptance*), from the worktree's top at b60979ed | printed nothing, exit 1 |
| `git diff -U0 5e71528b origin/release/v0.3.2 -- apps/desktop/test`, kept to added lines with `do sleep`, `; do `, `until `, `while ` or `setInterval` | two shell waits, `chain-command-stages.test.ts:433` and the base's `FAILS_ONCE`, each with a bar at b60979ed; the other lines were comments and the titles of cases and of a `describe` |
| `git grep -n -E 'do sleep\|; do ' -- apps/desktop/test` at b60979ed, with the lines that hold `[ -e "$0" ]` or `[ -d ` left out | only the loops G5 puts out of scope |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the worktree's top | exit 0; no file named |
