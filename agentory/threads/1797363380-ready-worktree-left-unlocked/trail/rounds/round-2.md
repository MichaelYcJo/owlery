# Review round 2: 1797363380-ready-worktree-left-unlocked

```iadd
target: 79e27a3a8, fixes eaa9d2e40..79e27a3a8
```

This is a verifying round. Its range holds no merge of the base: `git merge-base HEAD origin/release/v0.9.0` printed `a8777687a`, the base's tip, the same as at round 1. It read round 1's record first. It then read issue #1327 through `gh issue view 1327` and `routing.md`. Next came the fix diff `eaa9d2e40..79e27a3a8` and the code that diff's sentence describes (`apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.leftWorktrees`, `#ReadyKeeper.start`, `#ReadyKeeper.attempt`, with the cases of `apps/desktop/test/ready-worktree-removal.test.ts` that hold each why). Only after stage 1 did it read the correction rows, the frame, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records and round 1. This round carried some facts from round 1 and re-derived none of them: the seams round 1 broke at `eaa9d2e40` and their results (round 1's `## Probes`), since the fix range changes none of those units, and what git 2.31.0's `builtin/worktree.c` does at a double `--force` and at `repair` (round 1's *Confirmations*). Every verdict below was reached at `79e27a3a8`.

## Findings

### 1. The frame's row *Removed by hand* still says the next start removes git's record and the file lists the worktree no more, where a start that cannot read the repository keeps it listed

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:80`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md`
evidence: executed `git grep -n -F "removes git's record" -- apps docs README.md README.ko.md agentory/threads/1797363380-ready-worktree-left-unlocked ':!*/trail/rounds/*'` at `79e27a3a8`; read `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:79-80`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md:62`, `apps/desktop/src/daemon/ready-worktree.ts:198-203`, `apps/desktop/src/daemon/ready-worktree.ts:544-577`, `apps/desktop/test/ready-worktree-removal.test.ts:101-131`
reopens: round-1#2
```

Why it matters: round 1's finding 2 listed the frame's lines 79, 80, 105 and 116 among the statements of the false fact that its fix owed. Its close says the orchestrator's correction row rewrites those lines. The correction row at `frame/plan.md:62` names *Data & interfaces* H2, the row *Said in the Machine dialog* and the `## Rule changes` texts. It does not name the row *Removed by hand*, and that row (`frame/design.md:80`) was not rewritten. It still reads: "when the person removes its folder by hand and the daemon starts, then the start removes git's record of it (G4, the folder gone with its lock kept), the file lists it no more, and the dialog shows no row for it." So for this one statement the close does not hold.

The row's Given is "the dialog names a worktree", which covers each of the three reasons the dialog gives. For one of them, a repository git could not list, the row is false. `ReadyKeeper.attempt` sets `why` to `unreadSays` where git cannot list the repository's worktrees (`apps/desktop/src/daemon/ready-worktree.ts:550-551`). With no folder standing it drops the name and keeps the folder in `leaving` (`:565-574`). A start that still cannot list the repository therefore removes no git record, and the file still lists the worktree. The case at `apps/desktop/test/ready-worktree-removal.test.ts:122-125` pins exactly that: the folder `ready`, which no longer stands, stays in `leaving` and is not named. The build is right. The dialog's sentence, which says "where it can read the repository", is right. The acceptance row now contradicts both.

Several readers act on this row. The inspector holds the tree to each acceptance row. A fix pass or a later framer that builds to it would drop a listed folder at a start that cannot read its repository, and git's record would then never be removed by Owlery. The settling session also reads the frame. The `git grep` above is a sample by words, since a statement in other words escapes it. It printed `frame/design.md:80`, the correction row's own quote at `frame/plan.md:62`, and `trail/phases/phase-1.md:19` and `trail/phases/phase-2.md:15`. The two phase lines record the build at its commit, and no later step acts on them. The snippet below covers `frame/design.md:80`, through a correction row and the row rewritten in place, as the orchestrator answered round 1. The row it gives has four cells.

```markdown
| 2026-12-16 | Which frame statement this corrects: `frame/design.md` *User scenarios & acceptance*, the row *Removed by hand*, its words "then the start removes git's record of it (G4, the folder gone with its lock kept), the file lists it no more, and the dialog shows no row for it". In their place: then the dialog shows no row for it. Where that start can list the repository's worktrees, it removes any record git still keeps of the worktree (G4, the folder gone with its lock kept), and the file lists it no more. Where it cannot, the file still lists the worktree, and the first start that can list them ends it. | A start that cannot list the repository's worktrees keeps a listed worktree whose folder is gone, and names it no more. | `apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.attempt`; `apps/desktop/test/ready-worktree-removal.test.ts` "is listed as leaving at a start that cannot list its repository's worktrees"; `trail/rounds/round-2.md`. |
```

The row of `frame/design.md` *User scenarios & acceptance*, rewritten in place:

```markdown
| Removed by hand | Given the dialog names a worktree, when the person removes its folder by hand and the daemon starts, then the dialog shows no row for it. Where that start can list the repository's worktrees, it removes any record git still keeps of the worktree (G4, the folder gone with its lock kept), and the file lists it no more. Where it cannot, the file still lists the worktree, and the first start that can list them ends it. | A `process` case of the keeper. |
```

```iadd
verdict: fixed 22c545cda
answer: The orchestrator's commit 22c545cda added the correction row and rewrote the row Removed by hand in place, so the row now says a start that can list the repository's worktrees removes git's record and a start that cannot keeps the worktree listed. This pass wrote nothing in frame/ and re-read nothing else for it.
location: `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md`
```

### 2. The sentence of what the next start does after a removal by hand stands in three documents and their Korean editions, so the chain check names the `## Rule changes` texts as copies

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:105`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:116`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:121`, `docs/design.md:494`, `docs/design.ko.md:494`, `README.md:67`, `README.ko.md:67`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree` at `79e27a3a8`, `skills/` being the plugin's; read `docs/architecture.md:340`, `docs/design.md:494`, `README.md:67`, `apps/desktop/src/renderer/view/machine.ts:64`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:105-121`
```

Why it matters: the chain check printed four notices at the `to` texts of `## Rule changes`:

- at `frame/design.md:105`: "this `to` repeats a passage of `README.md`: 12 of its runs of 15 words stand there, one of them "that folder by hand, the next start stops naming it and, where it can read"";
- at `frame/design.md:105`: "this `to` repeats a passage of `docs/design.md`: 6 of its runs of 15 words stand there, one of them "next start stops naming it and, where it can read the repository, removes any record"";
- at `frame/design.md:116`: "this `to` repeats a passage of `README.md`: 6 of its runs of 15 words stand there, one of them "next start stops naming it and, where it can read the repository, removes any record"";
- at `frame/design.md:116`: "this `to` repeats a passage of `docs/architecture.md`: 6 of its runs of 15 words stand there, one of them "next start stops naming it and, where it can read the repository, removes any record"".

Each operation is written, so the copied passage now stands in `docs/architecture.md:340`, `docs/design.md:494` and `README.md:67`, and in their Korean editions at the same lines. The passage is one fact: what the daemon's next start does once the person removes the folder by hand. Round 1's finding 2 showed what the copies cost. Its fix had to reach six documents and the code's constant to change that one sentence, and it still left a seventh statement standing in the frame (finding 1 above). The notices are new at this round because the fix made the sentence longer than 15 words. The copy itself stands since the frame: both `to` texts held the shorter sentence at `d9b733daa`. A `to` is a record a later step acts on: the build wrote each into its document, and the settle reads the documents against them. So the copy reaches the next edit of the fact as six places to find.

The fact has a home already: the rule of `docs/architecture.md` *State lives in three places*, which says what the daemon does, and the dialog's own sentence, `apps/desktop/src/renderer/view/machine.ts#LEFT_BY_HAND`, which two cases pin. The design row and the README can name the line by what it holds, as the frame's `to` said before the build filled the gap (`trail/phases/phase-2.md` *Gaps of the frame, filled*). The text below does that. `docs/architecture.md`, `docs/architecture.ko.md` and their `to` texts keep the sentence. The `to` of `docs/design.md` and of `docs/design.ko.md` take the new words through the orchestrator's correction row. The fix pass then runs the chain check again and reads that no notice of a repeated passage is left at lines 105 and 116.

In `docs/design.md:494`, and in the `to` at `frame/design.md:116`, in place of "why it was not removed and that once the person removes the folder by hand, the daemon's next start stops naming it and, where it can read the repository, removes any record git still keeps of it.":

```markdown
why it was not removed and what the person does about it by hand.
```

In `docs/design.ko.md:494`, and in the `to` at `frame/design.md:121`, in place of "폴더 아래에 지우지 못한 까닭과, 사람이 그 폴더를 손으로 지우면 데몬이 다음에 시작할 때 그것을 더는 적지 않고, 저장소를 읽을 수 있으면 git이 아직 가진 기록도 지운다는 것이 `--ink-muted`로 놓입니다.":

```markdown
폴더 아래에 지우지 못한 까닭과 사람이 손으로 할 일이 `--ink-muted`로 놓입니다.
```

In `README.md:67`, in place of "with its folder and why git did not remove it, and once you remove that folder by hand, the next start stops naming it and, where it can read the repository, removes any record git still keeps of it.":

```markdown
with its folder, why git did not remove it, and what you do about it by hand.
```

In `README.ko.md:67`, in place of "그 폴더와 git이 지우지 않은 까닭을 적고, 그 폴더를 손으로 지우면 다음 시작이 그것을 더는 적지 않고, 저장소를 읽을 수 있으면 git이 아직 가진 기록도 지웁니다.":

```markdown
그 폴더와 git이 지우지 않은 까닭, 그리고 손으로 할 일을 적습니다.
```

```iadd
verdict: fixed 85193a769
answer: Applied the four replacement texts as given, after reading each against the code: the sentence now stands in docs/architecture.md, its Korean edition and LEFT_BY_HAND in apps/desktop/src/renderer/view/machine.ts, and the design row and the README name it by what it holds. Ran the check target of the design section (test/view-approval-line.test.ts, test/view-inspection.test.ts, test/approval-line.test.ts) and test/citations.test.ts, 4 files and 71 cases passed, executed. README.md and README.ko.md hold no check line. git grep of "removes any record git still keeps" and of the Korean wording over apps, docs and both READMEs prints only machine.ts, the two cases that pin it, and docs/architecture.md:340 with its Korean edition, all kept as told; that list is a sample by words. The chain check still prints its two notices at frame/design.md:105 and :116, which wait for the orchestrator to rewrite those two to texts. The new design.md and design.ko.md to texts are in the hand-back.
location: `docs/design.md:494`, `docs/design.ko.md:494`, `README.md:67`, `README.ko.md:67`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: H1 at `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:89` now states the exception the start applies. A listed folder that a work item's worktree holds leaves the list untried, and each start tries each listed worktree whose folder no work item holds. That is what `apps/desktop/src/daemon/ready-worktree.ts:355-364` does. The correction row at `frame/plan.md:61` holds the same statement in four cells. Read.

What matched: the change does what issue #1327's third *Done when* item asks, and the fix range makes the dialog's sentence true. Each row of "Ready worktrees not removed" now ends with "Once you remove this folder by hand, the daemon's next start stops naming it and, where it can read the repository, removes any record git still keeps of it." (`apps/desktop/src/renderer/view/machine.ts:64`). The sentence holds for each reason `ReadyKeeper.attempt` gives (`apps/desktop/src/daemon/ready-worktree.ts:544-577`). Each start begins with an empty map of names (`:170`, `:198-203`), and `attempt` names a worktree only where its folder stands (`:565-573`), so a start after the folder's removal names it in every case. After git's refusal, a start that can list removes the record of a missing folder (G4, and the case at `apps/desktop/test/ready-worktree-removal.test.ts:70-73`). Where git no longer lists the worktree, nothing is left to remove, and the folder leaves the list (`:265-268`). Where git cannot list the repository, the start touches no record and keeps the folder listed unnamed (`:122-125`). Read.

What matched: what worked before still works. The fix range changes one string constant, its doc comment, the two cases that pin it, the documents and the work item's records. It changes no logic, no form and no message. Read.

What matched: the tests protect the change. The cases at `apps/desktop/test/view-machine.test.ts:79-94` and `apps/desktop/test/machine-dialog.test.ts:449` compare the whole new sentence, so a change to it fails them. The fix range touches no seam between units, so no break is owed. Read.

What matched: the two Machine shots drawn again at `28bc2e32e`, `screenshots/night-watch-light-machine.png` and `screenshots/night-watch-dark-machine.png`, draw the new sentence whole after git's line. Each wraps onto two lines under the folder, and no text is cut in either theme. Read: both PNGs opened.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by one line, the wiring `leftWorktrees: () => this.ready.leftWorktrees()` into the uses of `MachineSubject`, which the fix range did not change, and it still holds only the root that builds each subject and hands it what it reads of the others.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged:

- `gated apps/desktop/test/machine-dialog.test.ts:445 … describe.skipIf(process.platform !== "darwin")`: the case stands. The group drives the built app, which runs only on macOS, and each other group of the file is gated the same way. The gate keeps no case out of any run the repository makes on macOS.
- `unreached export apps/desktop/test/ready-keeper.ts:28 Started`: the export stands. `Started` is the element type of what the exported `startOf` takes and `keeperOf` returns, so it names that type where callers use the helper.

This round also read two comments outside the fix range that state the list without the exception the correction of H1 added. One is the docstring of the field `leaving` (`apps/desktop/src/daemon/ready-worktree.ts:167`). The other is the opening comment of `apps/desktop/src/daemon/ready-worktrees-file.ts:7-12`. The docstring of `ReadyKeeper.start` (`:319-320`) and the comment at the branch that applies the exception (`:358`) both state it, so a reader who edits the start meets it there. They make no finding.

## Nits

| What differs | Location |
|---|---|
| The third correction row holds five cells under a header of four. Its statement of what now holds stands in the `Grounds` column, its grounds in `Judged against`, and its last cell outside the table. Round 1's first nit named the same defect in the first row. | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md:62` |
| The third correction row says *Data & interfaces* H2 holds the sentence "the next start removes git's record of it". H2 held no such sentence at `eaa9d2e40`, and holds none at the target. | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md:62` |
| The changelog says each start tries each listed worktree again. A listed folder that a work item's worktree holds leaves the list untried, as H1 now states. | `agentory/threads/1797363380-ready-worktree-left-unlocked/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app file with the new sentence: the fix pass ran `test/view-machine.test.ts` and `test/machine-dialog.test.ts` and left the other built-app files `tests-reading.mjs` prints for `apps/desktop/src/renderer/view/machine.ts`. This round ran none of them. | `apps/desktop/test/machine-dialog.test.ts:449` | the orchestrator's broad run |
| The whole suite, the repository-wide lint and the typecheck at the target. The fix pass labelled its runs by file. | `apps/desktop` | the orchestrator's broad run |
| Whether the dialog alone or a notification too should tell the person. It stays open with the dialog alone as its default. | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/questions.md` Q1 | a person |

## Probes

Each command ran at `79e27a3a8` from `<root>`, the worktree of the branch under review. No break was made, since the fix range touches no seam.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` | exit 0: `apps/desktop/src/daemon/daemon.ts: 995 lines, past the guide of 800, and 994 at the merge base with origin/release/v0.9.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` | exit 0: the two lines judged under *Confirmations*, `gated` at `apps/desktop/test/machine-dialog.test.ts:445` and `unreached` at `apps/desktop/test/ready-keeper.ts:28` |
| `git grep -n -F "removes git's record of it" -- apps docs README.md README.ko.md agentory/threads/1797363380-ready-worktree-left-unlocked`, round 1's finding 2's `evidence: executed` line, run again | printed `frame/design.md:80`, `frame/plan.md:62`, `trail/phases/phase-2.md:15` and round 1's own quotes, and no line under `apps`, `docs` or the two READMEs |
| `git grep -n -F "git의 기록을 지" -- docs README.ko.md`, round 1's second listing, run again | exit 1: nothing printed |
| `git grep -n -F "removes git's record" -- apps docs README.md README.ko.md agentory/threads/1797363380-ready-worktree-left-unlocked ':!*/trail/rounds/*'` | printed `frame/design.md:80`, `frame/plan.md:62`, `trail/phases/phase-1.md:19` and `trail/phases/phase-2.md:15` |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, `skills/` being the plugin's, with this record written | exit 0: the two findings above are open, and no gate record or inspection exists yet. It printed the four notices finding 2 quotes and no notice for the `File length` key. |
