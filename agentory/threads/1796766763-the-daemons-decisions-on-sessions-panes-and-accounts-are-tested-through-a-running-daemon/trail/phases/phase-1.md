# Phase 1: 1796766763-the-daemons-decisions-on-sessions-panes-and-accounts-are-tested-through-a-running-daemon

## What this phase found

The phase started from `dd71d661`, the merge of the base `3b132ab8` (#1052, pull request #1075) into this branch. Its commits are `dc00592c` (the split), `da0d1744` and `dc26eb66` (two cases the mutation run asked for) and `e750904d` (a sentence the handing mutants asked to keep).

**The frame holds, with the departures below (read).** *Scope* items 1, 4, 5 and 6 hold for what the phase built, A1 to A6 and H1 to H3 among them. Item 7 is `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). Each `chosen` row of `frame/plan.md` *Alternatives considered* that phase 1 meets is built as stated: one module, `apps/desktop/src/daemon/conversation-start.ts`, and each check called at the moment the subject checked before. The merge of #1052 moved `PanesSubject.start`'s checks into `work-item-start.ts`. That leaves `daemon-panes.ts` at 841 lines at `dd71d661`, as G7 gives for #1052's head, and `changeAccount` unchanged. So the merge made no statement of the frame untrue that phase 1 reads. *Departures from the frame* below gives each departure.

### The split

**`conversation-start.ts` holds the checks of a resume, a bring-in and a change of account, as functions of values.** It exports these:

- `startsAgain` gives which kinds of pane start again on their conversation. `recordKept` gives which panes keep a record. `resumeOffer` gives what an ended pane offers.
- `resumeAsked` and `bringInAsked` give what a resume and a bring-in ask before their place is read.
- `goneBranchSays` and `notKeptSays` give the sentences of a gone branch and of a conversation no longer kept.
- `bringInAccount` gives the account a bring-in takes. `livePane` and `checkNoLivePane` give the live pane on a conversation.
- `listingFolders`, `checkListing` and `listingFailedSays` give the folders of the agent's live listing and its refusals. `checkAfterListing` gives the checks after that listing.
- `changeAsked`, `checkSameConversations` and `changeAfterExit` give the change of account's checks.

**A read the subject takes only past a check is handed as a function that the decision calls at that point.** This is a choice under the `left to the build` row on names and shapes. #1052's `work-item-start.ts#startAsked` takes the same shape. The store, the folder, the record, `whyNoRun`, the live panes after the listing and the accounts' reads are handed so. The order the subject read them in before stays, and each `logic` case notes the reads in order. Every read of git, the adapter and the store stays in the subject. So does every await, every start, write and message, and `resuming`, `bringing` and `replacing`.

**Where the subject acts before it throws, the function gives the sentence or the refusal and the subject acts.** The resume's `gone()` and the lists it sends stay before its throw of a gone branch or a conversation no longer kept. So does the change's print of `[the pane could not start: …]` before its refusal of an account removed. `changeAfterExit` therefore returns `{ refusal, says }`, and the other checks throw.

**`checkNoneRuns` keeps its name and takes the act in place of the two words of its sentences.** Its one other reader is `ConversationsUses.resume`, a `Pick` inside the five subjects, which *Scope* item 6 does not hold. `ResumeSubject.resumes`, `ConversationsSubject.runningPane` and the two `CONVERSATION_ID` and `Place` declarations of `daemon-resume.ts` and `daemon-conversations.ts` left their files. `daemon-panes.ts` keeps its own `CONVERSATION_ID`, which `start` reads and no row of this phase reads.

**`startsAgain` reads the kinds with `some`, as `ResumeSubject.resumes` did; `changeAsked` keeps `changeAccount`'s `find` (read).** The two differ only where the daemon's options list one kind twice with different `resumes`. The tree's `pane-kinds.ts#PANE_KINDS` lists each kind once. The phase kept each subject's own reading, so no input changes its answer.

### H1: the sorting record of the phase

Each `Wiring` cell names what the case read beyond the decision. A hand mutant of that handing, made in the subject and run with `--bail=1`, went red over the files that *Mutation and seen red* names. A cell that says a mutant survived names the case that keeps the handing.

#### `apps/desktop/test/daemon-resume.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "names a gone place and offers no resume, and refuses" | kept | `daemon-resume.test.ts` (`pty`) | - | Each offer reads the daemon's start reading the place from git and the adapter. Each of the three refusals is the one daemon read of how the resume hands one place's refusal its values. Its asked list pins R2. The arms are calls of `resumeOffer`, `goneBranchSays` and `notKeptSays` besides. | - |
| "refuses a resume where a pane of the daemon started" | kept | `daemon-resume.test.ts` (`pty`) | - | It pins R5. | - |
| "refuses a resume whose account was removed while" | kept | `daemon-resume.test.ts` (`pty`) | - | It pins R6. | - |
| "starts one process on a conversation: it refuses" | kept | `daemon-resume.test.ts` (`pty`) | - | Its asked lists pin R1 and the folders asked. Its second resume pins R7. Each of its three refusals is the one daemon read of how the resume hands one check its act, folder or listing. | - |
| "refuses a resume, saying it cannot tell whether" | kept | `daemon-resume.test.ts` (`pty`) | - | Its two arms are the one daemon read of the act the resume hands `listingFolders` and `listingFailedSays`, and of the error it carries. | - |
| "refuses a resume of a pane the daemon does not" | cut | `daemon-resume.test.ts` (`pty`); `conversation-start.test.ts` (`logic`) | `apps/desktop/src/daemon/conversation-start.ts#resumeAsked`, `#recordKept`, `#resumeOffer` | The calls hold the refusals of a running pane and a pane whose agent named no conversation, and which panes keep a record. What stays is the refusal of pane 999, answered with nothing started, and the shell's refusal, the one daemon read of the kinds the resume hands `resumeAsked`. The ended pane with no conversation and the ended shell offering nothing stay, and so does the run folder with no record. | The id and the pane the resume hands `resumeAsked`: the mutant handing `0` went red, and pane 999's sentence is the one assertion left that names the id (read). The resume's set of waits handed empty went red, and "starts one process" reads that wait (read). `note`'s handing of the record's work item and conversation went red, each alone. The phase did not mutate the kinds the resume hands `resumeAsked`, and its cut took out the shell's refusal, the one assertion that read them. Round 1's finding 1 showed it, and its fix pass brought the shell's refusal back. |
| "refuses a change of a pane's account where its kind" | moved | `conversation-start.test.ts` (`logic`) | `apps/desktop/src/daemon/conversation-start.ts#changeAsked` | The call holds a kind that declares no `resumes` though it continues, read with `find`. | The kinds `changeAccount` hands `changeAsked`, with every kind given `resumes`, went red over `daemon-panes-claude.test.ts` and `daemon-resume.test.ts`. "refuses with its reason, and ends nothing, a change of a shell" keeps the refusal answered with nothing ended. |

#### `apps/desktop/test/daemon-conversations.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "refuses, with a sentence and nothing started" | cut | `daemon-conversations.test.ts` (`pty`); `conversation-start.test.ts` (`logic`) | `apps/desktop/src/daemon/conversation-start.ts#bringInAsked`, `#bringInAccount`, `#checkNoLivePane` | The calls hold the refusal of a text that is no id, which no longer runs here. They hold the sentences of no kept folder keeping the conversation and of a live pane before the listing, each still sent and read as an error. What stays is each refusal asking the listing nothing (B1, B2), one listing sentence and one failed listing's sentence, and the archived work item and the gone branch with their sentences. The two bring-ins at once (B7) and the three changes while the listing ran (B4, B5) stay too. | The cut first took out the failed listing's sentence (request 7). The mutant handing `"resume"` to `listingFailedSays` then survived. So `e750904d` put request 7 back with its sentence, and the mutant went red. The mutant handing `"resume"` to the live pane's check before the listing went red, and request 10's sentence is the assertion that reads that check (read). The mutants of the account handed, the work item's, the kept accounts and the folder not known yet, went red, and "starts a new Claude Code pane" and "brings a conversation in under the first account" read those (read). |

#### `apps/desktop/test/daemon-conversations-no-pane.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "refuses a bring-in whose account was removed" | kept | `daemon-conversations-no-pane.test.ts` (`daemon`) | - | It pins B6. | - |

### Departures from the frame

- **G5 cuts "names a gone place and offers no resume, and refuses" to one place's refusal; the phase keeps all three.** Each refusal is the one daemon read of one handing. The mutant throwing another text in place of `whyNoRun`'s answer went red. So did `goneBranchSays` handed `"bring-in"`, a null branch or work item `0`, and `notKeptSays` handed another name. Each went red over `daemon-resume`, `daemon-conversations` and `daemon-conversations-no-pane`, and no other assertion reads these three sentences. #1074 records how the earlier parts lost such handings (read).
- **G5 cuts "starts one process on a conversation" to its asked lists and its two resumes at once; the phase keeps its three refusals.** The live pane's sentence is the one read of the act the resume hands `checkNoLivePane` before the listing. The mutant handing `"bring-in"` went red. Each listing sentence is a read of the act and of the folder the resume hands `checkListing`: the mutants handing `"resume"` from the bring-in and handing folder `"/x"` went red.
- **G5 cuts "refuses a resume, saying it cannot tell whether" to the failed listing; the phase keeps the arm where the adapter offers no listing.** The mutant handing `listingFailedSays` the text `"x"` went red. The arm with no listing is the one resume case that reads the sentence `listingFolders` gives (read). The mutant handing `listingFolders` `"resume"` in place of the act survived, because no bring-in case reads that sentence (*Mutation and seen red*). No mutant of the resume's side of that handing was run.
- **G5 cuts every sentence of the bring-in's list; the phase keeps the failed listing's sentence.** The row above gives why.

The H1 sort stands over G5's for these four rows. No source file departs from the frame. The phase added no keep file and changed none: the frame names none.

### Mutation and seen red

- **`conversation-start.test.ts` was seen red guard by guard through `agentic mutate` at `da0d1744`.** The module does not exist before `dc00592c`, so against the old code every case fails at the import and on no guard. The command was `agentic mutate <apps/desktop>/src/daemon/conversation-start.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/conversation-start.test.ts --bail=1"`, with 92 `--replace` pairs. It printed `92 mutants, 91 red, 1 SURVIVED, 0 with no verdict` (executed). The mutants took out, one at a time, each clause of each condition of each function. They also took out each refusal line, the id's anchors and its case, and the returned work item, size, account and `from`. They swapped the act in each sentence that names it. They reversed the folders' order, dropped the listing handed back, and changed the line `changeAfterExit` gives.
- **The survivor was `typeof conversation !== "string"` in `bringInAsked`.** `RegExp#test` reads a list that holds an id as that id. `dc26eb66` added `[CONVERSATION]` to the refused values, and the same mutant then went red alone (executed). `da0d1744` had added the taken change of a pane whose `signsIn` is absent, before the run, for the mutant `info.signsIn !== null`, which went red in the batch.
- **No mutant took out the text of a sentence, the error carried by `listingFailedSays`, or the `Set` that keeps each folder once.** The cases compare each sentence whole with `toBe` or `toEqual`. A case asks under two accounts that share one folder and reads it once. This record claims nothing of them beyond those comparisons (read).
- **The orders of G3 that the frame found pinned stay red at `e750904d`.** R1, R2, R5, R6 and R7 were each made again in `daemon-resume.ts`, at the call they now stand at, and run over `daemon-resume`, `daemon-conversations` and `daemon-conversations-no-pane`. B1, B2 and B4 to B7 were made in `daemon-conversations.ts` and run over the same three files. C1 and C2 were made in `daemon-panes.ts` and run over `daemon-panes-claude` and `daemon-resume`, and C3 in `conversation-start.ts` over `daemon-panes-claude`. Each went red (executed). The first R2 run timed out at 300 s while other worktrees' suites loaded the machine, and its rerun with `--timeout 900` went red in 57 s. The verdict lines name no failing case, so this record does not say which case went red for each order.
- **R3, R4 and B3 still fail no case, as the frame found at the base.** Each survived over the same three files (executed), and the first R4 run timed out before its rerun.
- **The handings of the three subjects that these pairs name were mutated, one argument at a time, and run over the files above.** The command was the same `agentic mutate` form, with 36 pairs in `daemon-resume.ts`, 20 in `daemon-conversations.ts` and 12 in `daemon-panes.ts`, the order mutants among them. They did not cover every handing: the kinds the resume hands `resumeAsked` were not mutated, and round 1's finding 1 found the cut had left them with no case. Four mutants of three handings survived (executed), each at `e750904d`:
  - the account the resume hands the listing, given as none, in `checkNoneRuns` and alike in `listingFolders`;
  - the act `checkNoneRuns` hands `listingFolders`, given as `"resume"` from a bring-in;
  - whether the store holds the pane's work item, handed to `changeAsked` as always true.
  None of the four reads an assertion this phase cut, so each is *unpinned at the base too* by reading the files' assertions (read). No mutant of them was run at the base. The lines for #1074 stand in the crafter's hand-back, and `gaps.md` *Not done* names them.

### H2: the time of each test file the phase changed or kept for its orders (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report line for the file's layer, and the load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. The before runs were at `dd71d661` before any edit. The after runs were at `e750904d`, while other worktrees' suites loaded the machine.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `daemon-resume.test.ts` | 17.29 | 7.9 (15 tests) | 50.14 | 6.7 (14 tests) |
| `daemon-conversations.test.ts` | 16.85 | 2.8 (5 tests) | 46.77 | 3.0 (5 tests) |
| `daemon-conversations-no-pane.test.ts` (unchanged) | 15.90 | 1.0 | 43.26 | 1.0 |
| `daemon-panes-claude.test.ts` (unchanged) | 15.90 | 12.4 | 40.04 | 12.1 |
| `conversation-start.test.ts` (new) | - | - | 50.14 | 0.1 (49 tests) |

| Source file | Lines at `dd71d661` | Lines at `e750904d` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-resume.ts` | 313 | 286 |
| `apps/desktop/src/daemon/daemon-conversations.ts` | 225 | 216 |
| `apps/desktop/src/daemon/daemon-panes.ts` | 841 | 832 |
| `apps/desktop/src/daemon/conversation-start.ts` (new) | - | 342 |

This phase shows no saving apart from the spread between runs and claims none. The one case moved out of `daemon-resume.test.ts` started a daemon of its own. Its file ran 1.2 s faster at about three times the load. That stands inside a third of one run, the spread H2 names.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `e750904d`.

- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths the phase changed listed 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The run took the 107 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts` added, since both read every file of `apps/desktop/test/`, where the phase added one. The command was `node scripts/test-in-electron.mjs <109 files>`. It exited 0, with 109 files and 1,114 tests passed, at a load of 20.76 before and 20.35 after. `conversation-start.test.ts`, the four files of H2, `citations.test.ts` and `file-sizes.test.ts` are among them. Its report line gave the longest `daemon` file, `chain-judgments.test.ts`, 119.7 s against a budget of 60 s. The report line fails no run, and the phase did not look into that file's time. The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed test file alone, before and after (H2): each passed. `daemon-conversations-no-pane.test.ts` and `daemon-panes-claude.test.ts`, which hold the cases of B6 and C1 to C3, passed before and after with no line of them changed.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` passed for both changed `pty` files. `daemon-resume.test.ts` ran 14 tests in 16.1 s, and `daemon-conversations.test.ts` 5 tests in 8.8 s. The phase changed no `daemon` file.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `e750904d`. No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top, exited 0 at `e750904d`: "Each citation of a unit names a file that declares it."
- The broad gate was not run. It is the orchestrator's.
