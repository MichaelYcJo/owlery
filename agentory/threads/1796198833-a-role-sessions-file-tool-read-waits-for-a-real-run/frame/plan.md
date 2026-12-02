# Implementation Plan: a role session's file-tool read of a worktree file waits for a real run

## Technical context

The tree as read at `53ade0e2`. The work builds on `apps/desktop/test/role-session.test.ts` (the `role:refusal` case), `apps/desktop/test/role-session-cases.ts` (`fileReads`, `standInCommand`, the paths of the case), `apps/desktop/test/model-stand-in.ts` (the calls it makes one a turn and `toolResults`) and `apps/desktop/src/daemon/role-grants.ts` (the rule that answers a request, read and not changed). The assumption that the launch's `denyRead` holds the run folder and no worktree, and that the rule refuses a `read` as `other`, stands in the *Grounding* of `frame/design.md`.

`apps/desktop/test/role-session.test.ts` stands at 864 lines at `53ade0e2`, past the 700 the brief names; the build adds only the lines that call helpers of `role-session-cases.ts`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Extend the `role:refusal` case with a second list of reads, of the worktree, after the run folder's | The run folder's reads and the worktree's differ in what the daemon answers; one list would make `fileReads` mean both, and the case's existing equality on the refused calls would need an exception per call | chosen: the case already runs the real CLI with the launch's own grant at no cost, and the failing path (a read the sandbox does not bind) is the one it already holds; a second list keeps the refused set exact |
| A new test file with its own launch of the CLI | A second file repeats the case's setup (config folder, stand-in, run folder, `daemon.json`, shell script) and drifts from it; it adds a heavy file to the launcher's turn for three calls | rejected |
| A cheap case at the adapter, against the fake adapter and `verdictOn`, without the real CLI | It holds the rule's answer to a `read` request and not whether Claude Code asks the daemon for a read inside the session's folders, which is the fact the issue says has not been met; a green case there would stay green if the CLI never asks | rejected |
| Replace the structure: let the case's stand-in read the worktree through the model of a real session | Costs usage and a login for a path a stand-in reaches; the issue asks for a cheap case | rejected |
| Change `verdictOn` to allow worktree reads, before the case shows they are asked | A rule change on a guess; the grant is the owner's decision (`docs/architecture.md` *Agent adapters*) | rejected: Scope 3 reports the finding and changes no source |
| Which worktree file, which string `Grep` searches and what `Glob` pattern lists it | No program or person reads them; the case alone does, and scenario 4 binds the check | left to the build: no other person, program or later phase breaks on either way, provided the file's bytes are in no earlier tool result or the check is bound by call id |
| Names of the new list and helpers in `role-session-cases.ts` | None read them outside the two test files | left to the build: no reader outside the two files |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Scope 1, 2 and 3; scenarios 1 to 4 (5 where an older CLI stands on the machine). The two `## Rule changes` operations go with the settle, not this phase | `pnpm run role:refusal`, `role:refusal:inspector`, `role:refusal:crafter`, `role:refusal:crafter:build` and `role:refusal:framer` from `apps/desktop` (the real CLI against the stand-in model, each taking its turn in the launcher; they are this item's run on the real path, with no stand-in for the CLI or the daemon, and the model alone is the stand-in because no agent is spawned); the case shown red once as scenario 4 states, by pointing the worktree read at a file that does not exist, with the failing line read | cc6a0409 |

## Overlap with the release

Read on 2026-12-02: the brief's table of release 0.3.3 and #579's frame (`e9ba6ee7`); no other item changes `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/role-session-cases.ts` or the role launch's grant, as far as the brief's table shows. None meets this work. #579 adds the version move and the workflow pin and carries no file this item touches; the pull request's check on the release rows is unaffected.

## Operational impact

No migration, variable, dependency or compatibility break. The change adds calls to an existing case, which runs in the launcher on a machine with a `claude` the login shell finds and costs no usage. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-02 | What did the reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. | The frame at `f6350a98`, read against #550's third *Done when* item, which this work item takes alone: a stand-in case, in `role:refusal`'s existing case on the model stand-in, holds a role session's file-tool reads of a worktree file under the launch's grant; the frame reads the issue's "under `denyRead`" as a launch whose `denyRead` holds the run folder, since no worktree stands under it (*Grounding*), and Q1 is answered by the build's run with the default that the build changes no source where the case is red. | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-02 | Which prefix the pull request's title takes: `test:`, since the change adds a stand-in case to `role:refusal` and changes no source; `feat:` came closest, but no behaviour of the app changes. | `frame/design.md` *Scope*; issue #550's third *Done when* item | the plugin's `skills/commit-pr-convention/SKILL.md`, AgenticSeal 0.47.1 |
