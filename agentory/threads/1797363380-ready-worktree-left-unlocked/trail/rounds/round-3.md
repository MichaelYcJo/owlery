# Review round 3: 1797363380-ready-worktree-left-unlocked

```iadd
target: 1a971ade3, fixes 79e27a3a8..1a971ade3
```

This is a verifying round. Its range holds no merge of the base. It read round 2's record first, then issue #1327 and `routing.md`. Next came the diff `79e27a3a8..1a971ade3`, which changes no file under `apps/`: `git diff --stat 79e27a3a8 HEAD -- apps` printed nothing. It changes `README.md`, `README.ko.md`, `docs/design.md`, `docs/design.ko.md`, and the work item's `changelog.md`, `frame/design.md`, `frame/plan.md` and round 2's record. Only after that did it read the correction rows, the frame, `gaps.md` and the changelog. Every verdict below was reached at `1a971ade3`. This round carried round 2's reading of `apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.attempt` and `#ReadyKeeper.start`, since the fix range changes no code, and re-derived nothing else from round 2.

## Findings

No finding is open at this round.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the row *Removed by hand* of `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:80` now says the dialog shows no row for the worktree, that a start which can list the repository's worktrees removes any record git still keeps (G4) and the file lists it no more, and that a start which cannot keeps it listed until the first start that can. That is what `apps/desktop/src/daemon/ready-worktree.ts` `#ReadyKeeper.attempt` does at its unreadable-repository branch, and what the case "is listed as leaving at a start that cannot list its repository's worktrees" in `apps/desktop/test/ready-worktree-removal.test.ts` pins. The fourth correction row, `frame/plan.md:63`, names the row, quotes its old words and holds four cells. The row *Said in the Machine dialog* (`frame/design.md:79`) and the dialog's sentence (`apps/desktop/src/renderer/view/machine.ts:64`) say "where it can read the repository" and agree with it. `git grep -n -F "removes git's record" -- apps docs README.md README.ko.md agentory/threads/1797363380-ready-worktree-left-unlocked ':!*/trail/rounds/*'` printed only the two correction rows' own quotes and two lines of the phase records, which no later step acts on, the same set round 2 found minus `frame/design.md:80`. The close block's `answer:` claims what the diff holds. Read, and the grep executed.

```iadd
confirms: round-2#2
```
What holds: `docs/design.md:494`, `docs/design.ko.md:494`, `README.md:67` and `README.ko.md:67` name the line by what it holds, as round 2's four replacement texts gave it, and the sentence of what the next start does stands once in `docs/architecture.md:340` with its Korean edition and in `LEFT_BY_HAND`. `git grep -n -F "removes any record git still keeps" -- apps docs README.md README.ko.md` printed `machine.ts:64`, the two cases that pin the sentence and `docs/architecture.md:340`, and nothing in `docs/design.md` or a README. The `to:` texts of the two `change` operations on `docs/design.md` and `docs/design.ko.md` at `frame/design.md:116` and `:121` now equal the words the documents hold: a script that tests each `to:` of `## Rule changes` as a substring of its document's four candidates printed `True` for all four operations. The changelog's sentence now holds the exception for a listed folder a work item holds (`changelog.md:5`), which closes round 2's third nit. The build's `answer:` named a sample by words, and the class it covers is the statements of one fact in the shipped documents; a sentence of it in other words is the case of the dialog's own two pins, which this round re-read at `apps/desktop/test/view-machine.test.ts:79-94`. Read, and the checks above executed.

What matched: the change does what issue #1327 asks. The fix range changes only documents and records, so the three questions of stage 1 turn on the documents' being true of the code. `docs/design.md` says the dialog's row gives "why it was not removed and what the person does about it by hand", and `apps/desktop/src/renderer/view/machine.ts` gives the folder, the reason and `LEFT_BY_HAND`. The README says the same of the Machine dialog. Read.

What matched: what worked before still works, since no file under `apps/` changed in the range. Read: `git diff --stat 79e27a3a8 HEAD -- apps` printed nothing.

What matched: the tests protect the change. The range adds no behaviour; the sentence it removes from three documents stays pinned by the two cases that compare `LEFT_BY_HAND` whole, and the documents' `check:` lines at `frame/design.md:105-106` still name the four test files that hold the architecture document's rule. The range touches no seam between units, so no break is owed and none was run. Read.

One subject: `apps/desktop/src/daemon/daemon.ts`, named by `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` (995 lines, 994 at the merge base), is unchanged in this range. Its one added line is the wiring `leftWorktrees: () => this.ready.leftWorktrees()` into the uses of `MachineSubject`, and the file still holds only the root that builds each subject and hands it what it reads of the others.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged:

- `gated apps/desktop/test/machine-dialog.test.ts:445 … describe.skipIf(process.platform !== "darwin")`: the case stands. The group drives the built app, which runs only on macOS, and the file's other groups are gated the same way. The gate keeps no case out of a run the repository makes on macOS.
- `unreached export apps/desktop/test/ready-keeper.ts:28 Started`: the export stands. `Started` is the element type of what the exported `startOf` takes and `keeperOf` returns, so it names that type where callers use the helper.

## Nits

| What differs | Location |
|---|---|
| The third correction row still lists the `to:` text of the `## Rule changes` operations on `docs/design.md` and its Korean edition among the places "rewritten in place to the words the documents hold" with the sentence "removes any record git still keeps of it". After `1a971ade3` those two `to:` texts hold no such sentence, and say only what the person does by hand. | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md:62` |
| The first and third correction rows each run their quoted words into the statement that follows with no stop ("whose refusal the repair does not answer" The behaviour; "of the two `add` operations The sentence"), so the Judgment cell reads as one run-on sentence. | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md:60`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md:62` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app file with the new sentence and the other built-app files `tests-reading.mjs` prints for `apps/desktop/src/renderer/view/machine.ts`: this round ran none of them, and the range changes no code. | `apps/desktop/test/machine-dialog.test.ts:449` | the orchestrator's broad run |
| The whole suite, the repository-wide lint and the typecheck at the target. | `apps/desktop` | the orchestrator's broad run |
| Whether the dialog alone or a notification too should tell the person. It stays open with the dialog alone as its default. | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/questions.md` Q1 | a person |

## Probes

Each command ran at `1a971ade3` from `<root>`, the worktree of the branch under review. No break was made, since the fix range touches no seam.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` | exit 0: `apps/desktop/src/daemon/daemon.ts: 995 lines, past the guide of 800, and 994 at the merge base with origin/release/v0.9.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` | exit 0: the two lines judged under *Confirmations* |
| `git grep -n -F "removes any record git still keeps" -- apps docs README.md README.ko.md`, round 2's finding 2 class, run again | printed `machine.ts:64`, `machine-dialog.test.ts:449`, `view-machine.test.ts:79` and `:82`, and `docs/architecture.md:340` |
| `git grep -n -F "removes git's record" -- apps docs README.md README.ko.md agentory/threads/1797363380-ready-worktree-left-unlocked ':!*/trail/rounds/*'`, round 2's finding 1 line, run again | printed `frame/plan.md:62` and `:63`, `trail/phases/phase-1.md:19` and `trail/phases/phase-2.md:15`, and no line of `frame/design.md` |
| a script reading each `to:` line of `frame/design.md` `## Rule changes` and testing it as a substring of `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` or `docs/architecture.ko.md` | `True` for each of the four operations |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --worktree`, run after this record was written | see the hand-back |
