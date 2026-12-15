# Review round 1: 1797363380-ready-worktree-left-unlocked

```iadd
target: eaa9d2e40 against origin/release/v0.9.0
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `eaa9d2e40`. Stage 1 read issue #1327 through `gh issue view 1327`, `routing.md`, the diff against `origin/release/v0.9.0` at `a8777687a` and the code the diff calls (`apps/desktop/src/daemon/worktree-loss.ts#linkedAt`, `#listedWorktrees`, `#placeOf`, `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.worktreesCounted`). The seams were broken in a clone of the branch at the target, with its own install. Stage 2 then read the correction row, the frame, `gaps.md`, `changelog.md` and both phase records.

## Findings

### 1. H1 says each start tries every listed worktree, and a reader who builds to it removes a work item's worktree that now stands at a listed folder

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:89`, `apps/desktop/src/daemon/ready-worktree.ts:357-363`
evidence: read `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:89`, `apps/desktop/src/daemon/ready-worktree.ts:355-365`, `agentory/threads/1797363380-ready-worktree-left-unlocked/trail/phases/phase-1.md` *Gaps of the frame, filled*
```

Why it matters: H1 in `frame/design.md` *Data & interfaces* states two things. Each start "tries the worktree" of every listed folder. The keeper "keeps the worktree listed until a removal ends with git listing no worktree at the folder and no folder standing there." The build departs from both at `apps/desktop/src/daemon/ready-worktree.ts:357-363`. Where a work item of the store holds a listed folder, the start drops the folder from the list and tries nothing, while git still lists a worktree there and the folder stands. The build is right, and H1 is not. A cut take's `to` folder is named by a creation's title. Under this work it stays listed across starts while git refuses it. A person who removes that folder by hand, after which a creation makes a work item's worktree at the same folder, would otherwise lose that worktree to `git worktree remove --force --force`, uncommitted changes and lock included. Phase 1 names the gap and its readers, and no correction row answers it at the target. A fix pass, a later fold or the settling session that builds or checks the keeper against H1 would remove the guard. The `## Removes` table and `## Rule changes` hold no statement of this exception, so the correction row is the one place a later reader finds it.

```markdown
| 2026-12-16 | Which frame statement this corrects: `frame/design.md` *Data & interfaces* H1, its words "Each start visits the repository of each listed worktree, tries the worktree" and "It keeps the worktree listed until a removal ends with git listing no worktree at the folder and no folder standing there". In their place: each start visits the repository of each listed worktree, and tries each listed worktree whose folder no work item of the store holds. A listed folder that a work item's worktree holds leaves the list untried, since it is that work item's worktree and no ready worktree. Every other listed worktree stays listed until a removal ends with git listing no worktree at the folder and no folder standing there. | A cut take's folder is named by a creation's title and now stays listed across starts. A creation can make a work item's worktree at that folder after the person removed the folder by hand, and `--force --force` would remove that worktree. | `trail/phases/phase-1.md` *Gaps of the frame, filled*; `apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.start`; `apps/desktop/test/ready-worktree-removal.test.ts` "leaves untouched a folder its file lists as leaving that a work item's worktree holds". |
```

```iadd
verdict: fixed 4b0ff5b43
answer: The orchestrator's records commit 4b0ff5b43 answers it with the round's correction row in `frame/plan.md` *Judgments of the run* and H1 of `frame/design.md` rewritten in place: a listed folder that a work item's worktree holds leaves the list untried, as `ReadyKeeper.start` does. This pass changed no code for it.
location: `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md`, `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md`
```

### 2. The dialog says the next start removes git's record of the worktree where git keeps no record of it or cannot be read

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/machine.ts:64`, `apps/desktop/test/view-machine.test.ts:79`, `apps/desktop/test/machine-dialog.test.ts:449`, `docs/design.md:494`, `docs/design.ko.md:494`, `docs/architecture.md:340`, `docs/architecture.ko.md:340`, `README.md:67`, `README.ko.md:67`
evidence: executed `git grep -n -F "removes git's record of it" -- apps docs README.md agentory/threads/1797363380-ready-worktree-left-unlocked` and `git grep -n -F "git의 기록을 지" -- docs README.ko.md` at `eaa9d2e40`; read `apps/desktop/src/daemon/ready-worktree.ts:544-578`, `apps/desktop/src/renderer/view/machine.ts:64-74`
```

Why it matters: every row of "Ready worktrees not removed" ends with `LEFT_BY_HAND` (`apps/desktop/src/renderer/view/machine.ts:64`): "Once you remove this folder by hand, the daemon's next start removes git's record of it." `ReadyKeeper.attempt` gives one of three kinds of why (`apps/desktop/src/daemon/ready-worktree.ts:544-578`), and the sentence holds for one of them alone.

- `unlistedSays` is chosen only where git lists no worktree at the folder (`:566`). git keeps no record of it, and the row then reads "git no longer lists it as a worktree of …" followed by a sentence that says the next start removes git's record. `apps/desktop/test/view-machine.test.ts:92` pins that pair.
- `unreadSays` is chosen where git cannot list the repository's worktrees (`:551`). After the person removes the folder, the next start that still cannot list does not touch git's record. It keeps the folder listed and names it no more, because no folder stands.
- A refusal by permissions, `frame/design.md` G4's last bullet, gives git's first line of refusal, and git has already dropped its record by then.

The person's action, removing the folder, is right in each case. What the tool tells them happens next is wrong in two of the three, and wrong in the third for a refusal git half-ended. The frame told the build to say it. `frame/design.md` `## Rule changes`, the `change` of `docs/design.md`, and the row *Said in the Machine dialog* each give the sentence for every why, so the fix reaches the frame through a correction row as well. The two `git grep` commands are a sample, since a statement in other words escapes them. They printed the code's constant and the two tests that pin it, `docs/design.md`, `docs/architecture.md`, `README.md` and their Korean editions, `changelog.md:7`, and the frame's lines 79, 80, 105 and 116. The snippet below covers the constant. The fix pass owes the same change to each document line the location names, to `changelog.md` and to the frame's correction row.

```ts
/** What a person does about a ready worktree the daemon could not remove, as the Machine dialog says it under why the worktree was not removed. It holds for each why the keeper gives: git's refusal, a worktree git no longer lists, and a repository git could not list. */
const LEFT_BY_HAND = "Once you remove this folder by hand, the daemon's next start stops naming it, and a start that can read the repository removes any record git still keeps of it.";
```

```iadd
verdict: fixed ea2d18149
answer: The sentence now reads "Once you remove this folder by hand, the daemon's next start stops naming it and, where it can read the repository, removes any record git still keeps of it." It holds for each why `ReadyKeeper.attempt` gives, since a start that cannot list the repository still stops naming a folder that no longer stands, and one that can list it has git drop any record it still keeps. Changed in `apps/desktop/src/renderer/view/machine.ts#LEFT_BY_HAND` with its doc comment, the two cases that pin it (`apps/desktop/test/view-machine.test.ts`, whose title is reworded too, and `apps/desktop/test/machine-dialog.test.ts`), `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `README.md`, `README.ko.md` and the work item's `changelog.md`. The changed case of `view-machine.test.ts` was shown red with `agentic red --from eaa9d2e40` over `apps/desktop/src/renderer/view/machine.ts`: it failed on the old sentence in both rows' `detail` and passed at HEAD. The listing `git grep -n -F "removes git's record of it" -- apps docs README.md README.ko.md agentory/threads/1797363380-ready-worktree-left-unlocked`, run again at the last fix commit, still prints the frame's lines 79, 80, 105 and 116, which the orchestrator's correction row and `## Rule changes` rewrite, `trail/phases/phase-2.md` line 15 and this record's own quotes. `trail/phases/phase-2.md` line 15 states the old sentence as the build took it at its commit and stays; HEAD holds the sentence quoted above. `git grep -n -F "git의 기록을 지" -- docs README.ko.md` prints nothing. Both listings are samples by words; each place the finding names was read too. No mutation run, since the fix adds no behaviour. Runs: `test/view-machine.test.ts` and `test/machine-dialog.test.ts` under `OWLERY_BACKGROUND=1` passed (33 tests); `test/pr-check-hotfix.test.ts`, `test/pr-check-post.test.ts`, `test/tests-reading.test.ts`, `test/themes.test.ts` and `test/worktree-ports.test.ts`, which `tests-reading.mjs` prints for the six documents and the changelog, passed (62 tests); the screenshot run passed and the two Machine shots were drawn again and opened, the sentence wrapped whole in both. The other built-app files `tests-reading.mjs` prints for `apps/desktop/src/renderer/view/machine.ts` were not run in this pass, since only a string changed, and stay for the orchestrator's broad run. The repository's `agentory/config.json` holds no `Fast checks` key, so none ran.
location: `apps/desktop/src/renderer/view/machine.ts`, `apps/desktop/test/view-machine.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `README.md`, `README.ko.md`, `agentory/threads/1797363380-ready-worktree-left-unlocked/changelog.md`
```

## Confirmations

What matched: the change does what issue #1327 asks. Every removal path G3 enumerates, the drop, the start's removals, a make and a take git refused, lists the worktree before git is asked. It removes with `git worktree remove --force --force` and no unlock, and it repairs once and tries again (`apps/desktop/src/daemon/ready-worktree.ts:274-304`, `:329-370`, `:490-578`, `:599-621`). A start tries each listed worktree whatever the store keeps. A case stands for each path of the issue and for a refusal kept, in `apps/desktop/test/ready-worktree-removal.test.ts`. The Machine dialog names what stays, with the folder and what to do by hand. Read, and executed through the breaks in `## Probes`.

What matched: what worked before still works. The file keeps its shape, and a daemon of release 0.8.0 removes each listed worktree as before (`apps/desktop/src/daemon/ready-worktrees-file.ts`, read at `a8777687a` and at the target). `Machine.worktrees.left` is optional, and `leftWorktreeRows` reads a `Machine` without it as none (`apps/desktop/src/renderer/view/machine.ts:73-74`). The search by `READY_REASON` and the guard against a lock of another reason stand unchanged. Read.

What matched: the tests protect the change. The diff touches four seams: the wiring of `leftWorktrees` into the machine, the keeper's call of `worktreesCounted`, and the keeper's two calls of git, the double `--force` and the repair. Breaking each alone turned at least one case red (`## Probes`). Executed.

What matched: the older git the daemon supports does what G4 measured. `frame/design.md` G9 and the first row of `gaps.md` `## Not verified` leave this to the proofer. In git 2.31.0's `builtin/worktree.c#remove_worktree`, a lock is skipped at a force of 2, and the validation takes `WT_VALIDATE_WORKTREE_MISSING_OK`, so a missing folder with its lock kept is removed. `builtin/worktree.c#repair` runs `repair_worktree_at_path` on the folder named, then `worktree.c#repair_worktrees` over every linked worktree. Its `repair_gitfile` writes the `.git` file back where it is broken or gone, or where it names another path, and leaves a `.git` folder refused (".git is not a file"). That is the behaviour of 2.54.0 the cases pin. Read: both files at tags `v2.31.0` and `v2.54.0` of git's repository, fetched with `gh api repos/git/git/contents/<file>?ref=<tag>`. No git 2.31 was run.

What matched: the dark shot `screenshots/night-watch-dark-machine.png`, the second row of `gaps.md` `## Not verified`, draws the caption "Ready worktrees not removed" at the end of the row "Worktrees". It draws the folder whole and git's line and the sentence wrapped under it, as the light shot does. No text is cut or lost against the dark ground. Read: the PNG opened.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by one line, the wiring of `leftWorktrees` into the uses of `MachineSubject`, and it still holds only the root that builds each subject and hands it what it reads of the others.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged:

- `gated apps/desktop/test/machine-dialog.test.ts:445 … describe.skipIf(process.platform !== "darwin")`: the case stands. The group drives the built app, which runs only on macOS, as each other group of the file is gated, and the gate holds no case off a run the repository makes on macOS.
- `unreached export apps/desktop/test/ready-keeper.ts:28 Started`: the export stands. `Started` is the element type of what the exported `startOf` takes and `keeperOf` returns, so it names that type at the helper's surface, and no case hangs on whether another file imports it.

The case of `apps/desktop/test/daemon-machine.test.ts:342` says in its title that it "tells every client once the keeper's try ends". It stayed green with the keeper's call of `worktreesCounted` removed, because the start's tries end before its clients attach. The call is held by the first case of `apps/desktop/test/ready-worktree-removal.test.ts`, which counts it (`:62`), so only the title claims more than the case pins.

`git worktree repair <folder>`, which `ReadyKeeper.attempt` runs on a refusal, also rewrites the broken `.git` file of each other linked worktree of the repository, a person's own among them (`## Probes`, the probe of repair). It wrote a correct link where the file named no repository, and left a worktree made with relative paths as it was. It is recorded here as what the repair touches beyond the ready worktree. It makes no finding, since it writes only a link git itself calls broken.

## Nits

| What differs | Location |
|---|---|
| The one correction row holds five cells under a header of four, so its statement of what holds stands in the `Grounds` column, its grounds in `Judged against`, and its last cell outside the table | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/plan.md` *Judgments of the run* |
| The two `add` operations' `check:` lines name `ready-worktree.test.ts` and `view-machine.test.ts`, where the documents the build wrote name those and `ready-worktree-removal.test.ts` and `daemon-machine.test.ts`, which hold most of the rule (phase 2, *Departures from the frame*) | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/design.md:106`, `:111` |
| The `Who must answer` cells of both rows of `## Not verified` name the proofer of round 1, and this record answers both (*Confirmations*), so neither row is closed yet | `agentory/threads/1797363380-ready-worktree-left-unlocked/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The breaks of the dialog's drawing under the built app: this round read phase 2's four mutants of `apps/desktop/src/renderer/machine.ts` and `apps/desktop/src/renderer/index.html` and did not run the built-app file again | `apps/desktop/test/machine-dialog.test.ts:445` | the orchestrator's broad run |
| The whole suite, the repository-wide lint and the typecheck at the target, which the builders ran narrow and labelled by file | `apps/desktop` | the orchestrator's broad run |
| Whether the dialog alone or a notification too should tell the person, `frame/questions.md` Q1, open with the dialog alone as its default | `agentory/threads/1797363380-ready-worktree-left-unlocked/frame/questions.md` Q1 | a person |

## Probes

Each break was made alone in `<clone>`, a `git clone --no-local` of the branch at `eaa9d2e40` with its own `pnpm install --frozen-lockfile`, through the `Edit` tool, and restored before the next. `git -C <clone> status --porcelain` printed nothing after the last. Each command ran in `<clone>/apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-machine.test.ts -t "lists in"`, with `if (JSON.stringify(this.leftWorktrees()) !== before) this.uses.worktreesCounted();` removed from `ReadyKeeper.attempt` | exit 0: `Tests 1 passed \| 17 skipped`. The daemon's case does not hold the call. |
| `node scripts/test-in-electron.mjs test/ready-worktree-removal.test.ts`, with the same break | exit 1: `Tests 1 failed \| 13 passed`, the case "is listed as leaving at a start where git refuses it after the repair too…", at its count of `worktreesCounted` |
| `node scripts/test-in-electron.mjs test/daemon-machine.test.ts -t "lists in"`, with `leftWorktrees: () => this.ready.leftWorktrees(),` in `apps/desktop/src/daemon/daemon.ts` made `leftWorktrees: () => [],` | exit 1: timed out "waiting for the worktree the keeper could not remove, in the machine; the last value read was []" |
| `node scripts/test-in-electron.mjs test/ready-worktree-removal.test.ts`, with the `git worktree repair` call in `ReadyKeeper.attempt` made `await Promise.resolve("")` | exit 1: `Tests 6 failed \| 8 passed`, the turn-off, the hold, the start's removals, the cut take's folder, the refused take and the gone `.git` file |
| `node scripts/test-in-electron.mjs test/ready-worktree-removal.test.ts test/ready-worktree.test.ts`, with `"--force", "--force"` in `ReadyKeeper.attempt` made one `"--force"` | exit 1: `Tests 25 failed \| 20 passed` |
| `sh <scratch>/test_tmp_repair.sh <scratch>`, git 2.54.0: a repository with a worktree made with `--relative-paths`, one whose `.git` file reads `gitdir: /nowhere`, and a ready worktree locked with `owlery ready worktree` whose `.git` is a folder; then `git worktree remove --force --force` and `git worktree repair` of the ready one. `<scratch>` is this round's scratch folder. The first run stopped at the refusal under `set -e`, and the script was corrected and run again once. | The removal printed `fatal: validation failed, cannot remove working tree: '<scratch>/probe/ready/.git' is not a .git file, error code 10`, and repair exited 1. The broken worktree's `.git` file then read `gitdir: <scratch>/probe/repo/.git/worktrees/mine`. The relative one's `.git` and `gitdir` files were unchanged. |
