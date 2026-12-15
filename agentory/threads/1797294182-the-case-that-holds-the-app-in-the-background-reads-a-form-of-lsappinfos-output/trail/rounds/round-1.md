# Review round 1: 1797294182-the-case-that-holds-the-app-in-the-background-reads-a-form-of-lsappinfos-output

```iadd
target: 060e56b30 against origin/release/v0.8.0
```

This is the work item's first round, so it carries no fact from an earlier round. Each verdict below was reached at the target. The work item has no frame, phase record, `gaps.md` or `changelog.md` at the target, and `routing.md` is the one record read at step 6. The round reads that the session built the change with Planning `none`.

## Findings

The round opens no finding.

## Confirmations

What matched: the change does what issue #1276 asks. The case at `apps/desktop/test/korean-input.test.ts:96-97` now reads the app's kind as `type="UIElement"`, the field of the block that macOS 27.3 prints. It also still reads `"ApplicationType"="UIElement"`, the line the runner's macOS prints. The case passed on this Mac, which runs macOS 27.3 (executed, the narrow run in `## Probes`). The probe reads the old line as `["UIElement"]` (executed). The `check` app job of run 49418070345 ran on the image `macos-26-arm64`, macOS 26.7.3. In that job `test/korean-input.test.ts` passed 19 tests with 1 skipped under the old reading, which held only where `-only` printed exactly that line (executed, the job's log).

What matched: the regex `(?:"ApplicationType"|\btype)="([A-Za-z]+)"` matches nothing else in the block. Over all 113 apps that `lsappinfo list` names, the `-only ApplicationType` output gave exactly one match each. That match agreed with the regex's one match on the same app's full block 113 times out of 113 (executed, `test_tmp_lsappinfo.mjs`). Across the listed blocks, the only key spellings like `type=` are `type=` and `fileType=`. The regex is case-sensitive and `fileType=` has a capital `T`, so it does not match (executed, same probe). `toEqual(["UIElement"])` asks for exactly one match. An output holding both forms, or neither, fails the case rather than passing it. A pid with no app prints an empty string, which reads as `[]` (executed, same probe).

What matched: the case cannot pass where the app has a Dock icon. A Dock icon is what `app.setActivationPolicy("regular")` gives in place of `"accessory"` at `apps/desktop/src/main/main.ts:89`. The round ran `agentic mutate` with that change, and the case failed at line 97 with `expected [ 'Foreground' ] to deeply equal [ 'UIElement' ]` (executed, the mutation run in `## Probes`). The failing line names the guard the case holds, which is the app's kind. The app's pid is the Electron main process that `BuiltApp.start` spawns (`apps/desktop/test/built-app.ts:440`, `apps/desktop/test/built-app.ts:468-470`, read).

What matched: what worked before still works. The diff changes one assertion, and every other line of the case and of the file stands as at the base (read, the diff). The case's other assertion, `app.focusedAtStart`, is unchanged (read, `apps/desktop/test/korean-input.test.ts:98`).

What matched: the tests protect the change. The diff splits no module, and it removes and moves no case. It does narrow one assertion, from equality with one line to one reading of the kind. The round broke the seam that assertion holds, the activation policy at `apps/desktop/src/main/main.ts:89`, and the case failed (executed, the mutation run).

What matched: `skills/code-review/when-a-case-acts.md` was opened for the changed case. The case sends the app no act. It reads a state that the app sets before it is ready (`apps/desktop/src/main/main.ts:88-89`). `BuiltApp.start` returns only after the page opened, and `beforeAll` opens the pane after that (`apps/desktop/test/built-app.ts:441-454`, read). The diff changes how the output is parsed and not when it is read.

What matched: no other place in the repository reads `lsappinfo`. A search found its one call at `apps/desktop/test/korean-input.test.ts:96` (executed, `git grep -n -i lsappinfo`). A sample search covered the calls of named macOS tools from `apps/desktop/src`, `apps/desktop/test`, `apps/desktop/scripts` and `scripts`. It found only `ps`, `pgrep` and `sw_vers`. The `ps` calls of the app's code, at `apps/desktop/src/daemon/daemon-chain-start.ts:418`, `apps/desktop/src/daemon/heavy-runs.ts:117` and `apps/desktop/src/daemon/machine.ts:25`, name their fields with `-o <field>=` (read). `sw_vers -productVersion` is read only as a string in a record (`apps/desktop/test/korean-pane.ts:461`, read). This search is a sample. A reader of a tool outside the list it names, or of a tool called through a variable, escapes it.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. So the round owes no line of one subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line and exited 0, so the round owes no line of a case standing.

The new comment at `apps/desktop/test/korean-input.test.ts:94-95` says macOS 27.3 "prints the whole block". On this Mac, the `-only ApplicationType` output is the block's form with `type` alone filled in. Its name, `bundleID`, the paths, `flavor` and `Version` stand as `[ NULL ]` (executed, `lsappinfo info -only ApplicationType` for Finder's pid). The comment's "from macOS 27.3" is likewise read from the issue, and no run showed what macOS 27.0 to 27.2 print. Neither phrase changes what the case holds, and this sentence records them as gaps of the comment.

## Nits

| What differs | Location |
|---|---|
| The issue line says `lsappinfo info -only ApplicationType <pid>` "prints the whole block". On macOS 27.3 it prints the block's form with every field `[ NULL ]` except `type`. | `agentory/threads/1797294182-the-case-that-holds-the-app-in-the-background-reads-a-form-of-lsappinfos-output/routing.md:18` |
| The *Order* line names #147's and #919's broad gates as coming after this item. That order is a state outside this branch, which a later act changes with no commit here (contract rule 19). The decision the work item made is to be taken first. | `agentory/threads/1797294182-the-case-that-holds-the-app-in-the-background-reads-a-form-of-lsappinfos-output/routing.md:21` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The claim that `pnpm run typecheck` exited 0. The typecheck belongs to the broad gate (contract rule 2). The repository's root defines no `typecheck` script. The script stands in `apps/desktop/package.json:14`, so the claim's command ran in `apps/desktop`. | `apps/desktop/package.json:14` | the orchestrator, by its broad run |
| The suite stays `unverified`. This round ran only the one case and one mutation run of it. The claim of 18 passed and 1 skipped for the whole file was not run again. | `apps/desktop/test/korean-input.test.ts` | the orchestrator, by its broad run |
| No run of the new reading on the runner's macOS 26.7.3. The round read the runner's form from the old reading's pass in run 49418070345 and ran the regex on that line as a string. | `apps/desktop/test/korean-input.test.ts:97` | the orchestrator, by the `check` app job on the pull request |
| Whether another case of the suite reads an output that the update to macOS 27.3 changed. The `ps` and `pgrep` forms were not run on this Mac, because the spawn prompt asks for no read of the process list. | `apps/desktop/src/daemon/machine.ts:25` | the orchestrator, by its broad run on this Mac |
| `changelog.md` is absent at the target. The statement of what the work item ships comes due before the preflight (`skills/code-review/gate-to-pull-request.md`, the paragraph on the pull request body). | `agentory/threads/1797294182-the-case-that-holds-the-app-in-the-background-reads-a-form-of-lsappinfos-output/` | the orchestrator |

Nothing is left open by this round. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.

## Probes

`<scratch>` below stands for this round's scratch directory.

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_lsappinfo.mjs`, run once | 113 apps listed. The `-only` reading gave one match for each, 47 `UIElement`, 47 `BackgroundOnly` and 19 `Foreground`, and agreed with the full block's reading 113 times. The string `"ApplicationType"="UIElement"` read as `["UIElement"]`. Pid 99999999 printed an empty string, which read as `[]`. The key spellings found were `type=` (113) and `fileType=` (108). |
| `lsappinfo info -only ApplicationType <Finder's pid>` and `lsappinfo info <Finder's pid>`, with `sw_vers` | macOS 27.3. The `-only` output is a block with `type="Foreground"` and every other field `[ NULL ]`. The full block holds `type="Foreground"` and `fileType="FNDR"`. |
| `node scripts/test-in-electron.mjs test/korean-input.test.ts -t 'stays in the background'` in `apps/desktop` | Exit 0: 1 passed, 18 skipped. |
| `agentic mutate src/main/main.ts --replace 'app.setActivationPolicy("accessory")' 'app.setActivationPolicy("regular")' --tests "node scripts/test-in-electron.mjs test/korean-input.test.ts -t 'stays in the background'"` in `apps/desktop` | Red: `AssertionError: expected [ 'Foreground' ] to deeply equal [ 'UIElement' ]`. `git status --porcelain` was empty before and after. |
| `gh run view --job 152111001493 --log` (the `app` job of run 49418070345) | Image `macos-26-arm64`, macOS 26.7.3. `test/korean-input.test.ts` passed 19 tests with 1 skipped under the old reading. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` | Exit 0. No file grew past the guide. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` | Exit 0, no line printed. |
| `pnpm run typecheck` at the repository's root, typed before the round weighed contract rule 2 | Exit 1: `ERR_PNPM_NO_SCRIPT Missing script: typecheck`. No typecheck ran. |
