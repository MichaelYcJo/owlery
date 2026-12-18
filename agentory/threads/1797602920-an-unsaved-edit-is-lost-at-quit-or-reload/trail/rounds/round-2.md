# Review round 2: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

```aicd
target: 7e8f3ad4e, fixes a4763e051..7e8f3ad4e
```

This is the verifying round for what came after round 1's record at `a4763e051`. The range holds the fix pass `56b521187`, the orchestrator's `3040c912e`, `3242e27b0` and `7e8f3ad4e`, and the phase-3 follow-up `00df820d8` and `9c3c4157a`. It holds no merge of the base (`git log --merges a4763e051..7e8f3ad4e` printed none). The round read the code and the records in the branch's worktree. It ran its breaks in `<clone>`, a `git clone --no-local` of the branch at `7e8f3ad4e` in the round's scratch directory, with the dependencies installed there by `pnpm install --frozen-lockfile`.

Facts carried from round 1 rather than re-established: where the subject of the unsaved edits lives (`apps/desktop/src/daemon/daemon-unsaved-edits.ts`, `apps/desktop/src/daemon/unsaved-edits.ts`), and that the repository's runner is `scripts/test-in-electron.mjs`. The round ran round 1's search of the writes of `archivedAt` again rather than carrying its class. Every verdict below was reached at `7e8f3ad4e`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` named one file, `apps/desktop/src/renderer/renderer.ts`, at 909 lines against 902 at the merge base. The fix range does not change it (`git diff --stat 0ae662fa3 7e8f3ad4e -- apps/desktop/src/renderer/renderer.ts` printed nothing). Its line is under `## Confirmations`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed one line: `unasserted apps/desktop/test/unsaved-edit-kept.test.ts:406`. This is the case that round 1 judged at line 404, which moved by two lines because the file's opening comment grew. The case stands. It holds no `expect`, but it asserts through `kept` and `noneKept` (`apps/desktop/test/unsaved-edit-kept.test.ts:96-110`), which wait through `until` and throw where the daemon never keeps the text or never lets it go. The new case of the complete quit drew no line.

The one open row of `gaps.md` `## Not verified`, the restart into an update through Electron's updater, is a row of a promise that a later act applies first. The update runs only from an installed app that holds the published release into a later one. So the update cannot run before the merge, and an app started in the background cannot update itself. `frame/plan.md` *Phases* row 3's cell names the reading before the merge (the case of the update's word, against a stand-in for the main process's handler), the act (the first update of an installed app holding this release) and its party (the person who installs it, read by the next release's orchestrator). The row names the same act and the same party, so the open row is no finding. Read: `frame/plan.md:45`, `gaps.md:7`, `apps/desktop/src/main/main.ts:139`.

## Findings

### 1. The row of "Quit Owlery Completely…" left `gaps.md` *Not verified* without the word `closed`

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/gaps.md:7`
evidence: executed `git show 9c3c4157a -- agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/gaps.md` and `git diff a4763e051 7e8f3ad4e -- agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/gaps.md`; read `gaps.md:3-7`, `frame/plan.md:73`, `trail/phases/phase-3.md:109-130`
```

Why it matters: at `a4763e051`, `gaps.md` *Not verified* held two rows that gave the orchestrator a run. One of them read: "\"Quit Owlery Completely…\" hands each unsaved text to the daemon before the daemon ends: read, not run." `9c3c4157a` removed that row. No line the range adds carries the same item, and no line names it `closed`. The plugin's `skills/implement/SKILL.md` *4. The closing memo holds only what the diff cannot show* ends a row by marking it: the Item cell opens with `closed`, and a row is never deleted. `skills/code-review/SKILL.md` makes each row that left without the word a finding.

The run did happen. `00df820d8` adds the case, and `trail/phases/phase-3.md:109-130` records it, and this round broke it red (`## Probes`). But the memo no longer shows that the run was owed or how it closed. The inspector reads `## Not verified`, and `agentic pr-body` copies it into the pull request. A reader of the memo or of the body sees one open row and does not see that a second run was owed and then taken.

Add the row back below the open row of `gaps.md` *Not verified*, marked closed:

```markdown
| closed "Quit Owlery Completely…" hands each unsaved text to the daemon before the daemon ends. Run at `00df820d8` as the last case of `apps/desktop/test/unsaved-edit-kept.test.ts`: the case holds a hand-over in the page, chooses the menu's entry and presses the dialog's button, reads the daemon still running after 500 ms, and reads the edit coming back with the text typed last after a new start of the app on the same folder of user data. A break that drops the hand-over on the quit's path alone fails it at that read (`trail/phases/phase-3.md`). | the crafter's run at `00df820d8`, recorded in `trail/phases/phase-3.md` |
```

```aicd
verdict: fixed 7be01c312
answer: The row of "Quit Owlery Completely…" stands again in `gaps.md` *Not verified*, below the open row, as the round wrote it, its Item cell opening with `closed` and naming the run at `00df820d8` that closed it. The last sentence of `## Not done` now says the orchestrator filed the disk's writes as #1576, which the round's nit named. The fix touches the work item's records alone.
location: `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/gaps.md:8`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both writes of a time to `archivedAt` that the letting go did not follow now let the edit go. These are `recover` at `apps/desktop/src/daemon/daemon-archive.ts:192` and `removing` at `apps/desktop/src/daemon/daemon-archive.ts:298`. `git grep -n "archivedAt: [^n]" 7e8f3ad4e -- apps/desktop/src/daemon` prints three writes to a work item, `:190`, `:244` and `:296`, and each is followed by `letGoUnsavedEdit`. The other lines it prints write no work item. `git grep -n "setWorkItem(" 7e8f3ad4e -- apps/desktop/src` lists no other call that writes `archivedAt`, apart from the two restores, which set it to null. In `recover` the call runs for each work item a store belongs to. Every such work item is archived from that line on, and `UnsavedEditStore.drop` does nothing for a work item that holds no edit (`apps/desktop/src/daemon/unsaved-edits.ts:142-147`), so an archived work item's start changes nothing else. The daemon listens only after `recovered` settles (`apps/desktop/src/daemon/daemon.ts:247`), so no client sees the edit between the subject's sweep and `recover`. The fix replaces no mechanism, is no fix of a race, and its finding holds no `recurs:` line. The round broke each call alone with `agentic mutate`, and each break was red in the new case of `apps/desktop/test/daemon-unsaved-edits.test.ts`. The break of `recover` failed at `:200` and the break of `removing` failed at `:185`, each with `expected 'README.md' to be null`, which is the read after its own path. Executed.

```aicd
confirms: round-1#2
```
What holds: the case "does nothing at a request that arrives after the daemon's close, and sends no answer made after it (U14)" stands in `apps/desktop/test/daemon-unsaved-edits.test.ts:249-271`. Round 1's executed line was run again with each `isClosed` check of `apps/desktop/src/daemon/daemon-unsaved-edits.ts` (`:78` and `:87`) removed alone, under the two files of the store and the subject. Neither break passes now. The check before the request failed at `:270` with `expected [ [], null ] to deeply equal [ [], 'README.md' ]`, and the check before the answer failed at `:266` with `expected [ [ { …(3) } ], 'README.md' ] to deeply equal [ [], 'README.md' ]`. The case covers what no other case of its group covers, since the other cases watch a socket that the daemon's close ends. Executed.

```aicd
confirms: round-1#3
```
What holds: the store's rule in `docs/architecture.md:352` and `docs/architecture.ko.md:352` ends with a link to `docs/product.md` *File explorer and editor* and its Korean edition, each anchor naming a heading that stands (`docs/product.md:135`, `docs/product.ko.md:135`). The `to` values of `frame/design.md:129` and `:134` were rewritten in place to the same words, under the correction row `frame/plan.md:72`. The finding's searches, run at `7e8f3ad4e`, print the sentence of when an edit goes in `docs/product.md:163`, `docs/product.ko.md:163`, the `to` values of that rule at `frame/design.md:110` and `:120`, and round 1's own record, and nowhere else. The chain check run at the target printed no notice at `frame/design.md`. The searches are a sample, and a read of both rules found no other sentence that states the fact. Executed.

What matched: the fix range does what round 1 asked of it. An archive that git's removal left in part lets the edit go before the lists go out, and a daemon's start that ends an archive lets it go before the daemon listens (`apps/desktop/src/daemon/daemon-archive.ts:188-197`, `:293-301`). The subject has a case for U14's second half. The store's rule links to the product's rule in place of stating it again. Read and executed, as the confirmations above state.

What matched: what worked before still works. The fix adds one call after each of two writes, and it changes no answer, no refusal and no order of the lists. In `removing` the lists still go out once, after the letting go, and the error is still thrown to `archiveWorkItem`, which answers with it. The orchestrator's commits and the follow-up's record change no code. The follow-up's change to the case of U2 opens the main process's inspector at the second start. No assertion of that case reads the inspector. Read: `apps/desktop/src/daemon/daemon-archive.ts:173-301`, `apps/desktop/test/unsaved-edit-kept.test.ts:717-741`.

What matched: the tests protect the fix range, and the new case of the complete quit can fail and holds what its title says. The fix range touches two seams, the archive subject's calls into the subject of the unsaved edits, and the round's breaks of both were red. The new case `apps/desktop/test/unsaved-edit-kept.test.ts:744-775` passed alone at the target. Under a break of `apps/desktop/src/renderer/removal.ts:463` that skips the hand-over only where the end is a complete quit, it failed at `:761`, `expect(alive(first)).toBe(true)`, the read that the daemon still ran 500 ms after the press. The restart's case shares `endDaemon` and does not catch that break (`trail/phases/phase-3.md:116-117`, read as a claim), so the new case covers a path its group did not cover. The case runs the menu's entry, the dialog, the main process's stop of the daemon and its quit (`apps/desktop/src/main/daemon-control.ts:56-68`) with no stand-in. It waits until both the app and the first daemon are gone, and then reads the edit back from a daemon a new start of the app started. Executed.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's connection, its screens and the table that takes each kind of the daemon's messages to its handler; the work item adds one import, three entries of that table and one line of its refusal entry, which route the new answers to `apps/desktop/src/renderer/unsaved-edits.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|
| The memo's last sentence says that the hand-back names the disk's writes to the orchestrator, "who decides whether to file it", while `frame/plan.md` *Judgments of the run*, the row of 2026-12-19 on the disk's writes, says that the orchestrator filed them as #1576. | `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole, the repository-wide lint and the typecheck at the target: `unverified`. The round ran only its breaks and the new case's baseline. | the broad run of `node scripts/gate.mjs` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/daemon/daemon-archive.ts --replace <recover's call of letGoUnsavedEdit> "" --replace <removing's call of letGoUnsavedEdit and the broadcast after it> <the broadcast alone> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts" --out <scratch>/mutants-archive`, in `<clone>/apps/desktop` at `7e8f3ad4e`, with the gate's `PATH` folder first | `baseline: the cases pass against the file as it is`; `2 mutants, 2 red, 0 SURVIVED`. Mutant 1 (`recover`) failed at `test/daemon-unsaved-edits.test.ts:200`, and mutant 2 (`removing`) failed at `:185`, each with `expected 'README.md' to be null`. |
| `agentic mutate src/daemon/daemon-unsaved-edits.ts --replace <the check before the request> "" --replace "if (!this.uses.isClosed()) this.uses.send(socket, message);" "this.uses.send(socket, message);" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts test/unsaved-edits.test.ts" --out <scratch>/mutants-closed`, in `<clone>/apps/desktop` | `baseline: the cases pass against the file as it is`; `2 mutants, 2 red, 0 SURVIVED`. Mutant 1 failed at `test/daemon-unsaved-edits.test.ts:270` with `expected [ [], null ] to deeply equal [ [], 'README.md' ]`. Mutant 2 failed at `:266` with `expected [ [ { …(3) } ], 'README.md' ] to deeply equal [ [], 'README.md' ]`. |
| `agentic mutate src/renderer/removal.ts --replace 'void handedOverBeforeEnd().then(async () => {' 'void (then === "quit" ? Promise.resolve() : handedOverBeforeEnd()).then(async () => {' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t "Quit Owlery Completely"' --out <scratch>/mutants-quit`, in `<clone>/apps/desktop` | `red: the cases failed against the mutation (exit 1)`. 1 failed and 18 were skipped. The case of the complete quit failed at `test/unsaved-edit-kept.test.ts:761`, `expect(alive(first)).toBe(true)`, with `expected false to be true`. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t "Quit Owlery Completely"`, in `<clone>/apps/desktop` at `7e8f3ad4e`, unbroken: the baseline of the break above, which `agentic mutate` with one pair does not run | `Tests  1 passed | 18 skipped (19)`. |
