# Implementation Plan: a role session commits where commits are signed

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Git signs nothing a role makes, and nobody signs it afterwards | A branch a chain built holds unsigned commits beside Owlery's signed ones, and a rule that requires signed commits refuses them at the push or the merge. | chosen, because a person's signature says the person stands behind the text, no role may use the key (the issue's second *Done when* item), and the stop comes from git starting a signing program that the launch refuses (`frame/grounding.md` F1). It is the choice that claims least in the person's name, and Q1 of `frame/questions.md` gives the owner the other two |
| The crafter keeps committing its own work inside the sandbox | A signature can never be put on such a commit, since the key stays outside. | chosen over having the daemon make every commit of a role's work. The premise that keeps the structure was read: `apps/desktop/role-bundle/agents/crafter.md` has the crafter commit several times in a stage, break units against its own commit and name its commits in its records |
| The settings of H1 reach git through the environment of a role's launch | A repository's own test that turns `commit.gpgsign` on in a planted repository's config and expects a signature gets none inside a role session, and has to ask with `-S` (F2, row 4). Where Claude Code hands a command none of the launch's environment, no setting arrives (F5). | chosen, because the issue names signing set in the repository as well as in the person's settings, only a setting above the repository's config answers both (F2), and a crafter's commands write no config of the git folder |
| The settings join a role's launch alone | A later launch with a role that is built beside this one misses them. | chosen, because the other runs of the CLI make no commit (F4), and the case over every pair of S1 fails for a pair that lacks them |
| Owlery's own commits stay signed as the person's settings say | Where the daemon's git reaches no key, the commit of a record is refused and the chain stops with git's words. | chosen, because it is what the tree does and the policy states (F3), and turning it off would make every commit of a chain unsigned where the person signs |
| The person is told by one heavy decision of the kind `local` in the work item's record | A person who signs reads one decision on each work item before a delegated merge goes on. | chosen, because the policy marks a decision costly to undo as heavy, a decision of that kind with no `heavy:` line is drawn as another thing (F6), and the record reaches the window and the pull request with no new surface |
| The subject lives in `apps/desktop/src/daemon/role-signing.ts`, the decision's sentences with it | none | chosen, because the two files of the launch stand past the guide (F8), and `apps/desktop/src/daemon/chain/says.ts` is an input of the screenshot run (F7), which this work then does not owe |
| A stand-in program holds what git does where GPG signs | `gpg` itself is not run, so a fault of its own under the sandbox stays unseen. | chosen, because git starts no program at all under H1 (F2, row 11), no machine of the run holds `gpg` (F9), and Q2 holds the run with the real one |
| How the daemon tells that a record holds the decision already | none | left to the build, because only the module of *Scope* item 1 writes and reads that mark, and S8 holds the result |
| Where a case, a helper or a comment goes once a file it would join passes 1000 lines | none | left to the build, because no reader outside the build stands on which file holds a case, and `apps/desktop/test/file-sizes.test.ts` refuses the file that passes |
| Each further statement of R1 and R2 outside the policy documents that the searches of `frame/design.md` did not print | none | left to the build, because the searches are a sample. The proofer and the inspector stand on what the build rewrote, and read it in `trail/phases/phase-N.md` under `## What this phase found` |
| The versions of Claude Code and of git the run of *Scope* item 4 was made on | none | left to the build, because the frame cannot state them before the run. The inspector stands on them, and reads them in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

Each phase is one crafter's spawn, and the two are one pull request. No run of either phase is the orchestrator's, so no cell states a bound.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A role session's commit is made, unsigned, where the person's git signs, and the documents say who signs. *Scope* items 1, 2, 4 and 5; H1 and H2; S1 to S6, and the session's half of S11; the first two items of `## Rule changes` for each edition; R1 and R2. | The narrow runs. Cases with a home, a key and a repository of the case's own for S1 to S4, a case over every pair for the launch of S1, and a case on the head for S6. On the real path, for the issue's first and second *Done when* items: `pnpm --filter @owlery/desktop run role:refusal:crafter:build` and `pnpm --filter @owlery/desktop run role:refusal:crafter`, each the person's own CLI against the stand-in model under a home of the case's own, which starts no agent and needs no other platform, so the build makes them. For its fourth item: the case of S2, with git itself and a stand-in for the signing program; the run with `gpg` itself is Q2's. For its third item, in the documents: a case that reads `docs/architecture.md` and `docs/architecture.ko.md` in the tree and holds that each names every setting of H1. | |
| 2 | H1, H2 | A person whose git signs is told once, on the work item, that a role's commits are not signed. *Scope* item 3; S7 to S10, S12 and the record's half of S11; the third item of `## Rule changes` for each edition; `changelog.md`; `user-flow.md`. | The narrow runs. For the issue's third *Done when* item, in the window: cases through the daemon's own chain on the fake adapter, with git itself, in a repository whose config signs with a key of the case's own, for S7 to S10. The real crafter run through the chain cannot plant a key in a refused place (`frame/grounding.md` F12), so the run of phase 1 holds the sandbox's half and these cases the record's. A case that reads both editions for the sentence of the third item. | |

Where the work has to be cut, phase 1 merges first: it ends the stop on its own, and its documents say who signs.

## Overlap with the release

Read on 2026-12-25: the frames of the release's other work items in their worktrees, none committed yet, and the branches of release 0.20.0 against the release branch (`frame/grounding.md` F15).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #469, of the release before | `apps/desktop/src/daemon/stage-outcome.ts` and `apps/desktop/src/daemon/daemon-chain-stage.ts`, where a stage's decisions of the kind `local` become a list | #469 | Its release merges before this one starts to build, and phase 2 adds one decision to the list it makes. |
| #1258, of the release before | `apps/desktop/src/daemon/daemon-role-sessions.ts`; the second case of `apps/desktop/test/role-session.test.ts`; the paragraph of `docs/architecture.md` *Agent adapters* that opens "A role session's commands run in the operating system's sandbox", and the same of the Korean edition, in other sentences | #1258 | Its release merges before this one starts to build, so this work takes the base once. |
| #2009 | `apps/desktop/src/daemon/stage-outcome.ts` and `apps/desktop/src/daemon/daemon-chain-stage.ts`: its frame rewrites the commit a failed stage has for what it changed on the machine, and phase 2 of this work adds a decision to those a stage's commit carries | #2009 | It rewrites sentences of both files that this work leaves as they are, and one decision added to a list is taken again on top of it at less cost than the reverse. |
| #927, #1248, #1641, #1987 and #2009 | `docs/architecture.md` *Code runs the order, the orchestrator judges* and the same of the Korean edition, each in another paragraph than the one that opens "Under the routing answer `agentic`" | either | Paragraphs apart merge by git. |

#1266, #2004, and #879 with #1681 meet no file and no rule of this work.

## Operational impact

No migration, no dependency, no field of the protocol and no stored format. A role session's commands run with three more names in their environment, those of `frame/design.md` H1, so git signs no commit and no tag a role makes. After the update, a person whose git signs commits finds a chain that builds where it stopped, unsigned commits of the role on the branch beside Owlery's signed ones, and one heavy decision on each such work item, which a delegated merge waits for the person to read. `git config commit.gpgsign false` in the repository is no longer needed, and a person who set it for the chain can take it back. This pull request carries no version move. The screenshot run is not owed: the work changes no path that the `screenshots` entry of `Check inputs` in `agentory/config.json` selects.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. Q1 and Q2 are put to the owner on 2026-12-25, since Q2's default leaves half of the issue's fourth *Done when* item not run, and phase 1 does not start before the answer to it. The build also waits for #469, #1258 and #2009 in the base, and merges after the tag v0.20.0. The four parts beyond the issue are lines of #2006: none loses anything, and a refusal of the daemon's own signing already reaches the person in git's words | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A stage that signing stopped goes on; the person gains no new control | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
