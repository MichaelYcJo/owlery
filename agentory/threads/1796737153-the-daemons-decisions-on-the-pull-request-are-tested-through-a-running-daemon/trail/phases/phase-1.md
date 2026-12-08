# Phase 1: 1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon

## What this phase found

The phase started from `3ea6a99f`, which adds only the frame and the orchestrator's records to the base `545e37ce` (`frame/design.md` *Grounding*). Its build commits are `9e34d632` (the split and the cases), `7d9c9726` (two comments that cite the press) and `a570e6ad` (a case made to hold two more reads, below).

**The frame holds, with the departures and the gap below (read).** *Scope* items 1 and 3 to 6 hold for the press, and so do A1 to A3, A5, A6, H1 and H2 for what the phase built. The chosen row of `frame/plan.md` *Alternatives considered* on the two modules is built as stated for `pull-request-press.ts`. G6's five rows of phase 1 hold as sorted.

### The split

**`apps/desktop/src/daemon/pull-request-press.ts` holds the press's decisions, and `OpenPullRequestSubject.press` calls them where it judged before.** `pressTurn` decides whether the press goes on to read git: no work item, the reason `whyNoRun` gives, no branch, the daemon's chain running, a pane's stage. `pressPlan` decides from the head, the inspection there and the base's prefix: a gone branch, the offer's inputs, the offer giving nothing (two sentences), the offer's refusal, a cleared head with no directory, what the press sends under, and the base it sends from. `pressSays` is the press's sentence for every refusal, and `sendFailedSays` its sentence around a refusal of git or `gh`. The subject keeps the two checks of the daemon's close, the send, the store, the watch's wait and the repository's hotfix count, in their order (G5).

**Each read a decision needs is handed to it as a function, and the decisions part at the press's first read of git (a choice under the `left to the build` row on the functions' shape).** `pressTurn` takes the store's, `whyNoRun`'s, the chains' and the pane stage's reads as functions and calls each only after the checks before it, as the subject did. `pressPlan` takes the reads after the turn as functions too, the async ones of git among them. It calls `head`, then `inspection` at that head and `prefix` together, then `reading` and `listed`, then `directory`, then `commitNamed` only where a base branch stands. A value read before the call would read what the subject skipped: the inspection of a gone branch, the directory of a refused offer, the base of a work item with no base branch. The daemon's reading of the branch would also be read before the awaits and not after them. The cases note each read a decision asks for, and assert the order for each arm that stops early. The grounds are `frame/plan.md` *Alternatives considered*, the failure scenario of the chosen row, and `frame/design.md` G3 item 5.

**`pressPlan` holds the base the press sends from, line 168 at `545e37ce`.** G5's second row splits `press` from line 158 to 169 and names "what the press sends under". The base is a choice with three arms inside that range: the base branch where git names a commit for it, the base commit, the head. It stands in `pressPlan` with its case. The body the press sends, line 169, stays in the subject, since it reads the ledger and composes the body through `pull-request-send.ts#clearedBody`.

**The refusal from the store that stays end to end is the archived work item, and the work item the daemon does not keep is the call (a choice inside G6's row "refuses with the daemon's sentence and calls").** G6 asks for one refusal from the store end to end. The archived one reaches `whyNoRun` through the daemon, which a call given its reason as a value cannot show. The no-work-item arm reads only the store, and `pressTurn`'s case holds it.

**Titles (the `left to the build` row on titles).** "refuses with the daemon's sentence and calls" drops "a work item it does not keep", which no longer stands in its body. The three other cut cases keep their titles: each still names the refusal and the calls the case asserts, and only the sentence's words moved.

### H1: the sorting record of the part

#### `apps/desktop/test/daemon-open-pull-request.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses a head that holds no cleared" | moved | `pull-request-press.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-press.ts#pressPlan` | The call "refuses a head that holds no cleared inspection on a branch that is no hotfix branch" holds the offer's sentence. It holds it under a base that names no prefix, `null`, a value that does not read (`1`) and a prefix the branch does not start with, and with no read of the directory or the base. The refusal after git's reads with no push and no `gh` stays end to end in the part that stays of "reads the inspection at the head again" (G3 item 5). |
| "refuses with the daemon's sentence and calls" | cut | `daemon-open-pull-request.test.ts` (`daemon`); `pull-request-press.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-press.ts#pressTurn`, `#sendFailedSays` | The calls hold no work item and a reason `whyNoRun` gives as a value, and the sentence around git's refusal. What stays: no `gh` on the login shell's `PATH`, a remote that refuses the push, a commit of an ignored path, each with nothing stored and no `gh` (G3 items 2 and 5), and the archived work item end to end with `whyNoRun`'s sentence. |
| "refuses while the daemon's chain of the" | cut | `daemon-open-pull-request.test.ts` (`daemon`); `pull-request-press.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-press.ts#pressTurn` | The call holds the sentence and that no pane's stage is read after it. What stays: the press is answered with an `error` while the daemon's chain holds its `gh pr create`, and `gh`'s calls stay the chain's two. |
| "reads the inspection at the head again" | cut | `daemon-open-pull-request.test.ts` (`daemon`); `pull-request-press.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-press.ts#pressPlan` | The call "takes the inspection and the hotfix reading it read at the press over those the daemon lists" holds the offer's inputs: the inspection and the hotfix reading read at the press, and the commits only from a reading at the same head. What stays: the press reads the head and its inspection from git while the daemon's reading still says cleared, and refuses with no push and no `gh`. |

#### `apps/desktop/test/daemon-open-pull-request-pane.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses while a stage of a pane's" | cut | `daemon-open-pull-request-pane.test.ts` (`pty`); `pull-request-press.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-press.ts#pressTurn` | The call holds the sentence. What stays: the press reads the stage a running pane told the daemon, which only a pane holds, and is refused with no push, no `gh` and nothing stored, though the head is cleared. |

The phase sorts 1 `moved` and 4 `cut`, as G6's rows for phase 1 do.

### Seen red and mutation

- **`pull-request-press.test.ts` cannot run against the code before the change.** The module does not exist at `3ea6a99f` (`git show 3ea6a99f:apps/desktop/src/daemon/pull-request-press.ts` exits 128), so every case fails at the import and none on its guard. Each guard of the module was taken out once instead.
- **40 mutants, one for each guard of the module, each red (executed).** The guards were listed by taking `pull-request-press.ts` apart condition by condition and sentence by sentence. The run, at `9e34d632` and again at `a570e6ad`, was `agentic mutate src/daemon/pull-request-press.ts --cwd <apps/desktop> --replace … (40 pairs) --tests "node scripts/test-in-electron.mjs test/pull-request-press.test.ts --bail=1"`, run from a script under the crafter's scratch folder that passes the pairs as one argument list. Both runs printed `agentic mutate: 40 mutants, 40 red, 0 SURVIVED, 0 with no verdict`. The mutants are:
  - in `pressSays` and `sendFailedSays`: the full stop, the trim of the refusal's full stops, and an error's message in place of its `String`;
  - in `pressTurn`: each of the five refusals' conditions and sentences, the taken branch, and a read before the store's;
  - in `pressPlan`:
    - the gone branch's condition and sentence;
    - the inspection read at the head;
    - the reading read, its marks at any head, and its marks never;
    - the hotfix reading, and the listed inspection over the one read;
    - the offer giving nothing, its two sentences, the stored pull request's number and state;
    - the offer's refusal and its sentence as it is;
    - the directory read before the offer's refusals;
    - hotfix against cleared, the cleared head with no directory and its sentence;
    - each clause of the base sent from, the head sent, and the base sent.
- **The failing line of four mutants was read (executed), each a single `agentic mutate` run printing the cases' output.** A read before the store's fails "refuses a work item the daemon does not keep" on `['whyNoRun', 'workItem', …]` against `['workItem', 'workItem']`. The directory read before the offer's refusals fails "sends a cleared head with its records' directory" on eight reads against seven. The listed inspection over the one read fails "takes the inspection and the hotfix reading" on a send against a refusal. `true &&` for the base branch fails "sends from the base branch" on `null` against the base commit. The other 36 were read by their verdict line alone, which names no case.
- **`a570e6ad` makes the case of what the press reads again hold the hotfix reading and the commits the daemon lists.** The 40 included no mutant that puts the listed `hotfix` or `commitMarks` over the ones the press read, and at `9e34d632` the listed work item carried neither. A batch of three mutants at `a570e6ad` printed `3 mutants, 2 red, 1 SURVIVED`. The two red ones move `hotfix`, and `commitMarks`, before the listed work item's spread. The survivor is a rewrite that keeps both after the spread and changes nothing the function returns. It was written as a mutant by mistake, and its survival says nothing of a guard.
- **What no mutant took out (read).**
  - The concurrency of the reads of the inspection and the prefix (`Promise.all`, `pull-request-press.ts:112`): a mutant that awaits them one after the other returns the same value and asks the same reads in the same order, so no case of `logic` can see it, and none was run.
  - Two equivalent forms were not run: `reads.chainRuns(workItemId)` in place of `item.id` (`:66`), and `hotfixBranch(prefix, item.branch)` in place of `branch` (`:114`). The id and the branch are the same values there.
  - No line of `daemon-open-pull-request.ts` was mutated. The subject's wiring of each read and its two checks of the daemon's close are held by the daemon's and the pane's cases, which passed at `9e34d632` and at `7d9c9726`. No mutant showed them red.

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The two daemon files ran at `3ea6a99f` before and at `7d9c9726` after, and `pull-request-press.test.ts` ran at `a570e6ad`, the phase's last commit, after its case changed. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. It is a figure only, and no run waited on it.

| File | Load before | Before, s | Load after | After, s | Tests before, after |
|---|---|---|---|---|---|
| `daemon-open-pull-request.test.ts` | 2.62 | 16.9 | 5.42 | 19.5 | 13, 12 |
| `daemon-open-pull-request-pane.test.ts` | 4.59 | 2.4 | 6.00 | 2.2 | 1, 1 |
| `pull-request-press.test.ts` (new) | - | - | 13.69 | 0.4 | -, 15 |

| Source file | Lines at `3ea6a99f` | Lines at `a570e6ad` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-open-pull-request.ts` | 192 | 187 |
| `apps/desktop/src/daemon/pull-request-press.ts` (new) | - | 123 |
| `apps/desktop/test/daemon-open-pull-request.test.ts` | 401 | 388 |

`daemon-open-pull-request.test.ts` ran 2.6 s longer after, with one case fewer, under a load about twice the load before. Each case the reporter listed in both runs took longer after, the cases the phase did not touch among them. So this run shows no saving and no cost apart from the spread #1020's phase 4 read, and the phase claims neither. The moved case's own time was not listed by the reporter at `3ea6a99f`, and no record holds it.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, unless the line names the repository's root.
- `node apps/desktop/scripts/tests-reading.mjs` over the five paths `9e34d632` changed names 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 107 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts`, ran together at `9e34d632`, under loads of 10.83 before and 14.80 after: `node scripts/test-in-electron.mjs <109 files>`, exit 0, 109 files and 1,082 tests passed. They include:
  - the files of G3 items 1, 2, 5 and 6: `chain-pull-request.test.ts`, `pull-request.test.ts`, `pull-request-send-head.test.ts`, `daemon-pull-request.test.ts` and the two press files;
  - `citations.test.ts` and `file-sizes.test.ts`.

  The 44 built-app files did not run (`gaps.md` *Not verified*).
- `7d9c9726` changes two comments alone, in `src/shared/pull-request-offer.ts` and `src/daemon/pull-request-send.ts`. Their run is that each module still imports. `pnpm run typecheck` exited 0, and `node scripts/test-in-electron.mjs test/pull-request-offer.test.ts test/pull-request-send-head.test.ts` passed, 2 files and 10 tests. `citations.test.ts` and `file-sizes.test.ts` passed again at `a570e6ad`, 24 tests.
- Each changed or added test file alone, before and after (H2), each passed. `pull-request-press.test.ts` ran in the project `logic`, under that layer's guard (A2).
- The two changed `daemon` and `pty` files ran slowed at `9e34d632`, with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`. `daemon-open-pull-request.test.ts` passed 12 tests in 55.4 s, against a budget of 60 s a file and under a load of 14.42 at its start. `daemon-open-pull-request-pane.test.ts` passed 1 test in 7.5 s. The slowed file was not run at `3ea6a99f`, so no record says how near its budget it stood before.
- `pnpm run typecheck` exited 0 at `9e34d632` and at `a570e6ad`.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's root, exited 0 at `9e34d632`, at `7d9c9726` and at `a570e6ad`: "Each citation of a unit names a file that declares it." Run from `apps/desktop` as `node scripts/citations.mjs`, the form the *Verified by* cell gives, it exits 1. It prints three lines that each name a file outside `apps/desktop`, such as `scripts/gate-course.mjs#HARNESS: no file read ends with scripts/gate-course.mjs`. None of them names a path the phase changed.
- The broad gate was not run; it is the orchestrator's.

### Departures from the frame, and a gap

- **`frame/plan.md` phase 1's *Verified by* cell gives `node scripts/citations.mjs` in `apps/desktop`; the check reads the tree from the repository's root.** From `apps/desktop` it exits 1 on three citations of files it does not read there, as above. The phase took it as `node apps/desktop/scripts/citations.mjs` from the root, the form the spawn named.
- **A gap of the frame: two more `check:` lines name the file whose case this phase moved, and G9 reads neither.** `git grep -n "daemon-open-pull-request" -- docs` lists, beside line 469 of `docs/architecture.md` and its `.ko.md` line, three more lines on each edition:
  - `docs/product.md` *The inspection*, the rule opening **A person opens a work item's pull request from its view only at a cleared head, or on a hotfix branch**, with its line under *검수* in `docs/product.ko.md`. The rule says "Where the head is not cleared, the press opens nothing, says why".
  - `docs/iadd.md` rule 7, opening **No pull request without a cleared inspection but on a hotfix branch, and the verdict is a check**, with its `.ko.md` line.
  - `docs/architecture.md`'s line 360, under the rule on the check's verdict and the body's inspection section, with its `.ko.md` line.

  The case this phase moved held a press refused at a head with no cleared inspection, end to end. After the move, each part of the first two rules still has a case among the files their lines name. The daemon file's part that stays of "reads the inspection at the head again" holds that the press opens nothing at a head that is not cleared. `pull-request-offer.test.ts`, on the product line, holds the offer's sentences. The third rule states nothing the moved case asserted. `pull-request-press.test.ts`, which none of these lines names, holds that the press refuses with the offer's sentence. G9 and `## Rule changes` read the two lines of `docs/architecture.md` alone. The phase did not write `frame/design.md`, which is the framer's. Whether the product line and the `iadd.md` line take `pull-request-press.test.ts` is the framer's to decide.
- **H2 asks for each changed file's time at the phase's last commit; the two daemon files ran at `7d9c9726`.** `a570e6ad` changes `pull-request-press.test.ts` alone, which neither daemon file imports, and `pull-request-press.test.ts` ran at `a570e6ad`.
- ***Scope* item 1 says the subject keeps every read "each at its place and under the checks before it".** Each read is still the subject's: a function it writes over its own state, git, the worktree or the store. The decision now makes the call, at the same point and under the same checks, and its cases hold that order. A reader who takes "the subject keeps every read" to mean that the subject's method makes each call finds that this is no longer so.
