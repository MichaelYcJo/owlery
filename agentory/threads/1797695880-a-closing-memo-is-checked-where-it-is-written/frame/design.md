# Design: a crafter stage's closing memo is checked where it is written (#1626)

## Grounding

The tree as read at `5eef3974f`, the tip of `origin/release/v0.12.0` on 2026-12-20, which holds #1609's squash merge (pull request #1629). The work item's branch was cut at `99dfb3b62`, before that merge, so the build merges the release branch first (`frame/plan.md` *Overlap with the release*). The design this work carries was written as phase 3 of #1609's frame and cut out; #1626's issue and its comment name the commit that holds it, and it was read there on 2026-12-20 and judged again against the tree below.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening "A person settles a repository's records from the window" | It states which closing memo keeps a directory at the settle. The check of *Scope* item 1 commits where that rule lets a memo's directory go or keeps it only for an open row, and `## Rule changes` adds this work's rule to the same section, in both editions. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening "Where the work item's routing names a crafter" | It lists when Owlery commits a build's records and says that otherwise it commits nothing. `## Rule changes` adds the memo's reading to that list, in both editions. |
| `docs/architecture.md` *Overall layout*, as `CLAUDE.md` *Where the other rules stand* cites it for where a new subject's code stands | The check is placed in the module whose subject it is (*Scope* item 1, `frame/plan.md` *Alternatives considered*). |
| `docs/testing.md` *The runs of a work item* | The phase changes `apps/desktop/src/`, which the `test:app` entry of `Check inputs` in `agentory/config.json` names, so its *Verified by* cell runs the built-app files once at its end, and each file of the layers `process`, `daemon`, `pty` and `app` it adds or changes once slowed. The same section has a crafter in a role session write each file of the layers `daemon`, `pty` and `app` it owes as an open row of the memo, so an open row is the memo's ordinary state while the work is built, and the check commits it. |
| `docs/architecture.md` *Measure before building*, the item opening "A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`" | The run of A10 starts the app built from the branch with that variable. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet opening "A run on the real path has a bound written before it starts" | The *Verified by* cell that gives A10 to the orchestrator states its bound, its stages and the limits outside the repository its time stands within. |

G1. **What produces the symptom** (read: `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, `apps/desktop/src/daemon/stage-commit.ts`, `apps/desktop/src/daemon/build-stages.ts`; executed: `git grep -n "readClosingMemo\|memoKeeps" -- apps/desktop/src` at `5eef3974f`, which names `daemon/closing-memo.ts`, `daemon/settle.ts` and `daemon/settle-removal.ts` alone). A crafter writes `gaps.md` by hand in its worktree, and Owlery commits it with the stage's record with no read of it. The reader of a memo is called by the settle and the release close alone, so a memo that does not read is first found at the settle, after the work has merged. That missing read where the memo is written is what the issue asks to change, so the frame frames that change.

G2. **The readings of a memo, as #1609 built them** (read: `apps/desktop/src/daemon/closing-memo.ts`). A memo's text reads as the first of `old form`, `unread`, `no block`, `rows` and `none` that holds, each with the lines and reasons it names. The settle keeps a directory for `old form`, `unread` and `no block`, and for each open row of `rows`. The module reads no file and no git.

G3. **The stages whose record commit carries a crafter's memo, in each chain** (read: `apps/desktop/src/daemon/stage-commit.ts`, `build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts`, `daemon-chain-run.ts`, `chain-command-stages.ts`, `chain-command-comments.ts`; executed: `git grep -n "commitRecords\|corrected: true"` and `git grep -n "recordBuild\|recordFixPass\|recordComments\|recordFailure"` over `apps/desktop/src` at `5eef3974f`). Four functions commit a crafter stage's records: `build-stages.ts#recordBuild` for a build, `build-stages.ts#recordFixPass` for a fix pass of a round, `comment-stages.ts#recordComments` for the pass on a batch of line comments, and `gate-failure-stages.ts#recordFailure` for the pass on a failed check. The daemon's chain calls all four. The chain command calls `recordFixPass` and `recordComments`, hands no build, and runs no pass on a failed check. Each commits through `stage-commit.ts#commitRecords`, whose header names its subject as the commit of a stage's records and the checks of the worktree that stand before it. A build's commit carries each path of the work item's directory no commit holds, and the other three carry `gaps.md` where no commit holds it.

G4. **A build stage is owed only where the routing names a crafter** (read: `apps/desktop/src/daemon/chain/step.ts#stepOwed`, `apps/desktop/src/daemon/chain-command-stages.ts`). Where `Implementation` reads `the session`, the pane's session builds and commits its own records, and no record commit of Owlery's reads them until a fix pass.

G5. **What a stop leaves today** (read: `build-stages.ts#recordBuild`, `build-stages.ts#buildStage`, `daemon-chain-run.ts`, `chain/step.ts#failedPass`). A record function that refuses throws a `ChainStop` with nothing committed, as `recordBuild` does for a phase record without its heading. The daemon's chain then rests `stopped` with the sentence, and the next start runs the stage again. The next build's prompt lists each path no commit holds as a draft. In the daemon's chain the prompt of a fix pass, of a pass on line comments and of a pass on a failed check also carries the sentence the newest failed pass stopped with; the chain command gives no such sentence.

G6. **How a file of the worktree is read** (read: `apps/desktop/src/daemon/repository-file.ts`). `repositoryFileText` gives null where nothing stands, and throws a sentence naming the file for a link, for what is not a plain file and for a file over its size bound.

G7. **A hook cannot read the memo at the crafter's write** (read: `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening "Under `Automation` `yes` a pane's session does not stop its run with a question"). A role session of the daemon runs with every hook off.

G8. **A crafter session through the daemon on a scratch repository has been run once before** (read: `cdf1f319`, which `origin/main` holds, `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/gaps.md`). #547's orchestrator ran, on 2026-12-19 and bounded at 30 minutes, the daemon of a build of its branch with no window over a scratch repository whose only remote was a bare one. The work item's first stage was the daemon's crafter session, on the model `opus`, for 64 s and $0.74 by the ledger, and the run took from 01:44:12 to 01:45:22.

G9. **The guarded case of real crafter sessions reads a trailer Owlery no longer writes** (read: `apps/desktop/test/role-session.test.ts`, the case `pnpm run role:run:crafter` takes, and `apps/desktop/src/daemon/chain/record-names.ts#BUILT_BY_TRAILER`). The case builds the two phases of `apps/desktop/test/fixtures/build-run/`, a session each, and reads each record commit's trailer `IADD-Built-By`, where Owlery writes `AICD-Built-By`.

G10. **File sizes** (executed: `wc -l` at `5eef3974f`; read: `scripts/file-sizes.mjs`). The guide is 800 lines and the limit 1000, under `apps/desktop/src` and `apps/desktop/test`. `daemon/chain/prompts.ts` holds 720 lines, `daemon/build-stages.ts` 528, `daemon/gate-failure-stages.ts` 269, `daemon/chain/comments-prompt.ts` 165 and `daemon/stage-commit.ts` 116; `test/chain-prompts.test.ts` holds 748, `test/build-stages.test.ts` 562 and `test/gate-failure-stages.test.ts` 221.

G11. **The places that state what a fix pass's record commit refuses** (executed: `git grep -n -I -e "commits nothing" -e "nothing is committed" -e "nothing is written or committed" -e "Where one check does not hold" -e "Where one does not hold" 5eef3974f -- apps/desktop/src docs apps/desktop/role-bundle`). The search is a sample. Of what it printed, the bundle's `skills/implement/fix-pass.md` *The close blocks, last* and `skills/inspection/SKILL.md` *The fix pass* each list the refusals of a fix pass's record commit in one sentence, and `apps/desktop/test/role-bundle-texts.test.ts` pins the second; `docs/architecture.md` *Code runs the order, the orchestrator judges* lists a build's in the paragraph of the table above. The docstrings of the four functions of G3 and of `daemon-chain-run.ts` list each stage's checks. The other lines it printed state what another act commits, and hold as they stand.

G12. **The policy root has no index, and asks no mechanism what it takes out** (executed: `ls docs`, which lists no `README.md`; `git grep -n -i -e "takes out in return" -e "catch record" -e "in return" -- docs CLAUDE.md`, which prints one line of `docs/product.md` on another subject; read: `agentory/config.json`, which names no `Policy root`). Each `file:` of `## Rule changes` is the document whose section states the rule.

## Scope

In:

1. **The check where the memo is written.** Before the record commit of each stage of G3, in the daemon's chain and in the chain command, Owlery reads the work item's `gaps.md` in the worktree with the reader of G2, and commits or stops as A1 to A4 and A6 state. The check stands in `apps/desktop/src/daemon/stage-commit.ts`, beside the other checks of the worktree before a stage's record commit, and `closing-memo.ts` is not changed.
2. **The prompt's line.** The prompt of each stage of G3 names a memo the check would stop on, as A5 states, in `chain/prompts.ts#buildPrompt`, `chain/prompts.ts#fixPassPrompt`, `chain/comments-prompt.ts#commentsPrompt` and `gate-failure-stages.ts#failurePrompt`.
3. **The texts that list a fix pass's refusals.** The sentence of the bundle's `skills/implement/fix-pass.md` *The close blocks, last* and the sentence of the bundle's `skills/inspection/SKILL.md` *The fix pass* that list what the fix pass's record commit refuses add the memo's refusal, and the case of `apps/desktop/test/role-bundle-texts.test.ts` that pins the second pins it as rewritten. The docstrings of G11 that list a stage's checks name the memo's.
4. **The policy documents** (`## Rule changes`).

The cases of an input, beyond the acceptance rows:

- **Concurrent edits.** The check reads the worktree's file once, before the commit, and writes nothing. A person's edit between the read and the commit is not read again there. The settle reads the committed memo again and decides the removal, so the check is an early refusal and no second gate.
- **Interruption.** An end of the daemon or of the chain command between the check and the commit leaves what such an end leaves today, since the check writes nothing.
- **An older build.** A build of Owlery from before this work commits any memo; the settle keeps a directory whose memo does not read (G2), so nothing that should stay is removed. A work item an older build began meets the check at its next crafter stage under this build, as A3 states.

Out:

1. **A pane's own build.** Where `Implementation` reads `the session`, the session commits its own records (G4), and the check meets its memo at the next fix pass's record commit.
2. **A stage no crafter runs.** A round, the broad gate and the inspection commit no memo a crafter wrote, and a memo none of the stages of G3 commits after is read first by the settle, as today.
3. **The reader and the form.** `closing-memo.ts`, `record-blocks.ts` and the form's texts are #1609's, and this work reads them as they stand. What the texts do not say of the reader's refusals is #1627's.
4. **The pull request check and the inspection.** Neither reads the memo (`frame/plan.md` *Alternatives considered*).
5. **The window.** A stop's sentence reaches the window as every stop of the chain does, and no renderer file changes.
6. **The guarded case of G9.** Mending it is outside this issue, and A8's run does not stand on it (`frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A memo that reads is committed | Given a stage of G3 that ended and would commit its record, when the worktree's `gaps.md` reads as `rows`, open rows among them, or as `none`, then the record is committed as it is today. Where neither the branch at the commits A4 reads nor the worktree holds a memo, the record is committed as it is today. | cases of `test/build-stages.test.ts` for the build and the fix pass |
| A2. A memo that does not read stops the stage | Given the same stage, when the worktree's `gaps.md` reads as `unread` or `no block`, or Owlery cannot read it as a plain file (G6), a link among them, then the chain stops, nothing is committed, what the stage left stays in the worktree, and the sentence names the memo's path, each line the reader gave and its reason. | cases of `test/build-stages.test.ts` for the build and the fix pass; a case for the pass on line comments and for the pass on a failed check |
| A3. A memo of the old form stops the stage, with how to mend it | Given A2 on a memo that reads as `old form`, then the sentence names the table head's line and says that each row is rewritten as an `aicd` block of the closing memo's form. | a case beside A2's |
| A4. A removed memo stops the stage | Given the same stage, when the branch held `gaps.md` at the commit its phase or its pass started from, which for a build stage is the work item's base, or at any commit on the first-parent line from it to the worktree's head, and the worktree holds none, then the chain stops as A2 states, and the sentence says that the memo the branch held was removed and that a row is closed by its `state:` line and never by removing it. | a case beside A2's |
| A5. The next crafter stage is told | Given a stage of G3 whose prompt is written while the worktree's memo would stop it as A2, A3 or A4 states, then the prompt names the memo's path and each reason, and says that the stage's record is not committed until the memo reads. Where the memo would not stop it, the prompt holds no such line. | cases of `test/chain-prompts.test.ts`, with one for the pass on a failed check where its prompt's cases stand |
| A6. A stage that commits nothing is not checked | A build stage that asks a question and left no phase record commits nothing today and is not checked; a stage that commits its record and asks is checked. | a case of `test/build-stages.test.ts` |
| A7. The chain command checks as the daemon does | `fix-pass <file>` and the pass on line comments in a pane refuse a memo as A2 to A4 state, exit 1 with the sentence, and commit nothing, and `owed` hands the pass a prompt with A5's line. | the run on the real path of `frame/plan.md` *Phases* row 1 |
| A8. A crafter writes a memo that reads | Given a crafter's build stage of a one-phase work item on the Owl Chain, run in a real session under the bundle's texts from the app built from the branch, when the stage ends, then its record commit holds a `gaps.md`, and the settle's plan reads it without a refusal: it names no reason of that memo but an open row. This is the issue's A10. | the orchestrator's run of `frame/plan.md` *Phases* row 1 |

## User flow

The work changes no flow a user follows: a chain that stops over a memo stops and starts again as it does over any record, and the window draws the stop as it draws every stop.

## Data & interfaces

The work has no handover. It has one phase, and what a person, a crafter and the settle read of it is stated as the results of *User scenarios & acceptance*.

## Rule changes

- add
  file: docs/architecture.md
  section: Records are committed to the repository
  to: **Owlery commits the record of a stage a crafter ran only where the work item's closing memo reads.** A crafter writes `gaps.md` by hand, and the settle keeps a directory whose memo it cannot read, so a memo that does not read is refused where it is written, and not found at the settle after the work has merged. Before the record commit of a build, a fix pass of a round, the pass on a batch of line comments and the pass on a failed check, in the daemon's chain and in the chain command, Owlery reads the `gaps.md` that stands in the worktree with the settle's reader. Where the memo holds its rows as blocks, open or closed, or the block `unverified: none`, the record is committed. Where the reader refuses the memo or names something in it as not read, where it holds no block of the form, where it holds the table head of the form before this one, where Owlery cannot read it as a plain file, and where the branch held a memo at the base the branch is read against, for a build, or at the commit a pass started from, which is the round's target, the batch's head or the commit the failed check ran on, or at any commit since, and the worktree holds none, the chain stops with the file, the line where there is one and the reason, and commits nothing, and what the stage left stays for the next stage. The prompt of each of those stages names a memo that would stop it, so the crafter mends the memo in that stage. A work item whose branch and worktree hold no memo is committed as before.
    check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the session left no change outside the directory and wrote its phase record,
  to: the session left no change outside the directory and wrote its phase record, the work item's closing memo reads as [Records are committed to the repository](#records-are-committed-to-the-repository) states,
- add
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  to: **Owlery는 crafter가 돌린 단계의 기록을, 그 작업의 closing memo가 읽힐 때에만 커밋합니다.** crafter는 `gaps.md`를 손으로 쓰고, settle은 읽지 못하는 memo의 작업 폴더를 남깁니다. 그래서 읽히지 않는 memo는 작업이 머지된 뒤 settle에서 발견되지 않고, 쓰인 자리에서 거부됩니다. 빌드, 라운드의 fix pass, 줄 코멘트 묶음의 pass, 실패한 검사의 pass를 기록하는 커밋 전에, 데몬의 체인에서도 체인 명령에서도, Owlery는 워크트리에 있는 `gaps.md`를 settle의 리더로 읽습니다. memo가 열렸든 닫혔든 줄을 블록으로 가지거나 `unverified: none` 블록을 가지면 기록을 커밋합니다. 리더가 memo를 거부하거나 그 안의 무언가를 읽지 않았다고 밝힐 때, 양식의 블록이 하나도 없을 때, 이전 양식의 표 머리가 있을 때, Owlery가 memo를 보통 파일로 읽을 수 없을 때, 빌드라면 브랜치를 읽는 base에서, pass라면 pass가 시작한 커밋, 곧 라운드의 target, 묶음의 head, 실패한 검사가 돈 커밋에서, 또는 그 뒤의 어느 커밋에서 브랜치에 memo가 있었는데 워크트리에 없을 때는, 체인이 파일과, 줄이 있으면 그 줄과, 이유를 밝히며 멈추고 아무것도 커밋하지 않습니다. 단계가 남긴 것은 다음 단계를 위해 그대로 남습니다. 이 단계들의 프롬프트는 단계를 멈추게 할 memo를 밝히므로, crafter는 그 단계 안에서 memo를 고칩니다. 브랜치에도 워크트리에도 memo가 없는 작업은 전과 같이 커밋합니다.
    check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 세션이 디렉터리 밖에 변경을 남기지 않고 페이즈 기록을 썼으며,
  to: 세션이 디렉터리 밖에 변경을 남기지 않고 페이즈 기록을 썼으며, 작업의 closing memo가 [기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)에서 말하는 대로 읽히며,

## Removes

- nothing
  why: The work adds a check before a crafter stage's record commit, and takes out no code, case, record or rule. Owlery's policy documents ask no mechanism what it takes out in return (G12). The texts' list of every line shape the reader refuses, which #1627 asks for, is the gap this check answers at the stage where the memo is written; that list was never written, so no text of the tree goes.

## What the daemon could do beyond the issue

The daemon sees every work item's worktree, each stage's prompt and stop, and the ledger of each session. The issue asks for a check at a crafter stage's record commit. With it the daemon could do the following, each outside this work.

- **Name a memo that does not read on the work item's line.** The daemon could read each worktree's memo when it reads the work item's records, and name one that would stop the next crafter stage before that stage runs, a memo a person edited or an older build committed among them.
- **Have the stopped session mend the memo in place of resting.** A stop over the memo rests the chain until a person starts it again. The daemon could resume the crafter's session once with the stop's sentence, and commit where the memo then reads, so an agentic run does not wait on a person for a fix the crafter can make.
- **Count the stops in the ledger.** Each stop over a memo, with its stage, its model and its reason, would show which reasons recur, and so which sentence of the bundle's texts on the form costs more than it returns, the record the check is kept against.
- **Read the memo at each step a pane's chain command prints.** A pane whose session builds by itself commits its own records (*Scope* out item 1), and `owed` could name a memo that does not read at every step it prints, so that pane meets the check too.

Framed 2026-12-20 by framer, before the build.
