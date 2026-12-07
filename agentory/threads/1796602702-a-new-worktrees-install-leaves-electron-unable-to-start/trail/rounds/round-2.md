# Review round 2: 1796602702-a-new-worktrees-install-leaves-electron-unable-to-start

```iadd
target: b0f86a41, fixes 6d2951f6..b0f86a41
```

This is the verifying round after round 1's fix pass. Its target is the diff from `6d2951f6`, round 1's target, to `b0f86a41`: the fix commit `6dd72e91`, the record commits `cc34a2c9` and `e8b4fcdf`, the close commit `b0f86a41`, and `f03e0dde`, which is round 1's own record. `origin/release/v0.5.0` still stands at `788d64d4`, the branch's merge base, so the range holds no merge of the base. The round read the work item's records whole at the target, every hunk of the range, `apps/desktop/scripts/installed-electron.mjs` and `apps/desktop/test/installed-electron.test.ts` whole, `main()` of `apps/desktop/scripts/test-in-electron.mjs`, `shellQuote` in `apps/desktop/src/daemon/hooks.ts:99-102`, and Electron 45.3.3's own `index.js` and `install.js` under `node_modules/.pnpm`. `agentory/parity.json` is not declared, so no parity comparison ran.

Carried from round 1, as coordinates and not as verdicts: where the launcher calls the module (`test-in-electron.mjs#main`), that `suiteTurn` returns at once on `OWLERY_TEST_TURN=held` (`suite-turn.mjs:259`), and the round's own scratch layout. The round did not re-judge the axes round 1 confirmed outside the fix diff, which are *Scope* items 1 and 4, H2, S7, `## Removes`, and `scripts/suite-reads.mjs`. Each fact below about the fix diff was opened at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So the round judges no file's subjects for it. The chain check printed no notice at a line of `frame/design.md`, and no line for the `File length` key.

## Findings

### 1. Round 1's close block of finding 2 never closes its fence, so the chain check reads finding 2 as open and hides the rest of the record

```iadd
severity: must
kind: acted-on record
location: `agentory/threads/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start/trail/rounds/round-1.md:87`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree` at `b0f86a41` before this record was written; executed `grep -n '^```' agentory/threads/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start/trail/rounds/round-1.md`; read `agentory/threads/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start/trail/rounds/round-1.md:87-91`
regression: round-1#2
```

Why it matters: the unit is the close block of round 1's finding 2, which `b0f86a41` wrote into `round-1.md`. The frame asks the launcher's sentence to name the command that restores Electron (`frame/design.md` S4 and S5, `frame/plan.md` *Phases* row 2). The fix quoted that command in the code, and the code holds (see `## Confirmations`). The defect came from the close block written into the record: it opens with a fence at line 87, holds `verdict:` and `answer:` at lines 88 and 89, and then has no closing fence. The listing of fence lines prints line 87 as the file's last fence.

The chain check reads the record this way. It printed `round-1.md:87  a fence opened here never closes, so every line after it is hidden from the reader`. It also printed `round-1.md:51  ### 2. The command the sentence names breaks where the package's folder holds a space — no close block, so the finding is open`. So the check reads `verdict: fixed 6dd72e91` of finding 2 as absent. At a ready pull request the check would refuse the open finding, and the next reader of `round-1.md` sees `## Confirmations`, `## Not judged` and `## Probes` as the body of a code block. Only the fence is wrong. The `verdict:` and `answer:` lines themselves state what the fix did, and this round confirms them below.

The fix inserts one line of three backticks between line 89, the `answer:` line, and the blank line 90 before `## Confirmations`:

````markdown
```iadd
verdict: fixed 6dd72e91
answer: Applied the paste-ready fix after reading it against the code: … The part the sample did not reach: other sentences that name the command in words other than `install.js`.
```

## Confirmations
````

The `answer:` line stays as it stands; the ellipsis above stands for its unchanged text.

```iadd
verdict: fixed aa6ee90e
location: `agentory/threads/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start/trail/rounds/round-1.md:90`
answer: The orchestrator inserted the closing fence after line 89, as the finding gave it; the chain check now reads round 1's finding 2 as closed `fixed 6dd72e91`.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the launcher writes its sentence before it takes the machine's turn, and a case now holds that order. `installed-electron.test.ts:134-145` runs the launcher of a copied tree without `OWLERY_TEST_TURN`, with `OWLERY_TEST_TURN_PORT=no port` and a `pty` file selected by the word `held`. It expects exit 1 and the sentence alone on the error output. The round showed it red by another edit than the fix pass used. In the round's clone of `b0f86a41`, the check and `require("electron")` were moved from the top of `main()` to just after `suiteTurn`. The file then failed in that one case alone, 1 failed and 10 passed, and its failing line is the turn's own, `held starts without the machine's turn: port no port could not be bound (ERR_SOCKET_BAD_PORT).` (executed). With the launcher as it stands, the file passed 11 cases (executed). The fix pass claimed it showed the case red by putting an `await suiteTurn(...)` before the check; the round's edit differs and gives the same verdict. The fix adds a case and no unit, replaces no mechanism and fixes no race, so its `answer:` owes no list of what replaced code handled and no window. The first bullet of `gaps.md` `## Not done` is gone, as the finding asked.

```iadd
confirms: round-1#2
```
What holds: the command the sentence names is one word of a POSIX shell's line. `installed-electron.mjs:10-12` defines `shellWord`, and `:31` builds `restore` with it, which both sentences use (`:35`, `:37`). `shellWord` is the same body as `shellQuote` in `apps/desktop/src/daemon/hooks.ts:100-102`, as its docstring says (read). The probe written again from round 1's `## Probes` row ran the command each sentence names through `sh`, `bash` and `zsh`, for a folder holding a space, one holding a single quote, and an S5 package with `path.txt` and no binary. Each of the nine runs exited 0 and ran the package's `install.js` (executed). Of the cases, `installed-electron.test.ts:50` and `:69` pin both sentences with the quoted path, and `:53-59` pins the escape of a quote. That escape is the branch only the new case reaches, since a path with no quote leaves the `replace` a no-op. The fix pass's `agentic mutate` run over `shellWord`, 3 mutants, 3 red and 0 survived, stands in `fix-1/mutate.log` of the work item's scratch folder (read). The fix adds a helper and replaces no mechanism. The `answer:` lists the statements of the command's form, by a search the finding itself calls a sample. The search `git grep -n -F "install.js" b0f86a41 -- apps README.md README.ko.md docs` printed the module's `restore` line and the cases alone (executed). `changelog.md` now states the quoted form, which is what the code writes (read). This close holds. Finding 1 above is about the record's fence around this close, and not about the fix.

What matched: S4, S5 and S10 on an installed Electron, after the fix. In the round's clone of `b0f86a41`, installed with `pnpm install --frozen-lockfile`, the launcher was run on `test/layers.test.ts` in three states. Each time it exited 1 with no line on its standard output and wrote the sentence with the quoted command. The command, taken from the sentence and run through `sh -c`, exited 0 and left `path.txt` and the binary standing. The states were `path.txt` set aside with `dist/` whole, `path.txt` and the binary removed with the rest of `dist/` standing, and the binary removed with `path.txt` standing (S5). After the three, the launcher passed `test/layers.test.ts` with exit 0 (executed).

What matched: the orchestrator's observation that the sentence for a missing `path.txt` says "path.txt and dist/ are missing" where `dist/` stands whole. The round judges it no finding, on three grounds. First, the code keeps the frame's promise word for word. S4 asks the sentence to say "that `path.txt` and `dist/` are missing because Electron's download did not run or did not finish there". S9 gives S4's sentence to an install cut during the download or the extraction. `install.js` extracts into `dist/` and writes `path.txt` last (`install.js:86-98`), so a cut extraction leaves `dist/` in part, and the frame gave that state this sentence. Second, `dist/` stands whole without `path.txt` only where a person or a probe set the file aside, since `install.js` writes nothing else that removes it. Third, the reader's act is right in every state. `install.js` reads `path.txt` before it accepts an install (`install.js:58-74`), so the named command extracts again whatever `dist/` holds. The round's three states above show it, and the orchestrator's run (`fix-1/orchestrator-realpath.txt`) shows it for `dist/` whole. A sentence that said only "path.txt is missing" where `dist/` stands would be more exact, and is a change to S4's wording, so it would go through a fold and not a finding.

What matched: the records the fix range changed. The `changelog.md` bullet states the quoted command and the reason for it, which is what `installed-electron.mjs:31` writes. The new `gaps.md` `## Not verified` row claims the fix pass ran 4 files and 46 cases, which `fix-1/green.log` holds (read). The new *Judgments of the run* row claims real-path runs of S4 and S10 at `e8b4fcdf`. The kept output `fix-1/orchestrator-realpath.txt` holds the sentence's command, its exit 0, `path.txt` written again, and the launcher's exit 0 after. It does not print the first launcher run's exit code. That run's exit 1 is what the round's own run above shows at `b0f86a41`, whose code is the same. So HEAD contradicts no sentence of the row.

The `gaps.md` row names S4, S5, S10 and S7, while its act and the orchestrator's run cover S4 and S10. That is no finding. S5's sentence ends with the same `restore` string as S4's (`installed-electron.mjs:31`, `:35`, `:37`), and the fix did not change S7's sentence. The row also stays open though the *Judgments* row records its runs as taken. Its reader is the orchestrator, who closes it, and an open row given to it does nothing wrong.

What matched: each new case against its group. The case of the turn covers an order no other launcher case reaches, since `launch` passes `OWLERY_TEST_TURN=held` and `launcherTree` makes no `test/` folder (`installed-electron.test.ts:113-117`, `:101-111`). The case of the quote covers the escape branch of `shellWord`, which the two sentence cases do not reach.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The launcher with #977's refusal of an empty list of files in place. #977 has not merged into the base at this target, so the order the plan's `left to the build` row leaves open is not read with both changes standing | `apps/desktop/scripts/test-in-electron.mjs#main`, after the merge of the base that brings #977 | The round that reads that merge of the base, as `frame/plan.md` *Overlap with the release* says this work's rounds read the launcher with both changes in place |
| The whole suite, the repository-wide lint and the typecheck. The suite stays `unverified`, and the label is honest: `gaps.md` `## Not verified` names the files no phase and no fix pass ran, and gives them to the orchestrator | the work item's whole diff | The orchestrator, at its broad run (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| An install whose Electron download goes over the network, its time and its failure on a hosted runner | the install steps of `.github/workflows/check.yml` | The orchestrator, from the pull request's `check` run, as `gaps.md` `## Not verified` row 2 gives it |

## Probes

| Command | Result |
|---|---|
| `pnpm install --frozen-lockfile` at the top of `round-2/clone`, a `git clone --no-local` of `b0f86a41` under the work item's scratch folder, through the session's heavy-command lock | exited 0, and Electron's package held `path.txt` and `dist/` |
| `node scripts/test-in-electron.mjs test/installed-electron.test.ts` in `apps/desktop` of that clone, through the lock | 1 file passed, 11 cases |
| The same run, with the check and `require("electron")` of `main()` in the clone's `test-in-electron.mjs` moved to just after `suiteTurn`, the edit then taken back with `git checkout` in the clone | 1 failed and 10 passed. The one red case is "writes the sentence before it takes the machine's turn, in a run that would take one", and its diff holds `held starts without the machine's turn: port no port could not be bound (ERR_SOCKET_BAD_PORT).` (confirms round-1#1) |
| `node round-2/test_tmp_quote.mjs` in the work item's scratch folder | the clone's `electronProblem` named `node '<tmp>/My Projects/node_modules/electron/install.js'` and `node '<tmp>/it'\''s here/node_modules/electron/install.js'`, and the S5 package's command in the same form. Each of the three commands, run through `sh`, `bash` and `zsh`, exited 0 and ran its `install.js` (confirms round-1#2) |
| `bash round-2/test_tmp_realpath.sh`, through the lock | its first run read no command from the sentence, because of a BSD `sed` pattern of the probe's own, and left the clone's package without `path.txt` and its binary. The corrected run first restored the package with `install.js`, exit 0. Then, with `path.txt` aside and `dist/` whole, with `path.txt` and the binary removed, and with the binary removed alone, the launcher exited 1 each time with no standard output and the quoted command. Each command, run through `sh -c`, exited 0 and left `path.txt` and the binary standing. The launcher then passed `test/layers.test.ts`, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree | exited 0, and named no file past the guide that the change grew |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`, before this record was written | printed the unclosed fence at `round-1.md:87` and round-1#2 as open (finding 1), and no notice at a line of `frame/design.md` |
