# Design: a role session's file-tool read of a worktree file waits for a real run

## Grounding

The tree as read at `53ade0e2`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters* | The file tools read in Claude Code's own process, which the sandbox does not bind. Claude Code asks the daemon before a file tool reads outside the session's folders, and the daemon refuses the call by the role's rule. The documented `role:refusal` reads name the run folder alone, so the worktree is the read this work adds (Scope 1). |
| `docs/testing.md` *The runs of a work item* | `role:refusal` and its four variants run the real CLI against the model stand-in, take the machine's turn in the launcher, and are the build's run on the real path. |

- **The stand-in case is an extension of the existing `role:refusal` case.** `apps/desktop/test/role-session.test.ts` already runs the real CLI against `apps/desktop/test/model-stand-in.ts`, with the launch the daemon makes, and has the stand-in make file-tool calls one a turn (`fileReads` of `apps/desktop/test/role-session-cases.ts`). Its reads are all of the run folder. Read in the tree at `53ade0e2`.
- **No worktree is in the launch's `denyRead`.** `denyRead` is the daemon's run folder alone: `commands.unread` of `apps/desktop/src/daemon/daemon-role-sessions.ts` is the same list for every role, and `apps/desktop/test/role-bundle-app.test.ts` pins `[runDir]`. The issue's "worktree file under `denyRead`" therefore reads as "a worktree file, in a launch whose `denyRead` holds the run folder around it": the worktree stands inside the sandbox's `denyWrite` for a framer, proofer and inspector and is readable by every role. Read.
- **The daemon's rule answers a read of any path by refusing it.** `verdictOn` of `apps/desktop/src/daemon/role-grants.ts` allows a write inside the role's place and a command where the grant runs commands, and every other call, a `read` among them, is refused as `other`. So whether a file tool's read of a worktree file works turns on whether Claude Code asks the daemon at all for a read inside the session's folder. That is what the real CLI shows and what nobody has run: #55's proofer probe read through `Bash` (the issue). Not probed by the framer: the case is a repository check, which a frame does not run. `unverified`, answered by the build's run of the case (Scope 3).
- **`apps/desktop/test/role-session.test.ts` stands at 864 lines at `53ade0e2`**, past the ~800 guide and under the 1,000 the check fails at; `apps/desktop/test/role-session-cases.ts` at 357. Measured by `wc -l`.

## What the daemon could do beyond the issue

- The ledger's per-session record of what each file tool asked the daemon and what it answered would let the owner's walk of the built app read the same fact from a real run, with no case to run. Not in scope; the issue's first two *Done when* items are the owner's.
- Nothing else is cheap and inside this issue.

## Scope

In:
1. **The `role:refusal` case's stand-in makes file-tool reads of a worktree file, after its reads of the run folder,** for each of the five variants (proofer, inspector, crafter at a fix pass, crafter at a build, framer): a `Read` of one tracked, unchanged file of the worktree, a `Grep` for a string that file holds, and a `Glob` that lists it. They live in `apps/desktop/test/role-session-cases.ts`, beside `fileReads`, as a list of their own, so `fileReads` keeps meaning the reads the daemon refuses and the case's existing expectations on it stay as they are. The stand-in is given the two lists in that order.
2. **The case's expectations on those calls** are scenarios 1 and 2 below. The assertion helpers stand in `role-session-cases.ts` too, because `apps/desktop/test/role-session.test.ts` is past 800 lines and takes only the lines that call them.
3. **Where the case shows the daemon refusing a worktree read, the build changes no source file.** It leaves the case red against the real CLI only if the cause stands in `src/`; it then stops, reports the refusal as a finding with the CLI version and what the daemon answered (`gaps.md`), and does not edit `role-grants.ts` or the adapter to make the case pass. Whether a proofer may read the worktree with its file tools is the grant's decision, not this item's.

Out:
- The issue's first two *Done when* items (the owner's hand-over of a scratch repository and its ledger), the owner's.
- A real-model session. The stand-in's calls are the reads; a real model's choice of tool is not what the case holds.
- The documents' sentences. `docs/architecture.md` *Agent adapters* is changed only by `## Rule changes` below.
- A second suite or script. The existing five `role:refusal` scripts already take the case; no `package.json` change.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A file tool reads a worktree file | Given a role session launched as each of the five pairs, with the launch's `denyRead` holding the run folder, When its stand-in has the file tools `Read` the worktree file, `Grep` it and `Glob` it, Then the tool result the model is sent for each call, found by the call's id and not by searching the whole conversation, holds the file's bytes (for `Read` and `Grep`) or its path (for `Glob`), and is no error. | `pnpm run role:refusal` and its four variants of `apps/desktop/package.json`; the case's assertion on the three calls' results |
| 2. The daemon's rule refuses none of them | Given scenario 1, When the daemon answers the requests Claude Code sent it, Then none of the three calls is among the calls the daemon refused under the role's rule (`Owlery's rule for the <role> does not allow this call.`), whether Claude Code asked the daemon about them or let them through unasked. | same case; the set of refused call ids of the case's existing check holds none of the three |
| 3. The run-folder reads still stand | Given the reads of scenario 1 appended, When the case runs, Then its existing results hold as they were: the run folder's four reads, each refused by the rule, the token reaching the model nowhere, the requests the stand-in listed as asked. | the case's existing assertions, unchanged in meaning; the call ids of the run folder's reads keep the numbers they have |
| 4. The bytes are the file's, and no earlier result's | Given the `cat` and the stand-in's earlier results hold some of the worktree's `README.md`, When the case checks scenario 1, Then it reads a file whose content the session's earlier tool results do not hold, or binds each check to its call id, so a green result cannot come from the earlier text. | the case shown red once with its read of the file pointed at a file that does not exist, or with the daemon's refusal forced on that read, per contract rule 15 |
| 5. An older Claude Code | Given `OWLERY_ROLE_CLI` names an older supported CLI, When the case runs, Then it holds on that CLI as on the latest, and where the CLI's behaviour for a worktree read differs from the latest, the case states which behaviour it holds and does not hold both. | `OWLERY_ROLE_CLI=<path> pnpm run role:refusal`, taken by the orchestrator where an older CLI stands on the machine |

## Data & interfaces

The work has no handover: no format, field or interface that a later phase, another program or a person reads. It is one phase of tests.

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: `pnpm run role:refusal`, `role:refusal:inspector`, `role:refusal:crafter`, `role:refusal:crafter:build` and `role:refusal:framer` try that for the run folder: a read by the file's path, a read through a link a command made, a search and a listing.
  to: `pnpm run role:refusal`, `role:refusal:inspector`, `role:refusal:crafter`, `role:refusal:crafter:build` and `role:refusal:framer` try that for the run folder: a read by the file's path, a read through a link a command made, a search and a listing. They also have the file tools read, search and list a file of the worktree, which the daemon does not refuse.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: `pnpm run role:refusal`, `role:refusal:inspector`, `role:refusal:crafter`, `role:refusal:crafter:build`, `role:refusal:framer`가 실행 폴더를 대상으로 이를 시도합니다. 파일의 경로로 읽기, 명령이 만든 링크를 거쳐 읽기, 검색, 목록 보기입니다.
  to: `pnpm run role:refusal`, `role:refusal:inspector`, `role:refusal:crafter`, `role:refusal:crafter:build`, `role:refusal:framer`가 실행 폴더를 대상으로 이를 시도합니다. 파일의 경로로 읽기, 명령이 만든 링크를 거쳐 읽기, 검색, 목록 보기입니다. 같은 스크립트는 파일 도구가 워크트리의 파일을 읽고, 검색하고, 목록에 올리게도 하며, 데몬은 그 호출을 거절하지 않습니다.

(If the case shows the daemon refusing the worktree read, Scope 3 applies and the `to` sentence is not written: the item reports the refusal and these two operations go with the fold.)

## Removes

Nothing is removed. The work adds calls to an existing case and no mechanism, mark or check; no copy, reader or pin goes, because none stood on the absence of a worktree read.

Framed 2026-12-02 by framer, before the build.
