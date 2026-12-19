# Design: the daemon names a case that fails on this machine across work items' gates (#1587)

## Grounding

The tree as read at `8cf2f2bcc`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule on a fix of a symptom | The issue reports a symptom: each work item met the same failing case and wrote the same workaround by hand. What produces it is named below, and it is what the issue asks to change (*Scope* items 2 to 4). |
| `CLAUDE.md` *Framing and research*, the rule that names no other product | The proposed issue's text and the window's words name no product (*Scope* item 8). |
| `docs/testing.md` *The runs of a work item*, the rule opening **Every run of the launcher that fails keeps its failures with their messages** | The kept records of failed runs are the suite's, in the clone's shared git folder. The two fields this work adds are stated there (*Scope* item 1, H1, `## Rule changes`). |
| `docs/testing.md` *The runs of a work item*, the rule opening **A run of the launcher takes as many of the machine's slots** | The suite's slots ask the daemon nothing, so a gate run outside the daemon tells the daemon nothing when it ends. The daemon learns of a failed gate from the record it leaves (*Scope* item 4). |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule opening **The inbox shows each draft release** | The precedent of a group of the inbox that is no work item's: when it is read, that it counts in no sentence and raises no notification. The new group follows it (*Scope* item 7, `## Rule changes`). |
| `docs/design.md` *Components and their states*, the rows *A group's head* and *A row of a list of records* | Both rows name "Draft releases" the inbox's last group, so the new group stands before it (*Scope* item 7, `## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The new group is a change of the inbox, so the work commits its screenshots, and the list of views gains one (*Scope* item 9, `## Rule changes`). |
| `docs/architecture.md` *State lives in three places* | What a person sets is the daemon's state and is written nowhere in the repository: the person's hides stand in the daemon's store (*Scope* item 6). |
| `docs/architecture.md` *Overall layout*, and `scripts/file-sizes.mjs` | Each new subject stands in a module of its own, and a file under `apps/desktop/src` and `apps/desktop/test` stays under 1000 lines (*Scope* items 2 to 8, `frame/plan.md` *Alternatives considered*). |
| `docs/roadmap.md` *Releases and the tracker* | What this work cuts out of the issue becomes issues the orchestrator files, sorted by tests 5 to 7 (*Scope* "Out", *What the daemon could do beyond the issue*). |

**What produces the symptom** (read). The issue reports that each of seven work items in release 0.10.4 met the same failing case of `apps/desktop/test/daemon-files-starts.test.ts` and wrote the same workaround by hand (#1566), and its comment of 2026-12-19 adds cases that failed in the gates of #1140 and #1477 under load. What produced each case's failure is outside this work: #1566 fixed the first, and the load is the subject of the launcher's slots (`docs/testing.md` *The runs of a work item*). What produced the repeated workaround is that nothing on the machine reads the failures of several work items' gates together. The launcher keeps each failed run on the machine, in one folder for every worktree of the clone (`apps/desktop/scripts/kept-failures.mjs`, its header comment), and no program reads that folder (the search below). The issue asks the daemon to become that reader, so the frame frames that change as the issue asks.

**The launcher keeps every failed run of the suite, a gate's among them** (read). `apps/desktop/scripts/test-in-electron.mjs` hands vitest the run it starts in `OWLERY_KEPT_RUN`, unless the launcher is one a case of the suite started. At the run's end the reporter `apps/desktop/scripts/test-failures.mjs` hands `kept-failures.mjs#keep` the failed files with each message, where a file or a case failed or an error stood outside every file. `keep` writes `<shared git folder>/owlery-run-failures/<start>-<pid>.json` once, whole, with `started`, `head`, `words`, `reason`, `unhandled` and `files`, and removes records older than 14 days at each write. The broad gate runs the suite through the script `test`, which is the launcher with `--all` (`scripts/gate-course.mjs`, `apps/desktop/package.json`), so a gate's failed run keeps a record like any other. No record says which branch the run stood on, or whether the gate ran it.

**Only the broad gate hands the reporter a file in `OWLERY_TEST_FAILURES`** (executed). `git grep -n OWLERY_TEST_FAILURES -- . ':!agentory/threads'` at `8cf2f2bcc` printed `scripts/gate-course.mjs`, `scripts/gate-skipped.mjs`, the reporter, the cases of `apps/desktop/test/` that start the reporter or a stand-in of `pnpm` with it, and the two editions of `docs/testing.md`. No other program of the tree sets it, so the reporter tells a gate's run from any other by that variable alone (H1).

**What the kept records of this clone held on 2026-12-19** (executed). A probe of the framer's read every record of the folder `owlery-run-failures` of the shared git folder of `<root>`, and for each failed case the branches holding the record's `head`, by `git for-each-ref --contains <head>` over `refs/heads/`, with `refs/remotes/origin/main` and `refs/remotes/origin/release/` read first as the base. Command: `node <scratch>/test_tmp_branches.mjs <shared git folder>/owlery-run-failures <root> all`, then the same with `any`, `<scratch>` being the framer's scratch folder. The records were written from 2026-12-18 to 2026-12-19.

- 548 records stood. 254 read `failed` and 294 `interrupted`, each interrupted one naming one file. 19 records came from a run with `--all` among its words, and each of them read `failed`.
- Of the runs with `--all`, 7 cases failed on two branches or more. Each is a case the issue's comment names or one of the same kind: a failure outside every case of `apps/desktop/test/machine-dialog.test.ts` and a case of `apps/desktop/test/unsaved-edit-kept.test.ts`, each on the branches of #1477, #76, #139 and #1096, and cases of `draft-releases-view`, `daemon-work-items-archive-panes`, `daemon-restart`, `korean-input` and `role-bundle-app` on two branches each.
- Of all failed runs, 16 cases failed on two branches or more. The 9 more are an agent's runs of the cases its own change wrote or changed, such as `test-failures-record.test.ts` on the branches of #1517 and #1140, which both changed the reporter.
- The case of #1566 stood in runs with `--all` on one branch only, #1517's, since the launcher kept records only from #1517's change on: a gate of a tree without that change kept nothing.
- No run with `--all` stood at a commit a base branch holds. Of the runs without it, the runs of one case alone did: a case of `apps/desktop/test/worktree-snapshot.test.ts`, which also failed on #1603's branch.

So the gate's runs alone name the cross-branch failures, and the claim "the case fails at the base too" has no gate's run to stand on (*Scope* "Out").

**A commit near the base is held by many branches** (executed). In the same probe, `180d4abe6`, the merge of release 0.10.3 into `main`, was held by the branches of several work items of release 0.11.0 and by the settle branches. A daemon that found a run's branch by asking which branches hold its head would count one run for many branches, so the record names its branch (H1).

**Reading the folder costs little** (executed). `node <scratch>/test_tmp_cost.mjs <shared git folder>/owlery-run-failures` read and parsed the 548 records, 623,478 characters, in 74 ms, in one process on the owner's Mac of 10 cores. The folder's size is bound by the 14 days `kept-failures.mjs` keeps a record and by the runs made on the machine; no limit outside the repository bounds it. The threshold of two branches (H2) is no number set from runs: it is "several work items" read as more than one.

**The window shows groups of the inbox that are no work item's from fields of the repository's message** (read). `apps/desktop/src/shared/protocol-repository.ts` gives `Repository` the optional fields `drafts` and `failedTags`, which a daemon of an earlier build does not send and a client reads as none. `apps/desktop/src/daemon/daemon-drafts.ts` reads at each client's hello, at each `readLists` and when a repository is added, holds what it read in memory, and sends every client the lists where it changed.

**The window puts text on the clipboard through the main process** (read). `apps/desktop/src/preload/preload.ts` gives the page `copyText`, which `apps/desktop/src/renderer/ledger-export.ts` uses for a document the daemon composed.

**The sizes the work grows** (executed). `wc -l` at `8cf2f2bcc`: `apps/desktop/src/renderer/renderer.ts` 925, past the guide of 800; `apps/desktop/src/renderer/shared.ts` 623; `apps/desktop/src/daemon/daemon.ts` 520; `apps/desktop/src/daemon/daemon-clients.ts` 412; `apps/desktop/src/shared/protocol.ts` 398; `apps/desktop/src/renderer/list.ts` 262; `apps/desktop/src/shared/protocol-repository.ts` 159. `apps/desktop/src/renderer/index.html`, 2012, stands in the list of exceptions of `scripts/file-sizes.mjs`. The case `apps/desktop/test/file-sizes.test.ts` fails a phase that passes the limit of 1000, and `apps/desktop/scripts/` stands outside the folders the bound holds for.

**The places that state the kept record** (executed). `git grep -n -e owlery-run-failures -e KEPT_FOLDER -e kept-failures -- . ':!agentory/threads'` at `8cf2f2bcc` printed:

- the header comments of `apps/desktop/scripts/kept-failures.mjs` and `apps/desktop/scripts/test-failures.mjs`, which state the record's form and which *Scope* item 1 changes;
- `apps/desktop/scripts/test-in-electron.mjs`, which hands the run to the reporter and states no field, and holds;
- the cases `apps/desktop/test/kept-failures.test.ts`, `apps/desktop/test/test-failures.test.ts`, `apps/desktop/test/test-failures-record.test.ts` and the helper `apps/desktop/test/launcher-tree.ts`, which match the record with `toMatchObject` or name the folder, and hold beside two more fields;
- `scripts/suite-reads.mjs`, which names the readers of the module, and holds;
- `docs/testing.md` and `docs/testing.ko.md` *The runs of a work item*, which `## Rule changes` changes.

The search is a sample, and `frame/plan.md` *Alternatives considered* leaves each further place outside the policy root to the build.

**The repository holds no `agentory/follow-up.md` and no `docs/README.md`** (read, by listing the folders). No follow-up item enters the scope. With no index, each `file:` of `## Rule changes` is the policy document itself, and its `.ko.md` edition takes the same operation in Korean.

## Scope

In:

1. **A kept record says which branch it stood on and whether the broad gate ran it.** `apps/desktop/scripts/kept-failures.mjs` writes `branch`, and `apps/desktop/scripts/test-failures.mjs` hands it `gate`, as H1 states. The header comments of both state the two fields. `docs/testing.md` and `docs/testing.ko.md` take the operations of `## Rule changes`.
2. **A module of its own reads a clone's kept records.** `apps/desktop/src/daemon/kept-runs.ts` finds a repository's shared git folder, reads each record of its folder `owlery-run-failures` in H1's form, and gives their values. It never throws, and passes over a record that does not read in the form.
3. **A module of its own judges which cases fail on the machine.** `apps/desktop/src/daemon/failing-cases.ts` gives, from the records' values, the person's hides and the daemon's home folder, the cases of H2. It reads no file, no git and no clock.
4. **A subject of its own decides when the daemon reads and what it sends.** `apps/desktop/src/daemon/daemon-failing-cases.ts` reads each repository's records when a client says hello, at each `readLists`, when a repository is added, and, while a client is connected, after each record written into the folder. It holds what it read in memory alone, and sends every client the lists, with H2's field on each repository, where a repository's cases changed. The root `apps/desktop/src/daemon/daemon.ts` builds it as it builds the drafts' subject.
5. **The repository's message carries the cases.** `Repository` of `apps/desktop/src/shared/protocol-repository.ts` takes H2's field.
6. **The person hides a case.** The daemon takes H3's message, keeps the hide in its store, and leaves the case out of H2 until two branches' gate runs started after the hide fail it again (H2).
7. **The inbox shows the group "Failing on this machine".** `apps/desktop/src/renderer/view/failing-cases.ts` draws the group and its rows, and `apps/desktop/src/renderer/failing-cases.ts` takes the presses "Copy issue" and "Hide". The group stands after the groups of the states and before "Draft releases", as `## Rule changes` states for `docs/design.md`. The rows' style stands in `apps/desktop/src/renderer/index.html`.
8. **A module of its own composes the proposed issue.** `apps/desktop/src/renderer/failing-case-issue.ts` gives the title and the body that "Copy issue" puts on the clipboard, from one H2 value, as *User scenarios & acceptance* row S9 states.
9. **The screenshot scene shows the group.** The scene's clone keeps, before the app starts, records of failed gate runs on two branches, and the run takes the view "the inbox scrolled to its group of the cases failing on this machine". The shots stand in the work item's folder `screenshots/`. Where the scene's part stands in a file the `screenshots` entry of `Check inputs` in `agentory/config.json` does not select, the same phase adds that file to the entry.
10. **The policy states the group, the row and the view.** `docs/product.md`, `docs/design.md` and their `.ko.md` editions take the operations of `## Rule changes`.

Out:

- **The program each command of a case resolved to by its name.** The issue asks the proposal to carry it. The launcher keeps no command a case started, so this needs the suite's process guard to note each start by a bare name and the program `PATH` resolves it to, and the record to keep them: a change of the suite's harness that merges on its own. It is cut into an issue (*What the daemon could do beyond the issue*).
- **The claim that the case fails at the base too.** A gate runs on a work item's branch, and no gate's record of 2026-12-19 stood at a commit a base branch holds (*Grounding*), so no record shows it. Running the case at the base is a run the daemon would start, cut into an issue.
- **Filing the issue.** Filing is an act that leaves the machine, and Owlery files no issue: the person pastes the proposal where they file issues.
- **Whether a case's failure is the work's, the machine's or the load's.** That is meaning: the rows state what the records hold, and the person and the inspector judge. The daemon's chain hands a failed gate to a crafter's pass as before (`apps/desktop/src/daemon/chain/failed-gate.ts`).
- **Runs that are not a gate's.** An agent's run of the case its change wrote fails by design, and the probe of *Grounding* shows those runs name cases that are no machine's.
- **A notification, and a count in the inbox's sentences.** The group follows the drafts' group, which raises none.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A gate's record | Given a launcher run with `OWLERY_TEST_FAILURES` naming a file, in a worktree on a branch, when a case fails, then its kept record holds `"gate": true` and `"branch"` naming that branch. A run with no such variable holds `"gate": false`. A run on a detached HEAD holds `"branch": null`. | phase 1's cases of the real launcher in a git tree |
| S2 Several branches | Given gate runs on two branches that failed one case, when a client says hello, then the repository's H2 field holds the case with both branches, the newest first, each with the commit and the start of its newest failed gate run. | phase 2's daemon case |
| S3 One branch | Given gate runs that failed a case on one branch at several commits, then H2 holds no entry for it. | phase 2's cases |
| S4 Outside a case | Given gate runs on two branches whose record names a file with errors outside every case, then H2 holds the file with `name` null, and the window's row says "Outside a case". | phase 2's and phase 4's cases |
| S5 Runs that do not count | A record whose `gate` is not `true`, whose `reason` is not `failed`, or whose `branch` is null, counts for no case. A record an earlier build wrote holds neither field and counts for no case. | phase 2's cases |
| S6 A record that does not read | A file of the folder that does not parse, is not in H1's form, or is still being written, is passed over, and every other record still counts. The window says nothing of it. | phase 2's cases |
| S7 No folder | A repository whose clone holds no folder `owlery-run-failures`, or whose shared git folder git cannot name, gets `[]`, and the window shows no row for it. | phase 2's cases |
| S8 When it reads | The daemon reads at each hello, at each `readLists` and when a repository is added. While a client is connected, a record written into the folder reaches the client's lists without a `readLists`. With no client connected the daemon reads nothing. | phase 2's daemon case |
| S9 Copy issue | A press of "Copy issue" puts on the clipboard a title that names the case and its file and says it failed in the broad gates of the count of branches on one machine, and a body that lists each branch with the commit and the time of its newest failed gate run, quotes the first line of the newest message, and says that Owlery did not read what makes the case fail. Each place where the daemon's home folder stood in the message reads `~`. The status line says the issue is on the clipboard. Nothing leaves the machine. | phase 4's built-app case, and `failing-case-issue.ts`'s cases |
| S10 Hide | A press of "Hide" takes the row out of every connected window. The hide holds across a restart of the daemon. The row comes back where gate runs started after the hide failed the case on two branches or more, and it then names those branches alone. | phase 3's daemon cases, phase 4's built-app case |
| S11 Where the group stands | The group "Failing on this machine" stands after the groups of the states and before "Draft releases", where no state is chosen and nothing is typed in the search. Its rows span the repositories, each naming its repository, the newest failure first, ties by file then case name. It counts in no sentence of the inbox, in neither the bell nor the summary, raises no notification, and the history lists none. J, K, ⇧J and ⇧K do not reach its rows. | phase 4's built-app case, and the screenshots |
| S12 Older builds | A daemon of an earlier build sends no H2 field, and the window shows no group. A window of an earlier build reads none of it. | phase 2's protocol case |
| S13 Records in no order | The folder lists its records in any order, and two repositories may hold rows at once: the rows and the branches in a row follow S2 and S11's order whatever the folder's order. | phase 2's cases |

## User flow

The work adds a flow a person follows: a person who sees a case in the inbox's group "Failing on this machine" copies the issue Owlery proposes for it, or hides the case until it fails again. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A kept record is the file `<shared git folder>/owlery-run-failures/<start>-<pid>.json`, one JSON object written once, whole, by `apps/desktop/scripts/kept-failures.mjs#keep`. Of its fields the daemon reads `started`, the run's start as an ISO 8601 time; `head`, a whole commit or null; `reason`, `failed` or `interrupted`; and `files`, each `{"file": <path from the repository's top>, "errors": [<message>], "cases": [{"name": <full name>, "errors": [<message>]}]}`. This work adds two fields to every record it writes. `gate` is `true` where the reporter was handed a file in `OWLERY_TEST_FAILURES`, and `false` otherwise. `branch` is the short name of the branch HEAD names in the folder the launcher started from, as `git symbolic-ref --quiet --short HEAD` prints it there, or `null` where HEAD names no branch or git could not say. A record of an earlier build holds neither field. | phase 2's reader `apps/desktop/src/daemon/kept-runs.ts`; a repository's own runner that writes its records in this form |
| H2 | `Repository.failingCases?: FailingCase[]`, where `FailingCase` is `{ file: string; name: string \| null; branches: { branch: string; head: string \| null; startedAt: number }[]; message: string \| null }`. A run counts where its record's `gate` is `true`, its `reason` is `failed`, its `branch` is a string, and, where the person hid the case, its `started` is later than the hide. A case is each `cases` entry of a counted run's `files`, by `file` and `name`, and a `files` entry whose `errors` is not empty, by `file` with `name` null. A case stands where counted runs failed it on two branches or more. `branches` holds each such branch once, with its newest counted run's `head` and `started` in milliseconds since the epoch, the newest first. `message` is the first line of the first message of the newest counted run's failure of the case, with each occurrence of the daemon's home folder written `~`, or null where that failure holds no message. The list holds the newest first by `branches[0].startedAt`, then by `file`, then by `name` with null first. The daemon sends `[]` where no case stands, and sends no field until it has read the repository's folder once. A daemon of an earlier build sends none, and a client reads its absence as no case. | phase 3's daemon, phase 4's window |
| H3 | The window's message `{ type: "hideFailingCase", repositoryId: number, file: string, name: string \| null }`, sent at a press of "Hide". The daemon keeps the repository, the file, the name and the daemon's clock at the message as the person's hide, in its store and never in the repository, and sends every client the lists. A message that names no repository the daemon keeps changes nothing. The message has no answer of its own. | phase 4's window |

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: A run that passed keeps nothing, and so does a launcher a case of the suite starts.
  to: A run that passed keeps nothing, and so does a launcher a case of the suite starts. A record also names the branch the folder the launcher started from had checked out, or none where its HEAD named no branch, and whether the broad gate ran the run, which it did where the gate handed the reporter a file in `OWLERY_TEST_FAILURES`. The daemon reads both to name a case that the gates of several branches failed on the machine ([docs/product.md *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*](product.md#foundation-the-inbox-the-owl-chain-and-the-inspection-sheet-with-terminals-on-call)).
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 통과한 실행은 아무것도 남기지 않고, 테스트 묶음의 테스트가 띄운 실행기도 남기지 않습니다.
  to: 통과한 실행은 아무것도 남기지 않고, 테스트 묶음의 테스트가 띄운 실행기도 남기지 않습니다. 기록은 실행기를 띄운 폴더가 체크아웃해 둔 브랜치를 적고, 그 HEAD가 브랜치를 가리키지 않았으면 브랜치를 적지 않습니다. 기록은 전체 검사가 그 실행을 돌렸는지도 적는데, 전체 검사가 `OWLERY_TEST_FAILURES`로 리포터에게 파일을 넘긴 실행이 그런 실행입니다. 데몬은 이 둘을 읽어, 여러 브랜치의 전체 검사가 이 컴퓨터에서 실패시킨 테스트를 짚습니다([docs/product.ko.md *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*](product.ko.md#바탕-작업함-owl-chain-검수-시트-그리고-불러-쓰는-터미널)).
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **The inbox shows each case that the broad gates of two branches or more failed on this machine, in the group "Failing on this machine" before the drafts' group, and each row offers the issue Owlery proposes for the case and a hide.** In release 0.10.4 the gate of each of seven work items failed one case of `apps/desktop/test/daemon-files-starts.test.ts` on the owner's Mac, and each work item wrote the same workaround by hand (#1566). In release 0.11.0 the gates of #1140 and #1477 failed built-app files their changes did not touch (#1587). The daemon reads the records the suite keeps of its failed runs in the folder `owlery-run-failures` of each repository's shared git folder ([docs/testing.md *The runs of a work item*](testing.md#the-runs-of-a-work-item)). It counts a record whose run the broad gate ran on a branch and that failed, once for each case it names and once for each file it names a failure outside every case. A case stands where such runs failed it on two branches or more, and runs of one branch at several commits count once. The daemon reads when a window connects, at the refresh and when a repository is added, and, while a window is connected, after each record written into the folder. It keeps what it read in memory alone. The group stands where no state is chosen and nothing is typed in the search, and each row names the case, its file, its repository, the age of its newest failure, each branch and the first line of its newest message. "Copy issue" puts on the clipboard a title and a body for an issue: the case, its file, each branch with the commit and the time of its newest failed run, the first line of the newest message with the person's home folder written `~`, and a sentence that Owlery did not read what makes the case fail. Owlery files no issue. "Hide" takes the row out of every window, the daemon keeps the hide across its restarts, and the row comes back where gate runs started after the hide failed the case on two branches or more. A case counts in no sentence of the inbox, in neither the bell nor the summary, raises no notification, and the history lists none, since whether it fails for the machine, for the load or for a work's change is the person's to judge. A record of an earlier build names neither its branch nor the gate, and counts for no case.
    check: apps/desktop/test/kept-runs.test.ts apps/desktop/test/failing-cases.test.ts apps/desktop/test/daemon-failing-cases.test.ts apps/desktop/test/failing-case-issue.test.ts apps/desktop/test/failing-cases-view.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **작업함은 두 브랜치 이상의 전체 검사가 이 컴퓨터에서 실패시킨 테스트를 초안 묶음 앞의 묶음 "Failing on this machine"에 보이고, 행마다 Owlery가 그 테스트에 대해 제안하는 이슈와 숨기기를 내놓습니다.** 릴리스 0.10.4에서 작업 일곱 개의 전체 검사가 모두 주인의 Mac에서 `apps/desktop/test/daemon-files-starts.test.ts`의 테스트 하나를 실패시켰고, 작업마다 같은 우회 방법을 손으로 적었습니다(#1566). 릴리스 0.11.0에서는 #1140과 #1477의 전체 검사가 변경이 건드리지 않은 빌드한 앱 파일을 실패시켰습니다(#1587). 데몬은 저장소마다 공유 git 폴더의 `owlery-run-failures` 폴더에 테스트 묶음이 남긴 실패한 실행의 기록을 읽습니다([docs/testing.ko.md *작업 하나가 거치는 실행*](testing.ko.md#작업-하나가-거치는-실행)). 전체 검사가 브랜치 위에서 돌렸고 실패한 실행의 기록을, 그 기록이 짚은 테스트마다 한 번, 테스트 밖에서 실패했다고 짚은 파일마다 한 번 셉니다. 그런 실행이 두 브랜치 이상에서 실패시킨 테스트를 보이고, 한 브랜치의 여러 커밋에서 돈 실행은 한 번으로 셉니다. 데몬은 창이 연결될 때, 새로 고칠 때, 저장소가 더해질 때 읽고, 창이 연결된 동안에는 그 폴더에 기록이 쓰일 때마다 읽습니다. 읽은 것은 메모리에만 둡니다. 묶음은 아무 상태도 고르지 않고 검색에 아무것도 치지 않았을 때 서고, 행마다 테스트, 그 파일, 저장소, 가장 최근 실패의 나이, 브랜치마다의 이름, 가장 최근 메시지의 첫 줄을 적습니다. "Copy issue"는 이슈의 제목과 본문을 클립보드에 넣습니다. 본문은 테스트와 그 파일, 브랜치마다 가장 최근에 실패한 실행의 커밋과 시각, 사람의 홈 폴더를 `~`로 적은 가장 최근 메시지의 첫 줄, 그리고 테스트를 실패시키는 원인을 Owlery가 읽지 않았다는 문장을 담습니다. Owlery는 이슈를 올리지 않습니다. "Hide"는 모든 창에서 그 행을 치우고, 데몬은 다시 시작해도 그 숨김을 지키며, 숨긴 뒤에 시작한 전체 검사의 실행이 두 브랜치 이상에서 그 테스트를 실패시키면 행이 다시 섭니다. 이 테스트는 작업함의 어느 문장에도, 종에도, 요약에도 세지 않고, 알림을 띄우지 않으며, 기록 목록에도 오르지 않습니다. 컴퓨터 탓인지, 부하 탓인지, 작업의 변경 탓인지는 사람이 판단할 일이기 때문입니다. 앞선 빌드가 쓴 기록은 브랜치도 전체 검사 여부도 적지 않으므로 어느 테스트에도 세지 않습니다.
    check: apps/desktop/test/kept-runs.test.ts apps/desktop/test/failing-cases.test.ts apps/desktop/test/daemon-failing-cases.test.ts apps/desktop/test/failing-case-issue.test.ts apps/desktop/test/failing-cases-view.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: The inbox's groups of the states and its last group, "Draft releases", take it, the last with the number of its rows, the failed tags' and the drafts', as its count.
  to: The inbox's groups of the states, its group "Failing on this machine", with the number of its rows as its count, and its last group, "Draft releases", take it, the last with the number of its rows, the failed tags' and the drafts', as its count.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업함의 상태별 묶음과 맨 끝 묶음 "Draft releases"가 이 형태를 따르고, 맨 끝 묶음의 개수는 실패한 태그의 행과 초안의 행을 더한 그 행의 수입니다.
  to: 작업함의 상태별 묶음, 행의 수를 개수로 적는 묶음 "Failing on this machine", 맨 끝 묶음 "Draft releases"가 이 형태를 따르고, 맨 끝 묶음의 개수는 실패한 태그의 행과 초안의 행을 더한 그 행의 수입니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | A case of the inbox that fails on this machine | No ground, with `--line-edge`, in the inbox's group "Failing on this machine", after the groups of the states and before "Draft releases", the newest failure first. Its first row is the case's full name in `--ink`, or "Outside a case" for a failure outside every case, cut with an ellipsis where it does not fit, and the age of its newest failure after it in `--font-fact` and `--ink-faint`. Under them stand its file in `--font-mono` at `--size-caption` in `--ink-faint` and its repository's name at `--size-second` in `--ink-muted`; then "Failed in the broad gates of 2 branches:" and each branch, at `--size-second` in `--ink-muted`; then the first line of its newest message in `--font-mono` at `--size-caption` in `--ink-faint`. Each is cut with an ellipsis where it does not fit. The row itself is no button and no line of the inbox: it selects no work item, shows no preview, and J, K, ⇧J and ⇧K do not reach it. At its end stand two buttons of the form *A button*, "Copy issue", which says "Puts an issue for this case on the clipboard" to a pointer, and "Hide", which says "Hides the case until the gates of two branches fail it again" to a pointer. | — | — | — | — | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 작업함에서 이 컴퓨터에서 실패하는 테스트 | 바탕이 없고 `--line-edge`이며, 작업함의 묶음 "Failing on this machine"에, 상태별 묶음 뒤와 "Draft releases" 앞에, 가장 최근 실패가 먼저 오게 섭니다. 첫 줄은 `--ink`의 테스트 전체 이름이고, 모든 테스트 밖의 실패는 "Outside a case"이며, 자리가 모자라면 말줄임표로 자르고, 그 뒤에 가장 최근 실패의 나이가 `--font-fact`와 `--ink-faint`로 옵니다. 그 아래에 파일이 `--font-mono`, `--size-caption`, `--ink-faint`로, 저장소 이름이 `--size-second`, `--ink-muted`로 서고, 다음에 "Failed in the broad gates of 2 branches:"와 브랜치마다의 이름이 `--size-second`, `--ink-muted`로, 그다음에 가장 최근 메시지의 첫 줄이 `--font-mono`, `--size-caption`, `--ink-faint`로 섭니다. 모두 자리가 모자라면 말줄임표로 자릅니다. 행 자체는 단추도 작업함의 줄도 아니어서, 작업을 고르지 않고 미리 보기를 보이지 않으며 J, K, ⇧J, ⇧K가 닿지 않습니다. 행 끝에는 「단추」 형태의 단추 둘이 섭니다. "Copy issue"는 포인터에 "Puts an issue for this case on the clipboard"라고 말하고, "Hide"는 포인터에 "Hides the case until the gates of two branches fail it again"이라고 말합니다. | — | — | — | — | — |
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the inbox, the inbox scrolled to its group of draft releases, the question screen,
  to: the inbox, the inbox scrolled to its group of draft releases, the inbox scrolled to its group of the cases failing on this machine, the question screen,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 작업함, 초안 릴리스 묶음까지 스크롤한 작업함, 질문 화면,
  to: 작업함, 초안 릴리스 묶음까지 스크롤한 작업함, 이 컴퓨터에서 실패하는 테스트의 묶음까지 스크롤한 작업함, 질문 화면,
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene's clone keeps the failed runs of the broad gate on two branches, so the inbox shows a case failing on this machine.** Before the app starts, the run writes into the folder `owlery-run-failures` of the scene's shared git folder two records of failed gate runs, each on its own branch, that fail one case, in the form the suite's launcher writes. The view of the inbox scrolled to that group shows the row with its two buttons, and presses neither.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면의 클론은 두 브랜치에서 실패한 전체 검사의 실행을 남겨 두므로, 작업함은 이 컴퓨터에서 실패하는 테스트를 보입니다.** 앱이 뜨기 전에 실행은 장면의 공유 git 폴더의 `owlery-run-failures` 폴더에, 각기 다른 브랜치에서 한 테스트를 실패시킨 전체 검사 실행의 기록 둘을 테스트 묶음의 실행기가 쓰는 형태로 씁니다. 그 묶음까지 스크롤한 작업함의 화면은 단추 둘이 선 행을 보이고, 어느 단추도 누르지 않습니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

- nothing
  why: the work adds two fields to the suite's kept record, a reader of those records in the daemon, a field and a message of the protocol, a group of the inbox and the rules that state them; it takes no code, case or sentence out of the tree.

## What the daemon could do beyond the issue

- **Name the program each command of a failed case resolved to.** The issue's own last clause, cut out of this work (*Scope* "Out"). The suite's process guard sees each start of a process by a case of the layers `process`, `daemon` and `pty`. It could keep, for each failed case, each command started by a bare name and the program `PATH` resolved it to, and the proposed issue would carry them: in #1566 that line would have named the shim of a Python version manager in place of `/usr/bin/xattr`.
- **Run a named case once at the base's tip.** The daemon could run the case's file in a clone of its own at the tip of the base the branches share, and say whether it fails there too, which tells a case the machine or the base fails from one the load fails. No gate's run stands at a base commit today (*Grounding*).
- **Say in a failed gate's own output which other branches failed the same case.** `scripts/gate-course.mjs` could read the same records after a run that failed, so the orchestrator and the inspector of a work item read it at the failure, under the plugin as under the daemon's chain.
- **Hand the crafter's failure pass the other branches' failures.** Where the daemon's chain hands a failed gate to a crafter's pass (`apps/desktop/src/daemon/chain/failed-gate.ts`), the pass's prompt could name the branches whose gates failed the same case, so the pass can close it `rejected` on that ground without a fix.
- **Keep the machine's load beside each failed run.** The gate's line records the 1-minute load at a run's start and end; the kept record holds none. With it, a row could say whether each branch's failure came under load, as the issue's comment reads its instances at loads of 70 to 295 on 10 cores.
- **Count a case that fails on the hosted runner across pull requests.** The daemon reads the checks of each followed pull request (`apps/desktop/src/daemon/pull-request-checks.ts`). A case that fails `check` on several pull requests is the hosted runner's counterpart of this group.

Framed 2026-12-19 by framer, before the build.
