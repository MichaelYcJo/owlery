# Review round 2: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

```iadd
target: 7c17fc9a, fixes f728a89b..7c17fc9a
```

This is a verifying round. It answers the five findings round 1 closed, and reads the range `f728a89b..7c17fc9a`: the fix pass's commits `8c2ca805`, `f3a633dc`, `1a0feec2`, `8c3f8f12` and `c427ff92`, the close blocks at `670bafef`, the framer's folds at `a56f7ad1` and `7c17fc9a`, and the orchestrator's close of the screenshot row at `7a9a7b76`. The range holds no merge of the base. The code it changes is three test files: `apps/desktop/test/line-comment-spans.test.ts` (new), `apps/desktop/test/daemon-line-comments.test.ts` and `apps/desktop/test/daemon-run.ts`. Every other path it changes is a record of the work item.

Carried from round 1, not established again: where the H3 tables of each phase stand, that `## Rule changes` held 92 placed operations at `f728a89b`, the listing of cases by title that round 1 made at `fdd48cd3` and `f728a89b`, and the H3 script's count of rows per table for phases 1, 3, 4 and 7. This round placed the two new operations itself and counted the one table finding 3 named again. Every verdict below is this round's own.

## Findings

No finding. Each close of round 1 holds at `7c17fc9a`, and the folds and the fix pass broke nothing this round read.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `changelog.md` stands in the work item's directory. Its opening paragraph says that "the move itself makes no run shorter". Its bullet on the world store says that no group of files showed the saving apart from the spread of two runs of one tree. No sentence claims a time saving. The fragment ends with `### Process changes` and one row in the four columns of the plugin's `templates/records/process.md`. The row's sentence matches the sentence of `CLAUDE.md` *Work items across sessions and machines* at HEAD, which names "the layers `process`, `daemon`, `pty` and `app`". Its date matches the date of `a7329f69`, the commit that changed that sentence. The fragment names the span cases of finding 2 among the moves (`changelog.md:8`), and its other claims match the frame: the guard's end of a case in `logic` and `process`, the creation with no kind, and 32 to 1,014 ms for each shared build, as G13 gives it (read; executed `git log -1 --format=%ad --date=short a7329f69` and a `grep` of the sentence in `CLAUDE.md`). The bullet on the sorted files says the `process` and built-app files that the merges after work item (5)'s frame changed are sorted in the phase records. G6 lists `screenshots.test.ts` among those files, and *Scope* item 5 leaves it out because work item (5)'s phase 1 sorted it. A reader of the release note acts on neither wording, so this is no finding.

```iadd
confirms: round-1#2
```
What holds: `git diff f728a89b 7c17fc9a -- apps` shows the `describe` "the lines of a span" removed from `daemon-line-comments.test.ts` and added to `line-comment-spans.test.ts` with the same text, under `// layer: logic`. `spanAddress` and `spanLines` left the old file's import, and its other cases use neither name. The new file, the old one, and the two files that `node apps/desktop/scripts/tests-reading.mjs` names for them, `citations.test.ts` and `file-sizes.test.ts`, passed together: 39 cases, with the new file in `logic` (executed, `## Probes`). The two rows at `trail/phases/phase-4.md:118-119` read `logic`, name the new file, and give `#spanLines` and `#spanAddress`. The fix pass claimed two mutants, both red. Read against `apps/desktop/src/daemon/daemon-line-comments.ts:156-178`, `if (false) return "across"` turns the call for `now(3)` to `now(9)` from `"across"` into `"reversed"`. A side that is always `new` turns the last `spanAddress` call into `side: "new"` with no first number. Each assertion that reads those values fails (read). The fold placed the `check:` line the fix pass named: the operations at `frame/design.md:590-599` hold a `from` that stands once, as a whole line, at line 146 of `docs/product.md` and line 146 of `docs/product.ko.md`, each under the section the operation names. The fold's reading of the two lines in `docs/architecture.md` is right: line 329's rule states where comments are kept, and line 466's rule states how a send reaches the crafter. Neither states what the moved cases assert (executed, `grep -n -x -F` of the `from` and `grep -rn daemon-line-comments docs/`; read).

The class the fix pass left as a sample was the `async` cases of a `daemon` file that start no daemon. This round made that class whole by a probe. The probe was a setup file in a clone at `7c17fc9a` that makes the construction of a `Daemon` throw. Under it, the 60 `daemon` files ran with git allowed and panes refused. Of 645 cases, none passed. 512 failed, each with the probe's sentence. 133 were skipped in ten files, each because the file's own hook constructs a `Daemon`: `chain-gate`, `chain-inspection`, `chain-judgments`, `chain-pull-request`, `daemon-hand-git`, `daemon-line-comments`, `daemon-merge-pull-request`, `daemon-new-inspection`, `daemon-open-pull-request` and `pull-request-send`, each `.test.ts` (executed, `## Probes`). So every case of a `daemon` file that ran constructs a `Daemon`, and no case belongs in `process` or `logic`. That also holds the fix pass's claim that its 13 cases passing under the guard of `logic` each start a daemon. The 133 skipped cases were read by a sample of four bodies, and each reads a daemon's client (`chain-judgments.test.ts:48`, `daemon-hand-git.test.ts:36`, `daemon-open-pull-request.test.ts:388`, `daemon-line-comments.test.ts:152`). That part stays a sample (`## Not judged`).

```iadd
confirms: round-1#3
```
What holds: the table of `daemon-panes-claude.test.ts` in `trail/phases/phase-6.md` holds 14 rows. The file held 14 cases at `deeaf61c`: 13 `it` calls and the `it.each` at line 192. The new row names the `it.each` case by its opening words with `%s`, and the row above it now names the case at line 148 alone (executed, an `awk` count of the table's rows and a `grep` of the cases at `deeaf61c`).

```iadd
confirms: round-1#4
```
What holds: the *Verified by* cell of phase 5 in `frame/plan.md` names `git diff --stat 3e95a046 3f1b68a5 -- apps scripts`, which prints nothing. Phase 7's Status cell reads "built, `ec3a25bc`", with the files left going to #1043. *Scope* item 9 of `frame/design.md` now dates its sentence about the tree to `3f1b68a5`. `git grep -F '3e95a046 HEAD'` finds the old command only in `trail/rounds/round-1.md`, and `git grep -F 'part built'` finds no Status cell (executed). The judgment row of `a56f7ad1` says the store's code added 700 lines, and `git diff --shortstat 3e95a046 aa0469ba -- apps scripts` prints 700 insertions (executed).

```iadd
confirms: round-1#5
```
What holds: the docstring of `apps/desktop/test/daemon-run.ts#Answered` says that a creation with no kind is answered with `session: null`, which the type does not show. It also says that such a case reads only `requestId` and `workItem`, or reads the answer from `messages`. `git grep -n -F 'as every creation of the cases sends one' -- apps` prints nothing. Each place that takes `session` from `message("workItemCreated")` follows a creation that names a kind: the files `daemon-creation-panes`, `daemon-inbox`, `daemon-panes-agent-state`, `daemon-reads-branches-pane`, `daemon-panes-claude` and `daemon-repositories-panes`, each a `pty` file. `daemon-role-sessions-cases.ts#withWorkItem`, which may leave the kind out, reads only `workItem`. The two cases that read a null `session` read it from `messages` (`daemon-creation-no-pane.test.ts:22`, `daemon-panes-setup.test.ts:73`). `citations.test.ts` passed over the changed comment (executed; read).

What matched: the closed screenshot row of `gaps.md`. The orchestrator ran the screenshots at `a56f7ad1`. Between that commit and HEAD, no path that `Check inputs` selects for `screenshots` changed: `git diff --name-only a56f7ad1 7c17fc9a` names test files and records alone. The row was closed in place, with the word `closed`, and no other row left the memo (read, `git diff f728a89b 7c17fc9a -- gaps.md`).

What matched: the end-to-end case "keeps a removed line that starts or ends a span…" at `daemon-line-comments.test.ts:152`. Its H3 row sorts it `function now` in `daemon`. *Scope* item 3 sends away a case whose fact a light file already holds. Since `8c2ca805`, `line-comment-spans.test.ts` holds the values `spanLines` and `spanAddress` return. The case at line 152 holds more than those values. It reads a real commit's diff through the daemon, and it asserts the daemon's sentences `ACROSS_HUNKS` and `NO_SPAN`, which no `logic` case holds. So it is the one case that stays end to end, as *Scope* item 3 keeps one (read).

What matched: the fix pass is no phase, so *Scope* item 7 owes it no H4 row for the files it changed. The new file's two cases took 2 ms, and the logic layer's three files took 0.9 s together in this round's run. `daemon-line-comments.test.ts` took 10.4 s alone in the same run. The sentence of `trail/phases/phase-4.md:16` that keeps `daemon-line-comments.test.ts` "whole" states phase 4's commit. The rows at lines 118 and 119 name where the two cases went since then (executed; read).

One subject: `apps/desktop/src/renderer/renderer.ts` is 830 lines against 829 at the merge base, unchanged in this round's range. Its one added line is a null check in the handler of `workItemCreated`, and the file still holds the window's connection, its screens and the table that takes each message of the daemon to its handler, which its header names as its one subject.

The release branch moved past the branch's merge base: `f775876c` (#1048) merged into `origin/release/v0.6.0` and changes `CLAUDE.md`. `git merge-tree --write-tree HEAD origin/release/v0.6.0` reports a conflict in `CLAUDE.md`, beside the sentence on the launcher's slots that phase 1 changed. A merge of the base resolves it as `CLAUDE.md` *Work items across sessions and machines* states, and the round after that merge reads it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether each of the 133 cases skipped in this round's probe constructs a `Daemon` in its own body, beyond the file's hook that does. Four bodies were read. A case that reads none of its file's world and starts no daemon would need a lighter layer. | the ten files named under `confirms: round-1#2` | the inspector |
| The conflict of `CLAUDE.md` with `f775876c` on the release branch. | `CLAUDE.md`, the bullet that opens **The orchestrator keeps every work item that can start running** | the orchestrator, by a merge of the base and the round that reads it |
| The suite as a whole, the typecheck and the lint over the fix pass's three test files. The round ran four test files. | `apps/desktop/test/line-comment-spans.test.ts`, `apps/desktop/test/daemon-line-comments.test.ts`, `apps/desktop/test/daemon-run.ts` | the orchestrator, by its runs on the real path and then its broad run |

The broad gate is not this round's, and the suite stands `unverified` for this round. Nothing stays open from this round. What comes due is the orchestrator's merge of the base, then its runs on the real path and its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/line-comment-spans.test.ts test/daemon-line-comments.test.ts test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop` | exit 0; 4 files and 39 tests passed; `logic` 3 files, `daemon` 1 file, `daemon-line-comments.test.ts` 10.4 s |
| In a `git clone --no-local` at `7c17fc9a` under the round's scratch folder, with the worktree's `node_modules` linked: a setup file `test/test_tmp_no-daemon.ts` that makes `Daemon`'s construction throw, added to the project `daemon` of `vitest.config.mts`, then `node scripts/test-in-electron.mjs <the 60 files whose first line is // layer: daemon> --reporter=json` | exit 1; 645 cases: 0 passed, 512 failed each with the probe's sentence, 133 skipped in ten files whose hook failed with the probe's sentence. A run of `daemon-inbox-reads.test.ts` alone first showed the probe fails a case that starts a daemon (12 of 12 failed) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | named `apps/desktop/src/renderer/renderer.ts`, 830 lines against 829 at the merge base |
| `git diff --stat 3e95a046 3f1b68a5 -- apps scripts` | printed nothing, exit 0 |
| `git diff --shortstat 3e95a046 aa0469ba -- apps scripts` | 65 files changed, 700 insertions, 213 deletions |
| `git merge-tree --write-tree --name-only HEAD origin/release/v0.6.0` | a conflict in `CLAUDE.md` |
