# Review round 2: 1797646415-the-ledger-can-be-read-only-inside-the-app

```aicd
target: 7c798b76f, fixes 59feadae0..7c798b76f
```

This is a verifying round. It opened `trail/rounds/round-1.md` first, then issue #76 and its comment of 2026-12-19, which cuts the issue's first part as *Done when* items 2, 3, 4 and 6, then `routing.md`. It reviewed `git diff 59feadae0..7c798b76f`: the fix commits `77a022aa1`, `3acbc33e5` and `5d4830be3`, and the orchestrator's commit `7c798b76f`, with the code the fix diff calls. The range holds no merge of the base: `git merge-base origin/release/v0.11.0 HEAD` printed `ace24d6d8`, the release branch's tip, as at round 1. The work item's records were read after stage 1, each whole at the target.

Carried from round 1, not established again: round 1's verdicts on the code outside the fix diff, which this round does not review again; the coordinates of round 1's evidence, opened again where the fix diff touches them; and the mutation claims of `trail/phases/phase-1.md` and `trail/phases/phase-2.md` for the seams outside the fix diff. Every verdict below was reached at `7c798b76f`.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/daemon-ledger-export.ts:47` gives `NOT_READ.noWorktree`, "Its worktree is gone, so its records were not read.", where `existsSync(item.worktree)` is false, before it looks for the work item's directory. Without that line, a missing folder reaches `decision-record.ts#workItemDirectory`, which gives null through `records-place.ts#rootOf` (`records-place.ts:209-211`), and the section said `NOT_READ.noDirectory`. That is the defect, and the new case of `apps/desktop/test/daemon-ledger-export.test.ts:139` asserts the third section's sentence `toEqual([NOT_READ.noWorktree])`, so it fails on that path. The close's claim that the case was seen red holds by that reading. The fix adds a branch and replaces no mechanism. The finding is no race and holds no `recurs:` line, so the close owes no list beyond its case. `existsSync` is the repository's way to ask whether a work item's folder stands (`daemon-work-items.ts:367`, `daemon-resume.ts:140`). The case removes a copy of the world's worktree after `started()` and before the request. No watcher of the daemon reads a worktree's folder (`grep -rln "fs.watch\|watch(\|chokidar" src/daemon` printed no such module), and the commit poll is set to 60 s, so nothing of the daemon moves between the removal and the request. The logic case of A5 iterates `Object.values(NOT_READ)`, so the new sentence's place in a section is held with no change there. The documents' sentence "or whose records it could not read, says so" and the changelog's "or whose records were not read" cover the new cause. Read.

```aicd
confirms: round-1#2
```
What holds: the second case of `apps/desktop/test/ledger-copy.test.ts` sets a `MutationObserver` on the status line before the press (`:116`), and asserts that a text holding `ledgerReadingSays(<name>)` came before the one holding the copied sentence (`:121-124`). Round 1's search, run again, now prints `test/ledger-copy.test.ts:16` and `:122` beside the lines it printed then. `sidebar.ts#showStatus` sets `status.textContent` at each `tell`, which is a child-list change the observer notes even where the text repeats. So dropping `renderer/ledger-export.ts:19` leaves `reading` at -1 and fails `toBeGreaterThan(-1)`, as the close's mutation claim says. The read of `window.statusSeen` comes after `app.until` saw the copied sentence. The observer's callback runs as a microtask after the change, before any later evaluation, so the note of the copied sentence stands when it is read, on any machine's speed. Read and executed.

```aicd
confirms: round-1#3
```
What holds: `docs/architecture.md:328` and `docs/architecture.ko.md:328` now open with the press as the only way the ledger of a whole repository leaves the app. The next sentence names the pull request's body and its one work item's costs, citing the rule above by its opening words. The bold sentence then has one reading beside that rule. The frame's two `to` lines of `## Rule changes`, `frame/design.md:124` and `:129`, are byte for byte the documents' lines 328, read by a script that compared each `to` with each line of both documents. The correction row on `frame/plan.md` *Judgments of the run* stands for the decision, as `skills/implement/orchestration.md` asks of a rewrite of `## Rule changes`. The changelog's item says the same. Round 1's three searches, run again at the target, print `frame/design.md:93`, A11's sentence of the request, which holds, and lines of `trail/rounds/round-1.md` and `frame/plan.md:70`, which quote the old wording. They print no statement of the old fact in the documents, the frame's `to` lines or the changelog. A search on the words is a sample: a statement in other words escapes it. Executed and read.

What matched: the change does what the issue's first part asks, for the part the fix diff touches. *Scope* out 3 and A5 have a listed work item whose worktree is gone say why its records were not read, and the section now gives that cause its own sentence. The rule's universal no longer contradicts the body's cost section. Read.

What matched: what worked before still works. The new branch returns before `workItemDirectory` only where the folder does not stand, so a worktree that stands reaches the same path as at round 1. The second case of `ledger-copy.test.ts` keeps every assertion it held and adds the observer before the press. Read.

What matched: the fix diff touches no seam between modules that a break could cut. Its code is one branch inside `sectionRecords`, a unit the fix adds and whose mutation run the close claims, and one value of `NOT_READ`. Its other lines are a case, an assertion and documents. So no break was owed. Read.

One subject: `apps/desktop/src/daemon/github.ts` It still holds the reach to GitHub of the pull request stage and the body it composes. Its growth past the guide is the cut of `backSection` into `backBlocks`, which the export calls and which stays the body's writing, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It still holds the window's connection and the table that sends each kind of the daemon's messages to its handler. Its five added lines are one import, the `ledgerExport` handler and the refusal's hand-over in the `error` handler, all wiring, and the fix range does not change the file.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed, each judged at the target:

- `paired bodies 15 tokens`, `view-ledger-export.test.ts:6` "says, while the daemon reads, whose ledger it reads", with eighteen cases of other files: the case stands. It holds the words of `ledgerReadingSays`, which `ledger-copy.test.ts:122` now uses through the press but asserts no wording of, and the shared shape is one call compared with one string.
- `paired bodies 32 tokens`, `view-ledger-export.test.ts:10` "says that the ledger is on the clipboard as Markdown, and of how many work items, one or several (A10)", with six cases of other files: the case stands. It holds both counts of `ledgerCopiedSays`, the singular and the plural, which no other case holds.
- `paired titles 13/16`, `daemon-ledger-export.test.ts:234` and `:240`: both stand. They hold the close at two different git calls: the head's read, after which no read of that work item's records starts, and the records' read, after which no read of a further work item starts. The fix moved them by twelve lines and changed neither.
- `paired titles equal`, `view-menus.test.ts:92` and `:208`: both stand. The first holds a work item's menu and the second a repository's, each in its own `describe`.

The command printed no line for the case the fix range adds at `daemon-ledger-export.test.ts:139` or the case it changes in `ledger-copy.test.ts`. Read against its group, the new case holds `NOT_READ.noWorktree`, which no other case of the file reaches. The first case's third section holds `NOT_READ.noDirectory` for a worktree that stands.

## Nits

| What differs | Location |
|---|---|
| The third correction row opens with "Which frame statement this corrects:" and names `trail/phases/phase-1.md`, "the four sentences of `NOT_READ`". A phase record is no frame statement, and a count of what the build produced takes no correction row (`skills/implement/orchestration.md` *A name is not folded*). No reader builds, runs or settles from the phase record's count, and the row's statement, five sentences, holds at the target (`apps/desktop/src/daemon/ledger-export.ts:32-38`). | `agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target, which contract rule 2 keeps from the round and which the fix pass hands over unverified | the broad gate at `7c798b76f` | the orchestrator |
| Whether the new case of `apps/desktop/test/daemon-ledger-export.test.ts` and the changed case of `apps/desktop/test/ledger-copy.test.ts` pass at the target. The round took no run whose only question is that, and judged each by reading | `apps/desktop/test/` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0; named `apps/desktop/src/daemon/github.ts` at 805 lines, 800 at the merge base, and `apps/desktop/src/renderer/renderer.ts` at 914, 909 at the merge base |
| `git diff --quiet 59feadae0 HEAD -- apps/desktop/src/daemon/github.ts apps/desktop/src/renderer/renderer.ts`, at `<root>` | exit 0: the fix range changes neither file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0; four lines, each judged under `## Confirmations` |
| `grep -rn "ledgerReadingSays" test src`, at `<root>/apps/desktop`, round 1's finding 2 run again | `test/ledger-copy.test.ts:16`, `:122`, `test/view-ledger-export.test.ts:3`, `:7`, `src/renderer/ledger-export.ts:10`, `:19` and `src/renderer/view/ledger-export.ts:8` |
| `git grep -n -i -F "nothing but"` over `docs/architecture.md`, `docs/roadmap.md`, the work item's directory and `apps/desktop/src`, filtered for `ledger` and `press`, `git grep -n -F "그 누름" -- docs agentory` and `git grep -n -F "takes the ledger out" -- .`, round 1's finding 3 run again | the documents' line 328 in the new wording, `frame/design.md:85`, `:93`, `:124`, `:129`, `frame/plan.md:70`, `renderer/ledger-export.ts:5` and lines of `trail/rounds/round-1.md`; no statement of the old wording outside the round record and the correction row |
| A script that compared each `to: **` line of `frame/design.md` with each line of `docs/architecture.md` and `docs/architecture.ko.md` | the English `to` stands as a line of `docs/architecture.md`, and the Korean `to` as a line of `docs/architecture.ko.md` |
| `grep -rln "fs.watch\|watch(\|chokidar" src/daemon`, at `<root>/apps/desktop` | `session-log.ts`, `daemon-machine.ts`, `machine-turns.ts`, `daemon-releases.ts` and `turn-socket.ts`; none watches a work item's worktree |
| No break of a seam ran | the fix diff touches no seam between modules, as `## Confirmations` says |
