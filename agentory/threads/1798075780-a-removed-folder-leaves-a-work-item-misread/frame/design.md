# Design: a work item without its folder is read from its branch by every reader of its record

The tree as read at `5d64f8d7f`.

Words used below. A folder is **gone by hand** where the folder of the work item's worktree does not stand and the daemon reads no store of an archive that removed it. The **directory** of a work item is `agentory/threads/<id>/`. The **facts of the head** are what the daemon reads of the work item's records at the commit its branch stands at: the route, the roles, the skeleton, the workflow, the inspection, the marks of the commits, what came back, the count of the build's commits, the work the branch took. The **pass** is the daemon's read of every branch while a client is connected.

## Scope

1. **One module says where a work item's records are read, and the readers of a commit take that place** (R1 to R6). The new module is `apps/desktop/src/daemon/record-source.ts` (H1). `apps/desktop/src/daemon/branch-record.ts` also gives the directory it found on the branch, and `apps/desktop/src/daemon/daemon-record.ts` keeps it. The readers that take the place:
   - the facts of the head, in `apps/desktop/src/daemon/daemon-reads.ts` and `apps/desktop/src/daemon/inspection-state.ts`;
   - the sheet of the records and the text of one record, in `apps/desktop/src/daemon/daemon-reads.ts`;
   - the record of the merged commit, in `apps/desktop/src/daemon/late-reversals.ts`;
   - the look for a pull request of a branch that was pushed under another name, in `apps/desktop/src/daemon/pull-request-find.ts`.
2. **A request's hold and its batch read a member without a folder from the record the daemon holds of it** (Q1 to Q5), in `apps/desktop/src/daemon/daemon-chain-start.ts` and `apps/desktop/src/daemon/daemon-word.ts`.
3. **A change of the route of a work item whose folder is gone by hand is refused with a sentence that names the folder** (C1, C2), in `apps/desktop/src/daemon/route-change.ts` and `apps/desktop/src/daemon/daemon-route.ts`.
4. **The comments that state the old facts are rewritten in place**, among them those of `readBackRecords`, `recordFile`, `answerBatch` and `changeRoute` in `apps/desktop/src/shared/protocol.ts` and the fields' comments in `apps/desktop/src/shared/protocol-work-item.ts` that say a fact is null where the worktree's folder is gone.

Out, with why:

- **Writing on the branch without a folder**: a person's word, a change of the route, a stage's record. Each needs a commit made with no worktree. #1922 asks that nothing is written.
- **The rewrite of a pull request's body at a head the person pushed**, in `apps/desktop/src/daemon/daemon-pull-request.ts`. It runs git and `gh` in the worktree. With a cleared inspection now read, such a work item gets the sentence the daemon has for it, that the worktree holds no one directory of the records, also after a restart. The body is rewritten once the folder is back.
- **A merge by Owlery.** It is held with its own sentence while the folder is gone, as today.
- **The plan that moves a repository's check and the exported ledger**, in `apps/desktop/src/daemon/daemon-repositories.ts` and `apps/desktop/src/daemon/daemon-ledger-export.ts`. Both say in words that the worktree is gone and that its records were not read, which is true. Neither hides a fact.
- **What starts, runs or commits in the worktree**: a stage, a gate, a pane, a bring-up, a carry, a line comment. Each needs the folder and is refused without it.
- **The issue a work item was picked from.** #1877 decided how it is read, and that stays.

## User scenarios & acceptance *(mandatory)*

In each scenario the folder is gone by hand unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| R1 after a restart | Given a work item whose branch holds its records with a cleared inspection, when the daemon starts and its first pass has ended, then the lists carry the facts of the head that they carried while the folder stood | a daemon case that compares the lists before and after |
| R2 a new commit | Given a running daemon, when the branch gets a commit from another worktree, then the lists carry the facts of the new head after the pass that found it | a daemon case |
| R3 the sheet | Given R1, when a client asks for the sheet of the records or for the text of one record, then the daemon answers from the branch's head as it does with the folder standing. A work item whose folder an archive removed is answered so too while its branch stands. Where the branch did not say which directory is the work item's, the answer is today's sentence that the worktree is gone | a daemon case for each of the three |
| R4 a late reversal | Given a merged pull request and a decision reversed in a commit after the merged one, when the daemon starts, then the lists name the reversal as missing from the merged commit. A press to carry it is still refused, since the folder is gone | a daemon case |
| R5 the folder comes back | Given R1, when the worktree stands at its path again, then the next pass reads the record in the worktree, with what no commit holds, and the facts of the head by the directory found there. Where that directory is the one the facts were read with and the head stayed, the facts are not read again | a daemon case, with one row where the routing in the worktree gives the work item another directory |
| R6 the branch does not say | Given that the branch is gone, that no directory or more than one on it names the branch, that another work item of the repository holds the branch name, or that git failed, then the facts of the head are absent as today and what was last held of the record stays. A read that git failed is tried again at the next pass | rows of the module's test file, and one daemon case for the failed read |
| R7 a branch pushed under another name | Given a branch whose upstream has another name and holds the work item's records, when the daemon looks for its pull request, then it finds it as with the folder standing | a case of `apps/desktop/test/pull-request-find.test.ts` |
| R8 what it costs | Given that the head stayed and the facts were read, then a pass starts one git process for the repository, however many of its work items have no folder | a daemon case that notes git's calls |
| Q1 a request goes on | Given a request of two work items where the one without a folder holds a batch with no open question, then the hold does not count it as still being framed, and the other's chain starts, in the running daemon and after a restart | a daemon case for each |
| Q2 a chain that already rests | Given Q1 where the other chain rests on the hold since before the branch was read, when the branch's record is read, then that chain starts with no press of a person | a daemon case |
| Q3 the batch is answered | Given a request where the work item without a folder holds a batch with no open question, when a person answers the others' questions, then the answers are written | a daemon case |
| Q4 the batch needs a word there | Given that the record held of the work item without a folder has an open question of the batch, or holds no batch, then the request's batch is refused before any answer is written, with the sentence that names the folder. Its request waits until the folder is back or that work item is archived or deleted, and each of the three starts the chains that rested on the hold with no press (amended 2026-12-24, by round 1). A member's own chain that rested on the hold keeps resting while its folder is away, with the sentence that names the folder | a daemon case, one row for each |
| Q5 a stopped member at the start | Given a stopped work item without a folder whose branch holds its batch, when the daemon starts, then it keeps its request | a daemon case |
| C1 a change of the route | Given a work item that is not archived, when a person changes its route, then the change is refused with "Nothing was written into the work item, since its folder `<path>` is gone. Once its worktree stands there again on its branch, send again what was not written.", the stored route stays, and no file and no commit is made | a daemon case |
| C2 the folder goes meanwhile | Given a change that was taken while the folder stood, when the folder goes before its commit, then the change waits without a failed try in the system's words, and is committed once the worktree is back | a daemon case that holds git |

## User flow

No flow of steps changes, so no `user-flow.md` is owed. A person sees facts that were missing, and one refusal at the press of a dialog that stands.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The place of a work item's records**: a folder git is run in, and the work item's directory in it as an absolute path under that folder. It is the first of these that applies. The folder of the worktree stands and holds a `.git`: the worktree and the directory found there. Where none is found there, the next applies only where the store of an archive that removed the folder stands, and otherwise there is no place. An archive's store gives the records: the repository's folder and the directory's path the store names. Where there is no place and the head did not move, the facts stay as last read. Gone by hand: the repository's folder and the directory the last answered read of the branch found, or no place where no read answered. The directory need not stand on disk in the repository's folder, so a reader that takes a place reads a commit and never the disk. | the readers of *Scope* item 1; phase 2 for a member's folder |
| H2 | **The record held of a work item without a folder says whether it holds a batch and which questions of it are open**, as the lists carry it (`questions`, `noBatch`). No field of the protocol is added. | phase 2, for the hold and the batch |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그런 작업에 사람이 남기는 말은 적을 워크트리가 없으므로 데몬이 거절합니다.
  to: 이때 경로, 검수, 기록 시트처럼 브랜치 head의 기록에서 보여 주는 것은 그 브랜치를 지목하는 디렉터리로 읽습니다. 그런 작업에 사람이 남기는 말은 경로를 바꾸는 것까지 적을 워크트리가 없으므로 데몬이 거절합니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 이때는 폴더가 있는 동안 머지된 커밋을 읽어 둔 경우에만 견줍니다.
  to: 머지된 커밋의 기록은 브랜치를 읽을 때 찾은 디렉터리로 찾습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그래서 아직 프레임을 짜는 작업의 판단과 프레임은 그동안에도 돌고, 사람의 메시지 하나가 요청 전체에 답합니다.
  to: 그래서 아직 프레임을 짜는 작업의 판단과 프레임은 그동안에도 돌고, 사람의 메시지 하나가 요청 전체에 답합니다. 사람이 폴더를 지운 작업의 묶음은 데몬이 지닌 그 작업의 기록에서 읽고, 그 작업 때문에 요청의 답을 거절하는 것은 그 기록에 묶음의 열린 질문이 있거나 묶음이 없을 때뿐입니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A person's word on such a work item is refused, since there is no worktree to write it in.
  to: What the daemon shows of the records at the branch's head, the route, the inspection and the sheet among them, it then reads by the directory that names the branch there. A person's word on such a work item, a change of its route among them, is refused, since there is no worktree to write it in.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where the folder is gone and the daemon reads no such store, the record it compares is the one it last held, which a read of the branch replaces, and it compares only where it read the merged commit while the folder stood.
  to: Where the folder is gone and the daemon reads no such store, the record it compares is the one it last held, which a read of the branch replaces, and it finds the record at the merged commit by the directory that read found.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon starts no stage of a work item that holds its batch while its request holds an open question of the batch or a work item that holds none yet, so the judgment and the frame of the work items still framing run meanwhile, and one message of the person's answers the whole request.
  to: The daemon starts no stage of a work item that holds its batch while its request holds an open question of the batch or a work item that holds none yet, so the judgment and the frame of the work items still framing run meanwhile, and one message of the person's answers the whole request. The batch of a work item whose folder a person removed is read from the record the daemon holds of it, and the request's answers are refused for it only where that record holds an open question of the batch or no batch.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the flag that a reading of a branch was made without the directory | `apps/desktop/src/daemon/daemon-work-items.ts#BranchReading.withoutDirectory` | the reading holds the directory it was made with, which says the same and also tells another directory |
| the expectation that the sheet of a work item without a folder is refused | `apps/desktop/test/daemon-branch-record.test.ts`, the case "are named by neither request of the inspection sheet" | R3 in its place; the sentence stays for a branch that does not say |
| the expectation that a daemon started without the folder sends no facts of the head | `apps/desktop/test/daemon-reads-records.test.ts`, which now holds that they are sent | R1 in its place |
| the expectation that a batch is refused where the member without a folder has no open question | `apps/desktop/test/daemon-branch-record.test.ts`, that row of the case of W2 of #1902 | Q3 in its place; Q4 keeps the refusal where a word is needed there |

## What the daemon could do beyond the issue

- **Put the worktree of a folder gone by hand back at its path, from its branch, at one press.** It would end every refusal this work leaves. No open issue holds it: #898 is about the restore's listing in git. It is a new act, so it is not taken here.
- **Say on the work item's line that its folder is gone.** Today the lists carry it only as the reason a hand act is held. The act above would need it, so the two belong in one issue.

Amended 2026-12-24 by the orchestrator, by phase 1 (`trail/phases/phase-1.md`): H1, and a row of `## Removes`.

Amended 2026-12-24 by the orchestrator, by round 1 (`trail/rounds/round-1.md`): Q4 on what ends the wait. At its start the daemon takes the turn of each request that has a chain resting on the hold, those whose folders all stand among them.

Framed 2026-12-24 by framer, before the build.
