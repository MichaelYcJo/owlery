# Design: the daemon's settle writes rule changes into the documents

## Grounding

The tree as read at `32852ff6e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Where a repository's setting" | The settle the daemon starts is the removal alone, made from git's objects, and "a settle that judges the policy documents is a role session's". *Scope* items 1 to 5 add that role session before the removal and keep the removal as code. |
| `docs/aicd.md` *What holds for every workflow* 7 | Owlery merges the settle's pull request only because its commit only removes records, "which code reads exactly, so an inspection would have no judgment to make of it". A settle that a settler wrote into has no such reading, so *Scope* item 6 leaves its merge to the person, and `frame/plan.md` *Alternatives considered* row 7 drops Owlery's merge of it. |
| `docs/architecture.md` *Agent adapters*, the sentences on what each role's tools write | Each role holds one grant. *Scope* item 1 gives the settler a grant of its own, and `## Rule changes` states it there. |
| `docs/roadmap.md` *Releases and the tracker*, the bullets that open "A release of this repository is settled with", "A settle runs the `Broad gate`", "A work item that makes a bullet" and "The settle of a release names the AgenticSeal changes" | This repository's settle owes more than rule changes and rows: the broad gate, the changelog fragments' bullets and the list of AgenticSeal changes. *Scope* *Out* leaves those, so the first bullet keeps the plugin's settle for this repository and says what the daemon's settle now does. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet that opens "A unit of work stays small enough" | The issue holds more than one pull request finishes. *Scope* *Out* cuts it, and `frame/questions.md` Q1 names the rest. |
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes* | The form of a design's `## Rule changes` that the settler reads, and its rule that the settle writes the operations. *Scope* item 1's definition cites it and restates none of it. |

Facts the scope, the decisions and the order of the phases stand on:

- **G1 (read).** What produces the symptom the issue reports. The settle the daemon starts makes one commit from git's objects that removes directories, and no step of it reads a design or starts a session: `apps/desktop/src/daemon/daemon-release-settle.ts`, `apps/desktop/src/daemon/release-settle.ts` and `apps/desktop/src/daemon/release-settle-github.ts`. The producer stands in the repository and is what the issue asks to change, so the frame frames that change.
- **G2 (executed).** No file under `apps/desktop/src` reads a design's `## Rule changes`. `git grep -l "Rule changes" -- . ':!agentory/threads' ':!docs'` at `32852ff6e` printed files of `apps/desktop/role-bundle/`, of `apps/desktop/test/`, of `pr-check/` and `agentory/README.md`, and no file of `apps/desktop/src`. The one reader of the form in the repository is `pr-check/skills/settle/scripts/rule_changes.py`, which the app does not ship (read).
- **G3 (read).** The closing memo's reader, `apps/desktop/src/daemon/closing-memo.ts`, reads a memo as one of `old form`, `unread`, `no block`, `rows` and `none`, and gives a reason that keeps the directory for each but `none` and `rows` with no open row. A memo that holds the table head `| Item | Who must answer |` reads `old form`.
- **G4 (read).** The close's reading of a tip, in `apps/desktop/src/daemon/settle.ts`, names as unsettled only a directory that no row of `decisions.md` and no reason of `gaps.md` keeps. The settle is read only where that list holds a directory (`apps/desktop/src/daemon/release-settle.ts`). So a release whose every directory holds a memo of the form before this one starts no settle today.
- **G5 (read).** This repository's work items write that earlier form: `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/gaps.md` at `32852ff6e` holds the table head `| Item | Who must answer |`. The plugin's own gate reads that table, so the memos stay in that form while the plugin runs the work items.
- **G6 (read).** A role session of no work item exists: `apps/desktop/src/daemon/daemon-release-proposal.ts` begins one for a repository through `apps/desktop/src/daemon/daemon-role-sessions.ts`, which takes the session's folder, the folder its file tools may write in, and no work item. Its ledger entry holds 0 as its work item (`docs/architecture.md` *State lives in three places*).
- **G7 (read, and the search executed).** The roles a session is launched as are the pairs of `apps/desktop/src/shared/protocol-roles.ts`, and each pair holds one row of the grants in `apps/desktop/src/daemon/role-grants.ts`. `git grep -l "ROLE_STAGES\|PairKey\|pairKey(" -- apps/desktop/src` at `32852ff6e` printed the files that hold a table or a list over the pairs, the budgets' and the stage models' among them.
- **G8 (read).** The daemon already makes a detached, locked worktree of the person's clone for its own use, in `apps/desktop/src/daemon/ready-worktree.ts`.
- **G9 (read).** Owlery's merge of the settle's pull request asks that the head's one parent is the tip and its tree is the tip's tree without the removal's directories (`apps/desktop/src/daemon/release-settle-github.ts`). A head that a settler's commit stands under fails that reading, and the release's row then says that the person merges.
- **G10 (executed).** A pull request of a settle that changes policy documents and closes rows passes this repository's check without a judgment. `gh pr view 1549 --json state,baseRefName,statusCheckRollup` printed `MERGED` and the checks `records`, `check` and `inspection` as `SUCCESS`; #1549 is the plugin's settle of release 0.10.3. The check passes a pull request whose commits carry `AICD-Routing: no work item` as `Not judged: no work item is declared` (`pr-check/skills/code-review/scripts/chain_check.py`, read).
- **G11 (read).** A pull request's body is bounded at 65,536 characters in `apps/desktop/src/daemon/github.ts`, the constant the body of a work item's pull request is cut to. The limit is GitHub's, outside the repository. That GitHub holds that limit is `unverified`: no command of the frame read it, and the run on the real path opens its pull request against a stand-in. The orchestrator answers it at the first settle the daemon opens on GitHub.
- **G12 (executed).** No file under `apps/desktop/src` reads the key `Policy root`: `grep -rn "policyRoot\|Policy root" apps/desktop/src` at `32852ff6e` printed one line, of `apps/desktop/src/renderer/view/records.ts`, which names the records root and not the key.
- **G13 (read).** A headless session ends at 60 minutes (`apps/desktop/src/daemon/daemon-role-sessions.ts`). The bound of the real-path run in `frame/plan.md` *Phases* stands on it. The limits outside the repository that the run's time stands within are the usage limit of the person's login, the model service's rate, and the machine's cores.
- **G14 (read).** The release's row shows the settle's sentence as a text the daemon sends (`apps/desktop/src/daemon/release-settle.ts`, the sentences a release keeps in the place of the close's), so a window of an earlier build shows a new sentence as it stands.
- **G15 (executed).** Where the other places stand that state what this work changes. `git grep -n -c "writes no rule change\|settle that judges\|#139" -- . ':!agentory/threads'` at `32852ff6e` printed files of `apps/desktop/src`, of `apps/desktop/test` and the documents `docs/aicd.md`, `docs/architecture.md`, `docs/design.md`, `docs/roadmap.md` and `docs/testing.md` with their `.ko.md` editions. `## Rule changes` names each sentence of the documents that the work makes untrue. The rows of `docs/roadmap.md`'s table of releases that name #139 state published releases and hold as they stand, and the line of `docs/testing.md` that names #139 states a run of 2026-12-19 (read). The window's settle still writes no rule change, so the texts of `apps/desktop/src/renderer/` on "Settle the records…" hold as they stand. The search is a sample.
- **G16 (executed).** Each `from` of `## Rule changes` stands once in the document its operation names, with runs of whitespace collapsed, and each `section` is a heading of that document, at `32852ff6e`. The probe `test_tmp_froms.py`, in the framer's scratch directory, read this file's operations and each document and printed `section ok` and `from found 1` for each `change`, and `section ok` for each `add`.
- **G17 (read, and the counts executed).** What the checks of the whole tree hold a phase's commit to. No file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines, and one past 800 is named at review (`scripts/file-sizes.mjs`). `wc -l` at `32852ff6e` printed 724 for `apps/desktop/src/daemon/daemon-role-sessions.ts`, 642 for `apps/desktop/test/daemon-release-settle.test.ts`, 420 for `apps/desktop/test/role-grants.test.ts`, 217 for `apps/desktop/src/daemon/release-settle.ts` and 125 for `apps/desktop/src/daemon/daemon-release-settle.ts`. *Scope* items 2 to 5 place the new subjects in files of their own, and H6 places their cases. The documents' leg, `scripts/documents-check.mjs`, holds each document and its `.ko.md` edition to the same count of lines that open with `#` and with `|`; each operation of `## Rule changes` has its twin and adds no such line. The role bundle's cases hold each file of the bundle to `apps/desktop/role-bundle/taken.json`, whose `own` list names the texts that started in Owlery (`apps/desktop/role-bundle/README.md` *Where the files come from*).

## Scope

In:

1. **The settler, a role of its own.** A pair of role and stage, H1, with its grant, and its definition in `apps/desktop/role-bundle/agents/settler.md`, a text that starts in Owlery. The definition says what the settler does with what its prompt hands it (H2): for each design, read each operation of `## Rule changes` in the order the prompt gives, the section it names and the code the rule names, leave a section that states the latest decision the code bears out, write one that does not, and write what the code does where the code moved past the decision; decide each open row of each memo against the tree, by the kinds of A4; rewrite each memo the prompt names as not read in the closing memo's form; and answer with its account. It names no step that asks a person and no command that leaves the machine. Each table over the pairs gains the pair's row.
2. **The decisions of a settle's judgment that read no git**, in `apps/desktop/src/daemon/release-settle-judgment.ts`: whether a judgment is owed (A1, A2), the prompt (H2), which of the paths a session changed the commit takes (H3), whether the memos read after the session (A6), the parts of the pull request's body the judgment adds (H5), and the sentences of a judgment the release's row shows.
3. **The reads of a tip the judgment needs**, in `apps/desktop/src/daemon/release-settle-judgment-git.ts`, from git's objects alone: the release's directories at the tip in the order their work merged, whether each holds a `frame/design.md`, how each memo reads, and the policy root.
4. **The settle's worktree and the judgment's commit**, in `apps/desktop/src/daemon/release-settle-worktree.ts`: a detached, locked worktree of the person's clone at the tip, under the root `worktrees.ts#worktreesRoot` gives the ready worktrees, at `<root>/<clone's name>/.owlery-settle-<8 hex>`, which the session runs in; the commit of H3; and the worktree's removal once the judgment ended, however it ended.
5. **The daemon's steps of a judgment**, in `apps/desktop/src/daemon/daemon-release-settle-judgment.ts`: one judgment at a time for a release, its session begun for the repository and no work item, what the daemon remembers of a tip it judged (A7), and the stops of A8. `apps/desktop/src/daemon/daemon-release-settle.ts` calls it where its step starts a settle, and the removal, the push and the pull request stay there, the removal read at the judgment's commit (H3).
6. **Owlery's merge and a settle that a settler wrote into.** Owlery merges the settle's pull request only where its head is the removal alone on the tip, as before, and the release's row says that a settle the settler wrote into waits for the person's merge (A10).
7. **The words a person reads**: the sentence under the box "Settle a release once its work has merged" (A14), the pull request's body (H5), and the role bundle's `README.md`, whose list of the roles a session is launched as gains the settler.
8. **The run on the real path**, a script of `apps/desktop/package.json` beside `role:run:proposal`, as `frame/plan.md` *Phases* gives it.
9. **The documents**: each operation of `## Rule changes`.

Out, each with why:

- **Owlery's merge of a settle that a settler wrote into.** No party reads what the settler wrote before the pull request, and `docs/aicd.md` *What holds for every workflow* 7 lets Owlery merge only what code read exactly. An independent reading of a settle is a design of its own. `frame/questions.md` Q1.
- **The directories besides the records root that hold decisions.** The issue names them, and they need a setting, a listing and a second kind of input to the settler. Q1.
- **A settle that runs before a release's whole work has merged.** The issue names it. It changes when the close reads the settle, which is the close's own rule. Q1.
- **This repository's other duties of a settle**: the broad gate, the changelog fragments' bullets and the list of AgenticSeal changes (`docs/roadmap.md` *Releases and the tracker*). Q1. The version a settle's commit moves is issue #1673's.
- **A release whose every directory an open row keeps.** It starts no settle, as before this work: a judgment that closes no row would be owed again at each tip, and a row that stays open needs a person or an issue (A4). The release's row names such directories as it does today.
- **The window's "Settle the records…".** It stays the removal alone, in the person's main checkout.
- **A reversed decision and an open question of `decisions.md`.** They keep their directory as before; carrying one to an issue is issue #139's third *Done when* item.
- **A reader of `## Rule changes` in the app.** `frame/plan.md` *Alternatives considered* row 3.

## User scenarios & acceptance *(mandatory)*

"The release's directories at the tip" are the directories under the records root's `threads/` at the tip of the release's branch that the newest release tag reachable from the tip does not hold and whose `routing.md` does not declare the release's branch. "The policy root" is the directory the key `Policy root` of the records root's `config.json` names at the tip, `docs` where the key or the file is absent, and it stands where the tip holds it as a directory.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 a judgment is owed | Given the setting on, every work item of the release that is not archived merged, and no other pull request open into the release's branch. When the tip holds a directory the close waits for, or one of the release's directories whose `gaps.md` reads `old form` or `no block`, and one of the release's directories holds a `frame/design.md` while the policy root stands, or is kept for a reason of its `gaps.md`. Then the daemon starts one settler's session before it pushes anything. | A case of `logic` on the decision, and a case of `daemon` end to end on the fake adapter |
| A2 no judgment is owed | Given the same, and none of the release's directories holds a `frame/design.md` under a policy root that stands or is kept for its `gaps.md`. Then no session starts, and the settle is the removal alone with the branch, the commit, the title and the body it had before this work, and Owlery merges it as before. Given the setting off, nothing of the settle happens. | A case of `logic`; the cases of `apps/desktop/test/daemon-release-settle.test.ts` that hold the removal stay as they stand |
| A3 the rule changes are written | Given a judgment owed and a design whose operation's `to` does not stand in the section it names. When the session ends. Then the settle's branch holds a commit whose diff from the tip holds that section changed, the pull request opens into the release's branch, and its body holds the settler's account. | The run on the real path of phase 4, and a case of `daemon` on the fake adapter for the commit and the body |
| A4 the open rows are decided | Given a memo with an open row. Then the settler closes the row in the memo, with what closed it, where it names a unit the tree no longer holds, where another record or a later run answered it, or where it names a run or a reading no record holds and nothing on record depends on its answer; a row whose answer something on record needs stays open, the settler's account says what would close it, and its directory stays. The settler opens no issue. | A case of `logic` that reads `apps/desktop/role-bundle/agents/settler.md` in the tree for those kinds, and the run on the real path |
| A5 a memo of the form before this one | Given a directory whose `gaps.md` reads `old form` or `no block`. Then the settler rewrites it in the closing memo's form, each row a block, open or closed, or the block `unverified: none`, and the removal read at the judgment's commit takes the directory out where no row is open. | The run on the real path, on this repository's own records (G5) |
| A6 a memo the session left unread | Given a memo that read `old form` or `no block` at the tip and reads neither `rows` nor `none` at the judgment's commit. Then nothing is pushed, no pull request opens, and the release's row names the memo and says the settle stopped for that tip. | A case of `logic` on the decision and a case of `daemon` |
| A7 a tip is judged once | Given a judgment of a tip that ended, whatever it gave. Then the daemon starts no second session for that tip while it lives, and the row keeps the sentence of what the judgment gave. A move of the tip, the daemon's restart, and the setting turned off and on again each let the tip be judged again. So a session that keeps failing costs one session for each of those. | A case of `daemon` |
| A8 a session that does not end well | Given a session that failed, was stopped at its limit or at a request, or was refused for the stage's budget or because the adapter cannot launch a role. Then nothing is committed or pushed, the worktree is removed, and the release's row says that the settle's judgment did not finish, with the session's words. | A case of `daemon` for a failed session and for a refused start |
| A9 a path outside what the commit takes | Given a session that changed a path that is neither under the policy root nor a `gaps.md` of one of the release's directories. Then the commit holds none of it, and the body names each such path. | A case of `logic` on the choice of paths and a case of `daemon` |
| A10 the merge of a settle the settler wrote into | Given the pull request of a settle whose branch holds the judgment's commit, and a release whose merge the person gave Owlery. Then Owlery does not merge it, and the release's row says that a settler wrote into it and that it waits for the person's merge into the release's branch. Once the person merged it, the close goes on at its next read. | A case of `logic` on the sentence and a case of `daemon` |
| A11 the judgment changed nothing | Given a session that ended well and changed no path the commit takes. Then no judgment's commit is made, and the settle goes on as the removal alone on the tip, which Owlery merges as before; where the removal then takes out no directory, the row names each directory kept, as before. | A case of `daemon` |
| A12 a branch of the settle already stands | Given the branch of H4 on the remote at a commit that reads as a settle of the tip by H4, as where another daemon pushed it. Then the daemon starts no session, takes the branch and opens its pull request. Given the branch at any other commit, the row says so and nothing is pushed over it, as before. Given a push the remote refuses because another daemon pushed first, the daemon reads the branch again at its next read. | A case of `process` on the reading of the branch and a case of `daemon` |
| A13 interruption | Given the daemon's close or its end while a session runs. Then the session stops with every headless run, nothing was pushed, and the next daemon removes the worktree that was left before it judges the tip. Given a read of the close while a session runs. Then no second session starts, and the row says that the settler is at work. | A case of `daemon` for each |
| A14 the setting's sentence | The sentence under the box says that Owlery removes the released work records it does not keep, that before the removal an agent's session writes the released rule changes into the policy documents and decides the open rows where the release holds any, that the session spends the person's usage, and who merges the pull request in each case. | A case of `logic` on the sentence |
| A15 builds apart | Given a window of an earlier build attached to this daemon. Then the release's row shows each new sentence as the daemon sends it (G14). Given a daemon of an earlier build that reads a release whose settle's branch holds a judgment's commit. Then it pushes nothing over the branch and does not merge the pull request (G9). | Read: G9 and G14. No case holds an earlier build's daemon |
| A16 a repository with no policy root | Given a tip whose policy root does not stand. Then a `frame/design.md` owes no judgment, the prompt names no design, and a judgment that a memo owes says in the body that the repository holds no policy root. | A case of `logic` |
| A17 the stage in the person's settings | The model a person sets for a stage and the budget of a stage hold the stage of H1 as they hold each stage, and the session's entry of the ledger names the pair. | A case of `logic` on each table over the pairs, and the screenshot run where a view's shot changes |

## User flow

The work changes a flow a user follows, so it owes `user-flow.md`. The user is a person who turned on "Settle a release once its work has merged". Before, the daemon opened a pull request that only removed directories, and Owlery merged it where the person gave Owlery the release's merge. Now, where the release's records state rule changes or hold rows to decide, a session runs first, the pull request also holds changed policy documents and memos, and the person reads and merges it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The pair `{ role: "settler", stage: "settle" }`. Its grant: file tools write in the session's worktree, commands that ask are allowed, and commands write in a scratch folder of the session's own. No workflow file gains a key: the session reads the role bundle's own definition whatever workflow the repository names. | Phases 2 to 4; a person, as the stage's name in the settings and the ledger |
| H2 | The prompt hands the session, in this order: the release's version and its branch; the tip's full id; the policy root's path, or that none stands; each of the release's directories at the tip, in the order the commits that added their `routing.md` stand on the release's branch, oldest first, each with whether it holds a `frame/design.md` and how its `gaps.md` reads, in the settle reader's words; and the kinds of path the commit takes (H3). The session's answer is its account, as prose, and no code reads a field of it. | The definition of *Scope* item 1 (phase 1), written against the prompt (phase 2) |
| H3 | The judgment's commit: its one parent is the tip; its diff from the tip holds only paths under the policy root and files `gaps.md` at the top of the release's directories, each as the worktree held it when the session ended; its subject is `docs: settle the rule changes and the open rows of release <version>`; its one trailer is `AICD-Routing: no work item`; it is made with the person's git identity and runs no hook. No commit is made where the session changed no such path. The removal is then read at this commit, and its commit stands on it with the subject and the trailer it has today. | Phases 3 and 4; another daemon that reads the branch (H4); issue #1673, whose version move joins the settle's commits; the person at the pull request |
| H4 | The settle's branch keeps its name, `settle/v<version>-<tip>`. A commit reads as a settle of the tip where it is the removal's commit on the tip, as today; or the judgment's commit of H3 on the tip, read by its parent and the paths of its diff; or the removal's commit on such a commit. | Phase 4; another daemon; the person |
| H5 | The body of a settle the settler wrote into holds, in this order: the opening paragraph it has today; a paragraph that says a settler's session wrote the rule changes and decided the rows before the removal, and that the person merges this pull request; the heading `## What the settler wrote and decided` and under it the session's account as one fenced block, its fence longer than each run of backticks the account holds; where the session changed a path the commit left out, the heading `## Paths the session changed that this pull request does not hold` and a line for each, as a code span; then `## Directories it removes` and `## Directories it keeps` as today. The whole body stays within the bound of G11: the account is cut to fit, with a line that says it was cut. | The person at the pull request; phase 4's cases |
| H6 | The test files the new rule's `check:` line names: `apps/desktop/test/release-settle-judgment.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts`. | Phase 5, which writes the `check:` line; the documents' check |

## What the daemon could do beyond the issue

- **Name in the pull request's body each path the session changed that the commit left out.** Cheap and in scope: *Scope* item 4 and A9.
- **Read each released operation again after the session and name each `to` that does not stand in its section.** Not cheap: it needs a reader of the form in the app, which G2 shows only `pr-check/` holds. Out of scope.
- **Show, before a release closes, what its settle would judge**: the designs that state a rule change and the open rows, with the work item of each. The daemon reads both at every read of the close. Out of scope; issue #139's second *Done when* item holds the view.
- **Offer a press in the release's row that judges a tip again** after a session that failed. Out of scope: it adds a control and a message. A7 gives the ways a tip is judged again without it.
- **Read the judgments that recur across releases** from the judgment records the daemon keeps, and hand them to the settler as the kinds that kept costing rounds. Out of scope.
- **Put the session's cost, from the ledger, into the pull request's body.** Out of scope.

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: It writes no rule change of a removed design into the policy documents: that waits for a settle that judges (issue #139), and each removed file stays in the repository's history.
  to: It writes no rule change of a removed design into the policy documents: the settle of a release that the daemon starts writes them, as the rule that opens "Before the removal" states ([Code runs the order, the orchestrator judges](#code-runs-the-order-the-orchestrator-judges)), and each removed file stays in the repository's history.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그 일은 판단하는 settle을 기다리며(이슈 #139), 지운 파일은 저장소의 이력에 남습니다.
  to: 그 일은 데몬이 시작하는 릴리스의 settle이 하며, **삭제에 앞서**로 시작하는 규칙이 그것을 말합니다([순서는 코드가, 판단은 orchestrator가](#순서는-코드가-판단은-orchestrator가)). 지운 파일은 저장소의 이력에 남습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The removal is the one "Settle the records…" makes ([Records are committed to the repository](#records-are-committed-to-the-repository)), read at the tip, so it writes no rule change into the policy documents, and a repository whose settle judges its documents leaves the setting off.
  to: The removal is the one "Settle the records…" makes ([Records are committed to the repository](#records-are-committed-to-the-repository)), read at the tip, or at the commit the settler's session left where the settle judges, as the rule that opens "Before the removal" states.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 이 삭제는 "Settle the records…"가 만드는 삭제를 끝 커밋에서 읽은 것이므로([기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)) 규칙 변경을 정책 문서에 쓰지 않고, settle이 문서를 판단해야 하는 저장소는 이 설정을 꺼 둡니다.
  to: 이 삭제는 "Settle the records…"가 만드는 삭제입니다([기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)). 데몬은 그것을 끝 커밋에서 읽고, settle이 판단하는 경우에는 settler의 세션이 남긴 커밋에서 읽습니다. **삭제에 앞서**로 시작하는 규칙이 그 경우를 말합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Code alone decides this settle, because what the reader keeps is read exactly; a settle that judges the policy documents is a role session's (issue #139).
  to: Code alone decides the removal, because what the reader keeps is read exactly; what the settle judges is a role session's, as the rule that opens "Before the removal" states.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 판독기가 무엇을 남기는지는 정확히 읽히므로 이 settle은 코드만으로 정해집니다. 정책 문서를 판단하는 settle은 역할 세션의 일입니다(이슈 #139).
  to: 판독기가 무엇을 남기는지는 정확히 읽히므로 삭제는 코드만으로 정해집니다. settle이 판단하는 것은 역할 세션의 일이며, **삭제에 앞서**로 시작하는 규칙이 그것을 말합니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Before the removal, the settle of a release that the daemon starts has a settler write the released rule changes into the policy documents and decide the open rows of the closing memos, in a role session that belongs to no work item.** The release's directories at the tip are those under the records root's `threads/` that the newest release tag reachable from the tip does not hold and whose `routing.md` does not declare the release's branch. A judgment is owed where the settle is read and one of those directories holds a `frame/design.md` while the policy root stands at the tip, or is kept for a reason of its `gaps.md`; the settle is also read where one of them holds a `gaps.md` in the form before this one or with no block of the form, so that a repository whose memos another tool wrote is settled too. Where no judgment is owed, the settle is the removal alone. The daemon makes a detached, locked worktree of the clone at the tip under the root of the ready worktrees, at `<root>/<the clone's name>/.owlery-settle-<8 hex digits>`, so it changes no checkout of the person's, and starts one session of the settler there, with a prompt that names the release, the tip, the policy root and each of those directories in the order their work merged, with whether it holds a design and how its memo reads. The settler reads each operation of each design's `## Rule changes`, the section it names and the code the rule names, leaves a section that states the latest decision the code bears out, and writes one that does not. It closes an open row that names a unit the tree no longer holds, that another record or a later run answered, or whose answer nothing on record depends on, and leaves open a row whose answer something on record needs, which keeps its directory. It rewrites a memo of the form before this one in the closing memo's form. It asks nobody and opens no issue. Of what the session changed, the daemon commits only the paths under the policy root and the `gaps.md` of those directories, in one commit on the tip with the subject `docs: settle the rule changes and the open rows of release <version>` and the trailer `AICD-Routing: no work item`, and the removal is read at that commit and stands on it. The pull request's body carries the settler's account as a fenced block and names each path the session changed that the commit left out. Nothing is pushed where the session did not end well, or where a memo it was to rewrite still does not read, and the release's row says why. The daemon judges a tip once while it lives, so a session that fails is not started again at each read; a move of the tip, the daemon's restart, and the setting turned off and on again let it judge again. No party reads what the settler wrote before the pull request, so Owlery does not merge a settle the settler wrote into, whatever the release's answer on its merge: the person reads and merges it. The session spends under the budget of its stage and enters the ledger with 0 as its work item.
    check: apps/desktop/test/release-settle-judgment.test.ts apps/desktop/test/daemon-release-settle-judgment.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **삭제에 앞서, 데몬이 시작하는 릴리스의 settle은 settler가 릴리스된 규칙 변경을 정책 문서에 쓰고 닫는 메모의 열린 행을 정하게 하며, 그 역할 세션은 어느 작업에도 속하지 않습니다.** 끝 커밋에 있는 릴리스의 작업 폴더는 기록 루트의 `threads/` 아래 폴더 가운데, 끝 커밋에서 닿는 가장 새 릴리스 태그에 없고 `routing.md`가 릴리스의 브랜치를 선언하지 않는 것입니다. settle을 읽는 자리에서 그 폴더 가운데 하나가 `frame/design.md`를 갖고 끝 커밋에 정책 루트가 서 있거나, 하나가 `gaps.md`의 사유로 남아 있으면 판단을 해야 합니다. 그 폴더 가운데 하나의 `gaps.md`가 이전 형식이거나 형식의 블록이 하나도 없을 때에도 settle을 읽습니다. 다른 도구가 메모를 쓴 저장소도 settle하기 위해서입니다. 판단할 것이 없으면 settle은 삭제뿐입니다. 데몬은 준비된 워크트리의 루트 아래 `<루트>/<클론의 이름>/.owlery-settle-<16진수 8자리>`에 끝 커밋의 워크트리를 브랜치 없이 잠가서 만들기 때문에 사람의 체크아웃을 바꾸지 않습니다. 거기서 settler의 세션 하나를 띄우고, 프롬프트에 릴리스, 끝 커밋, 정책 루트, 그리고 그 폴더 하나하나를 작업이 머지된 순서로 넣되 설계가 있는지와 메모가 어떻게 읽히는지를 함께 넣습니다. settler는 각 설계의 `## Rule changes`에 있는 연산마다 그 연산이 가리키는 절과 규칙이 가리키는 코드를 읽습니다. 절이 코드가 뒷받침하는 가장 새 결정을 말하고 있으면 그대로 두고, 그렇지 않으면 씁니다. 열린 행은 트리에 더는 없는 단위를 가리키거나, 다른 기록이나 뒤의 실행이 이미 답했거나, 기록에 남은 어떤 것도 그 답에 기대지 않으면 닫습니다. 기록에 남은 것이 그 답을 필요로 하는 행은 열어 두고, 그 행이 작업 폴더를 남깁니다. 이전 형식의 메모는 닫는 메모의 형식으로 다시 씁니다. settler는 누구에게도 묻지 않고 이슈를 열지 않습니다. 세션이 바꾼 것 가운데 데몬은 정책 루트 아래 경로와 그 폴더들의 `gaps.md`만 커밋합니다. 커밋은 끝 커밋 위에 하나이고, 제목은 `docs: settle the rule changes and the open rows of release <version>`, 트레일러는 `AICD-Routing: no work item`입니다. 삭제는 그 커밋에서 읽고 그 위에 섭니다. PR 본문은 settler의 설명을 코드 블록 하나로 싣고, 세션이 바꿨지만 커밋에 넣지 않은 경로를 하나하나 밝힙니다. 세션이 제대로 끝나지 않았거나 다시 써야 할 메모가 여전히 읽히지 않으면 아무것도 푸시하지 않고, 릴리스의 줄이 까닭을 말합니다. 데몬은 살아 있는 동안 끝 커밋 하나를 한 번만 판단합니다. 그래서 실패한 세션을 읽을 때마다 다시 띄우지 않습니다. 끝 커밋이 움직이거나, 데몬이 다시 시작하거나, 설정을 껐다 켜면 다시 판단합니다. PR이 열리기 전에 settler가 쓴 것을 읽는 당사자가 없으므로, 릴리스의 머지를 누구에게 맡겼든 Owlery는 settler가 쓴 settle을 머지하지 않습니다. 사람이 읽고 머지합니다. 세션은 그 단계의 예산 아래에서 쓰고, 장부에는 작업 자리에 0을 적어 들어갑니다.
    check: apps/desktop/test/release-settle-judgment.test.ts apps/desktop/test/daemon-release-settle-judgment.test.ts
- change
  file: docs/architecture.md
  section: Agent adapters
  from: A proofer at a round, an inspector at the inspection and the orchestrator at a judgment hold no tool that writes a file.
  to: A proofer at a round, an inspector at the inspection and the orchestrator at a judgment hold no tool that writes a file. A settler at a release's settle writes with its file tools in the worktree the daemon made for that settle, and its commands write in a scratch folder of the session's own; of what it changed, the daemon commits only the paths that the rule that opens "Before the removal" names ([Code runs the order, the orchestrator judges](#code-runs-the-order-the-orchestrator-judges)).
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 라운드의 proofer, 검수 단계의 검수자, 판단을 맡은 orchestrator는 파일을 쓰는 도구가 없습니다.
  to: 라운드의 proofer, 검수 단계의 검수자, 판단을 맡은 orchestrator는 파일을 쓰는 도구가 없습니다. 릴리스의 settle을 맡은 settler는 데몬이 그 settle을 위해 만든 워크트리 안에서 파일 도구로 쓰고, 명령은 세션의 임시 폴더에만 씁니다. settler가 바꾼 것 가운데 데몬은 **삭제에 앞서**로 시작하는 규칙이 말하는 경로만 커밋합니다([순서는 코드가, 판단은 orchestrator가](#순서는-코드가-판단은-orchestrator가)).
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: it writes no rule change into the policy documents, so this repository keeps the plugin's settle until issue #139's settle that judges stands. For the same reason this repository leaves "Settle a release once its work has merged" off in its settings: the settle the daemon starts is that removal ([docs/architecture.md *Code runs the order, the orchestrator judges*](architecture.md#code-runs-the-order-the-orchestrator-judges)).
  to: it writes no rule change into the policy documents. The settle the daemon starts for a release writes the released rule changes and decides the open rows of the closing memos before that removal ([docs/architecture.md *Code runs the order, the orchestrator judges*](architecture.md#code-runs-the-order-the-orchestrator-judges)). It does not yet do what the other bullets of this section ask of this repository's settle: it moves no version, rewrites no bullet of a changelog fragment, names no AgenticSeal change and runs no broad gate, and Owlery does not merge its pull request. So this repository keeps the plugin's settle, and leaves "Settle a release once its work has merged" off in its settings, until those stand.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 이 삭제는 규칙 변경을 정책 문서에 쓰지 않으므로, 이슈 #139의 판단하는 settle이 서기 전까지 이 저장소는 플러그인의 settle을 계속 씁니다. 같은 까닭으로 이 저장소는 설정의 "Settle a release once its work has merged"를 꺼 둡니다. 데몬이 시작하는 settle이 바로 그 삭제이기 때문입니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)).
  to: 이 삭제는 규칙 변경을 정책 문서에 쓰지 않습니다. 데몬이 릴리스를 위해 시작하는 settle은 그 삭제에 앞서 릴리스된 규칙 변경을 쓰고 닫는 메모의 열린 행을 정합니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 다만 이 절의 다른 항목이 이 저장소의 settle에 요구하는 일은 아직 하지 않습니다. 버전을 옮기지 않고, 변경 기록 조각의 항목을 다시 쓰지 않고, AgenticSeal의 변경을 밝히지 않고, 넓은 게이트를 돌리지 않으며, Owlery가 그 PR을 머지하지도 않습니다. 그래서 그 일들이 설 때까지 이 저장소는 플러그인의 settle을 계속 쓰고, 설정의 "Settle a release once its work has merged"를 꺼 둡니다.
- change
  file: docs/aicd.md
  section: What Owlery takes from each principle
  from: No settle of Owlery's writes a rule change yet (#139), and this repository settles with the plugin
  to: Before that removal, the settle the daemon starts has a settler write the released rule changes into the policy documents and decide the open rows of the closing memos. The window's settle writes no rule change, and this repository settles with the plugin
- change
  file: docs/aicd.ko.md
  section: Owlery가 원칙마다 가져오는 것
  from: Owlery의 settle은 아직 규칙 변경을 쓰지 않으며(#139), 이 저장소는 플러그인으로 settle합니다
  to: 그 삭제에 앞서, 데몬이 시작하는 settle은 settler가 릴리스된 규칙 변경을 정책 문서에 쓰고 닫는 메모의 열린 행을 정하게 합니다. 창의 settle은 규칙 변경을 쓰지 않으며, 이 저장소는 플러그인으로 settle합니다
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: Its commit only removes work records that Owlery's settle reader does not keep, which code reads exactly, so an inspection would have no judgment to make of it.
  to: Where the settle judges nothing, its commit only removes work records that Owlery's settle reader does not keep, which code reads exactly, so an inspection would have no judgment to make of it. Where a settler wrote rule changes or decided rows before the removal, no party has read what the settler wrote, so Owlery does not merge that pull request and the person does.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 그 커밋은 Owlery의 settle 판독기가 남기지 않는 작업 기록만 지우고, 이는 코드가 정확히 읽으므로 검수가 판단할 것이 없습니다.
  to: settle이 아무것도 판단하지 않으면 그 커밋은 Owlery의 settle 판독기가 남기지 않는 작업 기록만 지우고, 이는 코드가 정확히 읽으므로 검수가 판단할 것이 없습니다. settler가 삭제에 앞서 규칙 변경을 쓰거나 행을 정했으면, settler가 쓴 것을 읽은 당사자가 없으므로 Owlery는 그 PR을 머지하지 않고 사람이 머지합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: and that it writes no rule change into the policy documents.
  to: that before the removal an agent's session writes the released rule changes into the policy documents and decides the open rows where the release's records hold any, which spends the person's usage, and that the person merges a pull request such a session wrote into.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그리고 규칙 변경을 정책 문서에 쓰지 않는다는 것을 말합니다.
  to: 릴리스의 기록에 그런 것이 있으면 삭제에 앞서 에이전트의 세션이 릴리스된 규칙 변경을 정책 문서에 쓰고 열린 행을 정하며 그 세션이 사람의 사용량을 쓴다는 것, 그리고 그런 세션이 쓴 PR은 사람이 머지한다는 것을 말합니다.

## Removes

- nothing
  why: The work removes no file, unit, rule sentence or case. Each sentence of the documents that the work makes untrue is rewritten by a `change` operation of `## Rule changes`, the cases that hold the removal alone stay (A2), and the cases that pin the sentence under the setting's box and the body of a settle are rewritten to the new words and hold the same behaviour.

Framed 2026-12-21 by framer, before the build.
