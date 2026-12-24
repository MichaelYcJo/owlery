# Design: a stage cut before its record is committed runs again whole

The tree as read at `84223f721`.

## Scope

"The commit" below is the commit of a stage's record. It is "refused" where a hook or git refuses it, where it passes the limit of one commit, or where Owlery could not write one of its files. An end by the daemon's own close is no refusal. "The kept commit" is H1's file. "The cut stage" is the stage whose commit the daemon's end cut.

In:

1. **The daemon keeps what a finished stage's commit holds until that commit stands.** Once a stage's answer has passed its checks, and before Owlery writes the first of its files into the worktree, the daemon writes H1's file into its run folder. It removes the file once the commit stands, or once it was taken back and H2's decision stands. The file's form, its write, its read and its removal live in `apps/desktop/src/daemon/stage-commit-kept.ts`.
2. **The next run of the chain finishes a kept commit before it does anything else.** It starts no session for it (S1 to S11). This lives in `apps/desktop/src/daemon/cut-commit.ts`, which the chain's run calls at the top of its turn, before it commits a waiting change of the route and before it reads the step owed.
3. **The stages that keep their commit** are those whose answer or files come from a framer, a crafter, a proofer or an inspector: the frame and the reframe, a build's phase, a review round, the fix pass of a round, the pass of a batch of line comments, the pass on a failure of a check, the pass on a merge of the base, and the inspection.
4. **A refused commit is kept too, and the next start makes it once more.** The rule is the one of a cut: what stands is committed, and no session is paid for (S16). It takes the record as a hook or the person left it (S8). Where the branch's head holds the stage's record in any text, the stage is recorded and nothing is taken back (H4). Otherwise, where the commit is refused a second time, or the branch or a file moved away from it, Owlery takes back what it wrote, by H4, and the record says why (H2). A text of another hand at a path of `texts` is copied first (S8). The stage then runs again whole, and its first step for the person does not stand beside the second in the same words, unless the person marked it taken (S7 to S9). The pass on a merge of the base does not run again while the branch holds the base's commit its record names: its blocks stay, and its questions get their ruling.
5. **A stage of a crafter whose records Owlery left uncommitted at a cut no longer stops the chain.** Today a build cut there is refused at the next start, over Owlery's own change of `decisions.md` and of the plan's Status cell. Items 2 and 4 leave no such change behind.
6. The rules of `## Rule changes`, in both editions.

Out:

- **The orchestrator's stages:** the judgment of the route, of convergence, the weighing, the settlement, the fold and the rulings. #1807 and #660 answered a cut of the judgments, #1941 holds the route's, and #1942 what stays of a judgment whose commit is refused.
- **An end of the daemon before H1's file stands**, which is while the session works, while its answer is checked, or while its commit waits for its turn behind another. Nothing is written into the worktree then, so no step stands twice. The stage runs again as today.
- **The questions a stage asked, where the daemon ends after the commit stood and H1's file is gone, and before the orchestrator's ruling is committed.** They are lost as today: *What the daemon could do beyond the issue* names it.
- **The gate's record, a failure's record, the routing and `batch: none`.** Owlery writes them from its own reads, so no answer is lost and no step is left.
- **The chain command of a pane.** Its answer stands in a file the session names, and the same call commits it again, after a refusal too, with today's sentences. It hands its commit no step (`frame/grounding.md` F14).
- **A power loss that loses H1's file itself.** The daemon syncs no file of its run folder to the disk.

## User scenarios & acceptance *(mandatory)*

Each case of "ends" covers both ends: the process is killed, and the daemon closes and ends the commit, which it does 3 seconds after the close began.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 one step, one session | Given a stage of *Scope* item 3 whose answer leaves a step, when the daemon ends while a hook holds the commit and another starts, then the head holds the step once, the record is the first answer's, the commit has the subject and the trailers it would have had, and no second session of the stage started. | `apps/desktop/test/chain-stage-cut.test.ts`, for each stage of the item, one of them by `SIGKILL` of a daemon in its own process |
| S2 cut between two writes | Given a kept commit of which the worktree holds none, some or all of the writes, when the chain runs, then the commit holds each of them once: the record, the steps, a decision on a `.env` file, the rows of `trail/refusals.md`, the batch of a frame, the Status cell of a phase and each reversal the pass took in. | the same file, and `apps/desktop/test/stage-commit-kept.test.ts` for the texts |
| S3 the commit had landed | Given a daemon that ended after the commit stood and before the file was removed, or an earlier daemon's git that finished the commit alone, then no second commit is made and the chain goes on. | the case file of S1 |
| S4 what follows the commit | Given an answer that asked questions, or whose stage stops the chain after its commit, as a `withheld` verdict or a pass that left a finding open does, then the questions get their ruling once, or the chain stops with the sentence it would have stopped with. | the case file of S1 |
| S5 a person's word | Given a step of the kept commit that the person marked taken, or a decision they reversed, before the chain ran, whether or not the commit of that word carried `decisions.md` to the head first, then the word stands and the block stands once. | the case file of S1 |
| S6 the branch gained commits | Given a head that moved to a commit which holds the one H1 names, and no other text at H1's paths, then the commit is made on the new head. A phase's Status cell names the head its commit is made on. A round's or an inspection's record keeps the target it was read at, and the order reads the later commits as it reads any commit after a record. | the case file of S1 |
| S7 the branch was rewritten | Given a head that no longer holds the commit H1 names, and not the stage's record either (H4), then nothing of the kept commit is committed. Owlery puts its own text of each file back to the head's, takes the kept blocks out of `decisions.md` by H4's rule and puts a reversal it marked `applied` back to `reversed`. A file a session wrote stays as it stands. H2's decision is committed, and the stage runs again. The same holds where a path of H1's `paths` that Owlery does not write is gone, unless the kept head holds it, and where the worktree and the head both hold the kept head's own text there: the commit would stand without the session's work. | the case file of S1 |
| S8 another text at a path | Given a path of H1's `texts` where the head or the worktree holds neither of H1's two texts, and a head that does not hold the stage's record (H4), then the same as S7. Where the commit was refused before and the other text stands in the worktree alone, it is committed as it stands in place of H1's, as long as it still holds what the stage recorded: a hook that rewrites the record, or the person who answered the refusal, wrote it. A plan then takes its Status cell with the head the commit is made on. A record that no longer reads stops the chain with the reader's words, with nothing written and the kept commit left, and so does a build's plan that holds another text no commit holds, where its commit cannot be made: no build starts over it. Another text that stands in the worktree and not at the head is first copied into `taken-back/<work item id>/` of the run folder through `apps/desktop/src/daemon/taken-back-copies.ts`, since the stage that runs again writes over it, and H2's grounds name the copy from the run folder. The failure the chain lists the stage with, which no commit holds, gives the copy's whole path, and no agent is handed it. Where the copy fails, the chain stops with the path, no session starts and the kept commit stays. | the case file of S1, `apps/desktop/test/cut-commit.test.ts` and `apps/desktop/test/chain-stage-recorded.test.ts` |
| S9 git refuses again | Given a kept commit that was refused once, while the daemon ran or at a start, when the next start makes it and it is refused again, then the same as S7: H2's decision is committed, and the stage runs again in that same start. A pass on a merge that stands runs no second time: its merge stays with no record, its blocks stay, its questions get their ruling, and the round follows. A frame that runs again hands the person each question of its own that no question of the first batch asks, and the chain waits for them. Where the commit of H2's decision is refused too, git takes no commit at all: the decision is taken out of the file again, the chain stops with git's first words, no session starts, and the kept commit stays for the next start. This last holds in S7 and S8 as well. | the case file of S1, with a hook that refuses the stage's record alone, and one that refuses every commit |
| S10 the earlier git still runs | Given an `index.lock` in the worktree's git folder at the chain's start, as the git of a killed daemon holds while its hook runs, then the chain says that it waits for that git, and finishes the kept commit once the lock is gone. After the limit of one commit it stops with a sentence that names the lock, and the kept commit stays for the next start. | the case file of S1 |
| S11 the start is refused, or the daemon closes again | Given a chain that cannot start, as on a worktree on another branch, or a daemon that closes while it finishes, then the kept commit stays for the next start. | the case file of S1 |
| S12 a file that does not count | Given a kept commit whose stage is not the newest of the stored chain, by kind, round and start, then it is removed and nothing else happens. A file that does not read, or whose `form` is another build's, is removed, H2's decision says so, and the stage runs again. | `apps/desktop/test/stage-commit-kept.test.ts`, and the case file of S1 |
| S13 the stage in the window | Given a finished kept commit, then the chain lists the cut stage as finished, or as failed with the sentence of S4, and not as one the daemon's end cut or whose commit was refused. | the case file of S1 |
| S14 no file can be written | Given a daemon with no run folder, or a run folder that refuses the write, then the stage commits as today, and the log names why nothing was kept. | `apps/desktop/test/stage-commit-kept.test.ts` |
| S15 the work item goes | Given a kept commit of a work item that is deleted, or an id given to a new one, then the file is removed. | the case file of S1 |
| S16 the commit is refused once | Given a stage of *Scope* item 3 whose commit is refused while the daemon runs, or a cut stage whose commit is refused at the next start, then the chain stops with git's first words and says that the next start makes the commit again before any session. H1's file stays and says that it was refused. What Owlery wrote stays in the worktree, with each word a person gives on it. No pass's record is put back, and no pass is told to hand back its closes again. At the next start S1 to S8 hold for it as for a cut: once the hook lets it through, the head holds the step once and no second session started. A record the hook or the person changed is committed as it stands (S8). Where no file could be kept (S14), a refusal does what it does today, and the pass that runs again leaves no step that still stands in the same words (H4). | the case file of S1, for each stage of the item, with a hook that refuses once; one case with a step the person marked taken while the hook ran, and one with an edit of a `.env` file; `apps/desktop/test/chain-stage-recorded.test.ts`, with a hook that rewrites the record as it refuses it |
| S17 a branch's new name waits too | Given a kept commit and a branch's new name that no commit holds (#1959), when the chain starts, then the kept commit is finished first, the name's commit follows it, and the next stage starts after both, with no second session of the cut stage. Where the name's commit is refused after the kept one stood, the chain stops with the name's sentence, the kept commit's stage stays finished, and the next start commits the name. | `apps/desktop/test/chain-stage-recorded.test.ts` |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The kept commit:** `<run folder>/stage-commits/<work item id>.json`, one JSON object, written whole and readable by the person alone. `form`: 1. `stage`: `{kind, round, startedAt, refusals}`, as the stored chain lists the stage. `directory`: the work item's directory, from the worktree's top, with `/`. `head`: the whole id of the commit it was to be made on. `texts`: for each file whose whole text Owlery gives, `{path, before, after}`, each text or null where no file stands. `paths`: every path the commit names, those of `texts`, `decisions.md` and the files a session left in the worktree among them. `cell`: `{path, phase}` for a build, whose `after` is then written again with the head the commit is made on, and otherwise null. `blocks`: each block the commit adds to `decisions.md`, `{is, id, text}`, `is` being `step`, `decision`, `question` or `batch`. `applied`: each reversal it marks, `{id, commit}`. `subject` and `trailers`. `refused`: null, or git's first words where the commit was refused once. `then`: `{asks, stops}`, `asks` being `{asked, round, questions}` as the ruling takes them or null, and `stops` the sentence the stage fails or the chain stops with, or null. Where a reader finds a block of the same kind and id in `decisions.md` with the same lines but for `state:`, `reversal:` and `answer:`, the block is there. A block whose id another block took is added under the next id. | phases 2 and 3, and the daemon of a later start, which may be another build |
| H2 | **The decision that says why:** a block of `decisions.md` of the kind `local`, `by: owlery`, with no `heavy:` line. `decided:` says that the first answer of the named stage was not committed and the stage runs again. `grounds:` says what first kept the commit from standing, the daemon's end or a refusal, and one of: the branch no longer holds the named commit; the named path holds another text, with the copy S8 keeps; the named path no longer holds what the stage left; git refused the commit again, with its first words; the kept file did not read. `decisions.md` is committed alone with it, before the stage's next session, under the subject `chore: record why a cut stage runs again`, which `apps/desktop/src/daemon/chain/record-names.ts` reads as a commit of Owlery's own. | the person, and phase 3's build stage, which refuses an uncommitted `decisions.md` |
| H4 | **What the start asks first, and what a take-back takes out of `decisions.md`.** The start asks whether the branch's head holds the stage's record, in any text, as the chain's order reads it: for a build, the phase's Status cell closed in `frame/plan.md`; for a frame, `frame/design.md`, and for a reframe the line of its round under the mark; for a round, its record; for a pass on a merge, the merge's record; for each other pass, a close of each finding, comment or failure it closed, or, where it closed none, each reversal it took in standing `applied`; for an inspection, a verdict more than before it. Where the head holds it, the stage is recorded: each block stays, no decision says that it runs again, the kept paths no commit since holds and the blocks the head lacks are committed under H1's subject, however often git refused that, and the stage ends as a finished one. A build's plan is committed with them, its Status cell naming the head, unless a commit under the build's own subject closed it, since the next phase starts right after the build's record commit. A pass on a merge whose merge stands is the one exception: the branch without its record owes a round and not the pass, so S9 holds for it. Where the text at the head does not read, the chain stops with the reader's words and the kept commit stays. Only where the records still owe the stage is it taken back, and then out goes each block the kept commit wrote there, but for four that stay: a block that carries a person's word, which is a step that stands `taken`, a question that is answered, and a decision in any state but the one it was written in; a step, a question or a decision the head holds, because a take-back removes only what no commit of the branch holds; the decision on an edit of a `.env` file, because the edit stands whatever became of the commit; and each block of a pass on a merge that stands, because no later session leaves it again. The block of a batch that held no question goes though the head holds it, because the frame writes its batch again. No stage leaves a step that already stands `left` in the same words, by what it does and how (`apps/desktop/src/daemon/stage-outcome.ts`), so the stage that runs again does not double the step that stayed. A step it words otherwise stands beside it, and so does a step the person marked taken. One of the last two kinds that stay is written where the cut left it unwritten, and reaches the head with H2's decision. No other block changes. The rule lives in `apps/desktop/src/daemon/cut-commit.ts`. | phase 3 |
| H3 | **The names of the new test files:** `apps/desktop/test/chain-stage-cut.test.ts` and `apps/desktop/test/stage-commit-kept.test.ts`. | the `check:` lines of `## Rule changes`, and phases 2 and 3 |

## Rule changes

- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **데몬은 끝난 단계의 기록 커밋을 그 커밋이 설 때까지 자기 실행 폴더에 두고, 데몬이 그 커밋 도중에 끝났으면 체인의 다음 실행이 세션을 띄우지 않고 그 커밋을 마칩니다.** 프레임, 빌드의 단계, 리뷰 회차, 수정 단계, 검수가 여기에 듭니다. 커밋은 저장소의 hook을 돌리므로 몇 분이 걸릴 수 있고, 그사이에 끝난 데몬은 기록과 사람에게 남긴 단계를 커밋하지 않은 채 워크트리에 남깁니다. 단계를 다시 돌리면 값을 두 번 치르고 사람에게 남긴 단계가 둘이 됩니다. 그래서 데몬은 워크트리에 처음 쓰기 전에, 커밋이 담을 것과 커밋이 놓일 head와 커밋 뒤에 할 일을 `stage-commits/<작업 id>.json`에 적고, 커밋이 서거나, 쓴 것을 되돌린 까닭이 커밋되면 지웁니다. 이 파일은 체인의 위치가 아닙니다. 다음에 돌릴 단계는 여전히 기록이 정합니다. 체인은 저장된 체인의 가장 새 단계가 그 파일의 단계일 때만 그것을 쓰고, 빠진 것만 채워 커밋하므로 사람이 남긴 말은 그대로 남습니다. 앞선 데몬의 git이 아직 index를 잡고 있으면 커밋 하나의 제한 시간까지 기다립니다. git이나 hook이 커밋을 거절해도 데몬은 이 파일과 쓴 것을 그대로 두고 체인을 git의 말과 함께 멈추며, 다음 시작이 세션을 띄우기 전에 그 커밋을 한 번 더 합니다. 이때 기록은 hook이 고쳤거나 거절에 답한 사람이 고친 글 그대로 커밋하되, 그 글이 단계가 기록한 것을 여전히 담고 있어야 합니다. 무엇이든 되돌리기 전에, 시작은 브랜치의 head가 그 단계의 기록을 어떤 글로든 이미 담고 있는지 체인의 순서가 읽는 대로 묻습니다. 닫힌 Status 칸, 프레임의 설계, 회차나 머지의 기록, 수정 단계가 닫은 지적, 하나 더 늘어난 판정이 그 기록입니다. 사람이 손으로 커밋한 뒤처럼 이미 담고 있으면 그 단계는 기록된 것입니다. 데몬은 아직 어느 커밋에도 없는 나머지를 커밋하고 체인은 이어 갑니다. 기록을 읽을 수 없으면 체인은 읽지 못한 까닭을 말하며 멈춥니다. 기록이 여전히 그 단계를 요구하는데 브랜치가 그 head를 더는 담지 않거나, 어느 경로에 다른 글이 있거나, 단계의 세션이 남긴 파일이 남긴 그대로가 아니거나, git이 커밋을 두 번째로 거절하면 마치지 않습니다. 그때 데몬은 자신이 쓴 것을 되돌리고, 까닭을 `decisions.md`에 `owlery`의 결정으로 적고, 단계를 처음부터 다시 돌립니다. 사람의 말이 있는 블록은 남고, head에 있는 단계 블록과 질문과 결정, `.env` 파일을 고친 일을 적은 결정도 남습니다. 되돌리기는 브랜치의 어느 커밋에도 없는 것만 지웁니다. 같은 말로 이미 `left`인 단계 블록은 어느 단계도 또 남기지 않으므로, 다시 도는 단계는 그런 블록을 두 번 남기지 않습니다. Owlery가 쓰는 경로에 다른 손이 쓴 글이 있으면, 다시 도는 단계가 그 위에 쓰므로 먼저 실행 폴더의 `taken-back/<작업 id>/`에 복사하고, 결정이 그 사본을 밝히며, 창에 보이는 단계의 실패가 그 사본의 전체 경로를 알려 줍니다. 복사할 수 없으면 체인은 그 경로를 말하며 멈추고 세션을 띄우지 않습니다. 빌드의 계획에 어느 커밋에도 없는 변경이 있을 때도 아무것도 되돌리지 않고 그렇게 멈춥니다. 그런 변경 위에서는 빌드가 시작하지 않기 때문입니다. 다시 도는 프레임은 첫 묶음에 없던 질문을 사람에게 마저 넘깁니다. 기준 브랜치의 머지를 맡은 crafter의 단계는 브랜치가 그 머지를 담고 있는 동안 다시 돌리지 않습니다. 머지는 기록 없이 남고, 그 단계가 남긴 단계 블록과 결정도 남고, 물은 질문은 판단을 받고, 뒤의 회차가 머지를 읽습니다. 그 결정의 커밋도 거절되면 git이 아무 커밋도 받지 않는 것이므로, 체인은 세션을 띄우지 않고 멈추고 파일은 다음 시작까지 남습니다. 읽지 못한 파일은 지웁니다. 사람의 말이 담기지 않는 파일이라 따로 남겨 두지 않습니다.
    check: apps/desktop/test/chain-stage-cut.test.ts apps/desktop/test/chain-stage-cut-worktree.test.ts apps/desktop/test/chain-frame-cut.test.ts apps/desktop/test/chain-build-cut.test.ts apps/desktop/test/chain-inspection-cut.test.ts apps/desktop/test/chain-merge-cut.test.ts apps/desktop/test/chain-stage-refused.test.ts apps/desktop/test/chain-stage-recorded.test.ts apps/desktop/test/stage-commit-kept.test.ts apps/desktop/test/cut-commit.test.ts apps/desktop/test/left-git.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그래서 실패했거나 멈췄거나 데몬이 끝나면서 끊긴 체인은 다음에 시작할 때 기록에서 이어 갑니다.
  to: 그래서 실패했거나 멈췄거나 데몬이 끝나면서 끊긴 체인은 다음에 시작할 때 기록에서 이어 갑니다. 데몬이 단계의 기록을 커밋하다 끝났으면 그 커밋을 먼저 마칩니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **The daemon keeps the commit of a finished stage's record in its run folder until that commit stands, and where the daemon ended during it, the chain's next run finishes the commit and starts no session.** This holds for the frame, a build's phase, a review round, each fix pass and the inspection. A commit runs the repository's hooks, which can take minutes, and a daemon that ends meanwhile leaves the record and the step it left for the person in the worktree with no commit. A second run of the stage would be paid for twice and would leave the person two steps. So before its first write into the worktree the daemon writes what the commit holds, the head it is made on and what follows it into `stage-commits/<work item id>.json`, and removes the file once the commit stands, or once the reason it was taken back is committed. The file is no position of the chain: the records still say which stage is owed. The chain takes it only where its stage is the newest of the stored chain, and adds only what is missing, so what the person wrote meanwhile stays. Where the earlier daemon's git still holds the index, the chain waits for it, up to the limit of one commit. Where git or a hook refuses the commit, the daemon leaves the file and what it wrote, the chain stops with git's words, and the next start makes the commit once more before any session, with the record as the hook or the person who answered the refusal left it, as long as that text still holds what the stage recorded. Before anything is taken back, the start asks whether the branch's head already holds the stage's record in any text, as the order of the chain reads it: a closed Status cell, a frame's design, a round's or a merge's record, the closes of a pass, a further verdict. Where it does, as after a commit the person made by hand, the stage is recorded: the daemon commits what no commit holds of it yet, and the chain goes on. Where the record does not read, the chain stops with the reader's words. Where the records still owe the stage, the daemon does not finish the commit where the branch no longer holds that head, where a path holds another text, where a file the stage's session left no longer holds what it left, or where git refuses it a second time. The daemon then takes back what it wrote, writes why into `decisions.md` as a decision by `owlery`, and runs the stage again whole. A block that carries a person's word stays, and so do a step, a question or a decision the head holds and the decision on an edit of a `.env` file: a take-back removes only what no commit of the branch holds. No stage leaves a step that already stands `left` in the same words, so the stage that runs again leaves such a step no second time. A text another hand wrote at a path of Owlery's is first copied into `taken-back/<work item id>/` of the run folder, since the stage writes over it, the decision names the copy, and the stage's failure in the window gives its whole path. Where it cannot be copied, the chain stops with the path and starts no session. It stops so too, with nothing taken back, where a build's plan holds a change that no commit holds, since no build starts over one. A frame that runs again hands the person each question its first batch did not hold. The crafter's pass on a merge of the base does not run again while the branch holds its merge: the merge stays with no record, the steps and decisions of the pass stay, its questions get their ruling, and the round after it reads the merge. Where the commit of that decision is refused too, git takes no commit at all, so the chain stops with no session started and the file stays for the next start. A file that does not read is removed and not kept aside, since it holds no word of the person's.
    check: apps/desktop/test/chain-stage-cut.test.ts apps/desktop/test/chain-stage-cut-worktree.test.ts apps/desktop/test/chain-frame-cut.test.ts apps/desktop/test/chain-build-cut.test.ts apps/desktop/test/chain-inspection-cut.test.ts apps/desktop/test/chain-merge-cut.test.ts apps/desktop/test/chain-stage-refused.test.ts apps/desktop/test/chain-stage-recorded.test.ts apps/desktop/test/stage-commit-kept.test.ts apps/desktop/test/cut-commit.test.ts apps/desktop/test/left-git.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: So a chain that failed, was stopped or was cut by the daemon's end goes on from the records at its next start.
  to: So a chain that failed, was stopped or was cut by the daemon's end goes on from the records at its next start, after it finished the commit of a stage's record that the end cut.

- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 기록의 커밋이 들어가지 않았으면 Owlery가 커밋된 기록을 다시 씁니다.
  to: 칸에서 기록의 커밋이 들어가지 않았으면 Owlery가 커밋된 기록을 다시 씁니다. 데몬의 체인에서는 쓴 기록을 그대로 두고, 다음 시작이 그 커밋을 한 번 더 합니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where the record's commit does not land, Owlery writes the committed record back.
  to: Where the record's commit does not land in a pane, Owlery writes the committed record back. In the daemon's chain the record stays as written, and the next start makes the commit once more.

## Statements of a rewritten fact

### R1 What a chain does at its next start after the daemon's end cut it

*Scope* item 2 changes the fact.

```
git grep -nE "goes on from (the|its) records|keeps no position|starts again from the records|reads the step owed from the records|기록에서 이어 갑니다|위치를 따로 보관하지 않습니다" -- docs apps/desktop/src apps/desktop/role-bundle README.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/step.ts` "The daemon keeps no position of a chain." | stands, since the records still say which stage is owed |
| `apps/desktop/src/daemon/chain/step.ts` "stopped or was cut by the daemon's end starts again from the records" | rewritten |
| `apps/desktop/src/daemon/chain/store.ts` "start reads the step owed from the records." | stands, since it is of a chain an earlier build stored `reviewed` or `sealed` |
| `apps/desktop/src/daemon/daemon-chain-start.ts` "The work items whose chain the store's load read `running`" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts` "Each chain the daemon's end cut goes on from its records" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts` "its run reads the step owed from the records" | rewritten |
| `docs/architecture.ko.md` *사용량 읽기* "체인은 기록에서 이어 갑니다." | stands, since it is of a chain that rests on a usage limit |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "데몬은 위치를 따로 보관하지 않습니다." | stands, for the reason of the first row |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "그래서 실패했거나 멈췄거나" | rewritten |
| `docs/architecture.md` *Reading usage limits* "goes on from the records" | stands, since it is of a chain that rests on a usage limit |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "The daemon keeps no position of its own." | stands, for the reason of the first row |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "So a chain that failed, was stopped" | rewritten |

### R2 What a refused commit of a pass leaves

*Scope* item 4 changes the fact for the daemon's chain. A pane keeps it.

```
git grep -nE "stands as committed again|hands back (its|their) closes? again|took the merge record back|back over the worktree|commit did not land|commit does not land|커밋이 들어가지 않았으면" -- docs apps/desktop/src apps/desktop/role-bundle README.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/build-stages.ts` "text of a pass whose record commit did not land, which the pass's recorder" | stands: a pass that starts without a kept commit still meets such a text |
| `apps/desktop/src/daemon/build-stages.ts` "nothing is written or committed. Where the record's commit does not land", with the lines after it up to "pass hands back its closes again" | rewritten |
| `apps/desktop/src/daemon/build-stages.ts` "is Owlery's alone to write, so its text the commit did not land is taken back" and the two sentences under it | rewritten: they hold for a pane and where no file was kept |
| `apps/desktop/src/daemon/chain/prompts.ts` "pass's stage wrote the committed round record back over the worktree's" | stands: it is of what a pass finds at its start |
| `apps/desktop/src/daemon/comment-stages.ts` "its text the commit did not land is taken back" and the two sentences under it | rewritten, for the reason of the third row |
| `apps/desktop/src/daemon/gate-failure-stages.ts` "back over the worktree's (`rewritten`, `failureStage`)" | stands, for the reason of the fourth row |
| `apps/desktop/src/daemon/gate-failure-stages.ts` "Where the record's commit does not land", with the lines after it up to "hands back its close again" | rewritten |
| `apps/desktop/src/daemon/gate-failure-stages.ts` "its text the commit did not land is taken back" and the two sentences under it | rewritten, for the reason of the third row |
| `apps/desktop/src/daemon/merge-pass-stages.ts` "the commit does not land, git or a hook refusing it among the causes" | rewritten |
| `apps/desktop/src/daemon/merge-pass-stages.ts` "Owlery took the merge record back" | rewritten, for the reason of the third row |
| `docs/architecture.md` *Records are committed to the repository* "Where the record's commit does not land" | rewritten |
| `docs/architecture.ko.md` *기록은 저장소에 커밋합니다* "기록의 커밋이 들어가지 않았으면" | rewritten |

## Removes

- nothing
  why: each reader of what a cut leaves still has a cut to read, since a session cut while it works leaves its drafts as before. The work adds no gate, check, hook or CI step, so no mechanism goes in return.

## What the daemon could do beyond the issue

- **Keep a stage's questions until their ruling is committed.** An end of the daemon between the two drops the questions, and nothing says so.
- **Keep the record of a gate's run the same way.** An end of the daemon during the commit of `trail/gate.md` costs a second run of the broad gate.

Framed 2026-12-24 by framer, before the build.
