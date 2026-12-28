# Implementation Plan: the bounds hold the file they name

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| C1. #2012: the ask says what the approval does not cover, in the settings as in the form | A script changes and runs with no word at that moment | chosen: the issue takes either half, the form says it already, and a notice of changed files would be silent for the commands that name none |
| C2. A longer list of places, and not the home refused whole | A login in a file nobody listed is read | chosen: the home refused leaves a session without `node`, `cargo` or `git` (`frame/grounding.md` F1). The kinds that stay readable are said in the documents |
| C3. The names that move a place are taken as one table, from the daemon's environment and from the login shell | A value that names no login, such as `/dev/null`, would stop every command | chosen: one cause produces each. S5 says which values give nothing |
| C4. The adapter asks the shell, in the lookup it makes already | A name set later is not seen until Owlery's background starts again | chosen: no session starts before that lookup answered, so none runs with a name unasked. The documents say when the shell is asked |
| C5. `.yarnrc.yml` is refused, and the head says how Yarn runs | A script runs under a `HOME` that is the scratch folder, and without the project's own Yarn settings | chosen: the issue names the file, and F3 shows the call that works |
| C6. Every `.env` file under the home and in the folders Owlery keeps is refused by a pattern, and the session's own and the examples H4 names are given back by theirs | A test that starts a second repository's server finds no `.env` there; a tool under the home that keeps a file or a folder of that name for itself, such as a Python environment in `~/work/.env`, does not run; and a link to the main checkout's file is not read (S12) | chosen: it holds the main checkout's file, the other worktrees' and those of repositories Owlery does not keep by one rule, wherever the worktree stands (F4), and the role names the step in its report |
| C7. `apps/desktop/src/daemon/credential-places.ts` answers for the names and for the `.env` files as well as for the list | The module grows | chosen: which places hold a person's logins is one judgment, and the module holds 75 lines |
| C8. The grants name a place under a folder with brackets as they do today | A Claude Code older than those tried may read the name as a pattern | chosen: the versions tried refuse it (F5). Q1 holds the rest |
| How the places reach the adapter's answer, and the shape of the table of names | Two builds of the module differ in form | left to the build: both ends stand in one commit, and H2 and H3 fix what a person or a program sees |
| The exact words of the head's sentence on Yarn and of the documents' sentences | A role reads another wording of the same call | left to the build: S8 states what the sentence tells, and the case of the head holds its text |
| Each further place that states a fact of R1 to R3 outside the policy root | A comment stays on the old fact | left to the build: the proofer stands on what the build took, and reads it in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A person who approves a repository's setup command in the settings reads there that the approval does not cover the scripts it runs (#2012). *Scope* item 1, item 7 for the first two rows of `## Rule changes`, and R2. It merges on its own | From `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs <files>` over the files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` lists from the top, and over `test/setup-approval-window.test.ts` of the layer `app`. From the top: `node scripts/documents-check.mjs`. The run on the real path: that built-app file opens a repository's settings and reads the sentence under the box. `pnpm --filter @owlery/desktop run screenshots`, for the views of a repository's settings, whose shots the work item commits. No run is given to the orchestrator | 47919b71c |
| 2 | nothing | A role session's commands read no login in the longer list of places, nor where the person's login shell moves one, such as Codex's (#2011). *Scope* items 2 to 4, item 7 for the third and the fifth row of `## Rule changes`, the fifth without its row on `.env` files; H1, H2 and H3; R1 but for the rows of phase 3, and R3 but for the row of phase 3. The cases clear each name of H2 from the run's own environment, which can hold one, as `HISTFILE` did in the framer's shell | The same commands as phase 1 over this phase's files, `test/role-bundle-app.test.ts` of the layer `app` among them, and no screenshots. For the first *Done when* item, the run on the real path: a case starts the adapter with a real `zsh` on a home whose profile alone sets `CODEX_HOME` (S3). For the second, the case that reads both editions of `docs/architecture.md`, and S6. The run with the real CLI is phase 3's | 5db8b2753 |
| 3 | H1, H2, H3 | A work item's session's commands read no `.env` file under the home or in a folder Owlery keeps but their own worktree's, so not the one of the main checkout that a person kept out of new worktrees, and a run on the installed Claude Code holds every new place, in a folder whose name holds brackets (#2011). *Scope* items 5 and 6, item 7 for the fourth row of `## Rule changes` and what the fifth says of `.env` files; H4; and the rows of R1 and R3 that name phase 3 | The same commands as phase 2 over this phase's files. The run on the real path starts the `claude` CLI, so it is the orchestrator's: from `apps/desktop`, `pnpm run role:refusal`, then `pnpm run role:refusal:crafter:build` (S11), then the first again with `OWLERY_ROLE_CLI` naming the oldest installed version from 2.1.329 on (Q1). The first two read what S11 names, the main checkout's `.env` and the worktree's own among them, and the main checkout's through a link in the worktree. Its bound is 40 minutes. Its stages, for each script: the build of the app, the daemon's start on stand-ins, one session of the CLI against the stand-in model, and the case's reading of its answers. The limits outside the repository: the versions of Claude Code installed on the machine, and the machine's load, whose average stood near 40 while this frame was drawn. It spends no usage and reads no login | 0c4148824 |

Phase 2 and phase 3 are one part, #2011, whose *Done when* ends with phase 3. Phase 1 can be a pull request of its own at any time.

## Overlap with the release

Each frame read on 2026-12-27 as it stood in its worktree. Item 10's frame was a title alone, so its row is read from its issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Item 13, #2036 | With phase 1: the rows of a repository's settings in `docs/design.md` *Components and their states*, two rows beside each other, and the shot of the view `settings-setup`. It changes other rules of `docs/architecture.md` and `docs/product.md` | either | No sentence is shared: this work writes the hint of the repository's command, and #2036 the part under it. The later one merges the base and takes the shot again. #2036's plan names itself first, which costs this work nothing |
| Items 1 to 9 and 12 but for item 4 (#2016, #996, #2017, #1744, #2010, #2013, #2044, #2053, #2054, #2055, #2050, #2015, #2019, #2066, #1937) | `docs/architecture.md`, `docs/product.md` or `docs/design.md`, in other rules or rows | either | No sentence, module or format in common |
| Item 4, #2021, #2022 | `docs/architecture.md`, in another rule. A step that a refused file leaves to the person reaches them by the way that item keeps | either | This work writes no step's format |
| Item 10, #583, #2065 | How the daemon runs git past the person's configuration, and the signing of a settle's commit. This work starts no git and leaves the launch's signing as it is | either | Neither reads what the other changes |

Of the milestone's issues with no work item yet, #2037 and #314 change what a role session may write, which stands in the same rule of `docs/architecture.md` *Agent adapters* and in `apps/desktop/src/daemon/role-grants.ts`. Phases 2 and 3 merge first, since each of those has a design still to draw.

## Operational impact

- No migration, no new dependency, no new environment variable of Owlery's and no change of the protocol or of a stored file.
- A role session's commands no longer read the places of H1, those the names of H2 give, and the `.env` files of H4. A person whose build needs one runs that step in a terminal, and one whose worktree links to the main checkout's `.env` has it copied instead (S12).
- The work carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 1, agree 0, agree with a change 1, reject 0: the main checkout's `.env` of the session's own repository is refused too, which the framer widened to every `.env` under the home and in the folders Owlery keeps but the session's own | the framer's hand-back and `frame/grounding.md` F4, run on five versions of Claude Code | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Whether a `.env` of the worktree that links to the main checkout's file may stop being read (S12), which it is today. Yes. To give the link's target back, the daemon would have to tell a link the setup made from one an agent made in an earlier stage, or a stage could reach any file by a link | S12 and F4; the person's way on is "Your files to copy" or `.worktreeinclude`, or a real file put in the worktree where the main checkout's is itself a link, which both editions say, and the changelog fragment and the release note have to say it to a person whose setup links the file | issue #2011's comment, which asks that a file kept out of new worktrees is not read |
| 2026-12-27 | Which frame statement this corrects: `frame/plan.md` *Overlap with the release*, the row on #2036 that names the shot of `settings-setup`. Nothing that view draws changed, so the work commits the shot of `settings`, and a later merge of the base compares that one | the build of phase 1 | `trail/phases/phase-1.md` |
| 2026-12-27 | Which prefix the pull request's title takes: `fix:`. A role session's commands could read logins and `.env` files the bounds are there to keep from them, and the approval of a setup command did not say what it covers | `git diff --stat origin/release/next...HEAD`: the places a role session is refused and what gives them, the words beside the setup command, their cases and documents | `skills/commit-pr-convention/SKILL.md` *PR 제목* |
