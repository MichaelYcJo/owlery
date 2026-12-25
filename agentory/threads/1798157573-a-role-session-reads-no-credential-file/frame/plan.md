# Implementation Plan: a role session reads no credential file

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The launch names each place among the reads it refuses, by the key it names the run folder with | A login kept at a place the list does not name stays readable. | chosen, because what produces the fault is a launch that names one folder (`frame/grounding.md` F1), the issue asks to change it, and every supported version was run on that key |
| The list is H1: what Claude Code's own sandbox hides from 2.1.341 on, the logins it leaves readable for commands that reach a host, the keychain files, Codex's sign-in file, Claude Code's own, and the config folder of each account the daemon keeps | A command that reads one of these for a use on the machine alone, such as a signature with a key of `.ssh` or `.gnupg`, fails. | chosen, because the first group has a keeper outside Owlery and a stated reason, and the second serves no command that reaches no host (F2, F4); git and two package managers ran with theirs refused (F7) |
| The file tools are held by the daemon's rule as it stands, and the run of phase 2 holds it for a stand-in under the home and for one in the config folder | Claude Code reads a path of its own without asking, which no run has tried (F6). | chosen, because every read that asks is refused already, and a second list in the permissions' grammar would state the places twice; a read the run shows unasked comes back as a gap |
| Nothing in the app gives a place back: the role names the step, and the person runs it in a terminal of their own | A build that signs with the person's key cannot finish in a role session. | chosen, because a role session reaches no host, so a login for one serves no command (F4), and no such build was met |
| The keychain files' folder is a place, and the document says what no run showed | A program that asks the system for the person's keychain gets none (F17). | chosen, because a refused read of the folder gave no item of a keychain file in it (F7), the issue's second comment takes a stated exposure as an answer, and no setting refuses the service (F2) |
| A config folder is refused whole but its `shell-snapshots`, wherever it stands | A repository's command that reads a file of the person's Claude Code folder fails. | chosen, because it is the state every account folder Owlery made runs in already (F9) |
| The worktree and the repository's git folder are given back where a place holds them | A person who keeps a repository inside a credential folder has its files read by its own sessions. | chosen, because the other way starts no session there, and the rest of the place stays refused |
| The way `unread` reaches an adapter is kept, and groups 1 to 3 and 5 join it, with `own` beside it (H2) | A second adapter has to add its own agent's places, as the Claude adapter adds group 4. | chosen, because the premise that keeps it was checked: the daemon gives `unread` with every pair and the adapter passes it on whole (F15) |
| One shape with #469: each list of places a role session is refused stands in a module of its own under `apps/desktop/src/daemon/`; `apps/desktop/src/daemon/role-grants.ts` keeps the grants and the rule and gains no list; reads go by `unread`, a command's writes by `refuse`, and a file tool's writes by the rule; the head's sentence on reads is a sentence of its own | Both work items still change the one call that gathers a launch's places, the head and one paragraph of each edition of the document. | chosen, because the two then meet in single lines, and neither rewrites a unit the other rewrites |
| How the units of the two modules are cut, how the home reaches the roles' subject, and which stand-ins the run of phase 2 makes | none | left to the build, because H1 and H2 state what a launch holds, and nothing outside the daemon reads the calls |
| Each further statement of R1 and R2 outside the policy documents that the searches of `frame/design.md` did not print | none | left to the build, because the searches are a sample. The proofer and the inspector stand on what the build rewrote, and read it in `trail/phases/phase-N.md` under `## What this phase found` |
| Which versions of Claude Code the runs of phase 2 were made on, and what each did with a place that does not stand (F16) and with a program that asks for the keychain (F17) | none | left to the build, because the machine's kept versions are not the frame's to know. The orchestrator and the inspector stand on it, and read it in `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

Each phase is one crafter's spawn, and the two are one pull request.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Every role's launch names the person's credential places among the reads it refuses, and the role is told. *Scope* items 1 to 3; H1 and H2; C2, C3, C4, C9 and C10, and the launch's half of C1. The statements of R1 and R2 that stand in `apps/desktop/src` and in the cases of the launch. It writes no document. | The narrow runs. Cases with a home of the case's own for C2, C3, C4 and C10; a case over every pair for C1's launch and for C9. The run on the real path is phase 2's. | 5d7a981eb |
| 2 | H1, H2 | A run with the person's own CLI shows a command and the file tools refused a stand-in credential, and the documents state the list. *Scope* items 4 and 5; C5, C6, C7, C8 and the run's half of C1; the items of `## Rule changes`; the statements of R1 and R2 that stand in `docs/`. | The narrow runs. On the real path, for the issue's "a run that shows a read refused" and for its Keychain item: `pnpm --filter @owlery/desktop run role:refusal`, `role:refusal:inspector`, `role:refusal:crafter`, `role:refusal:crafter:build` and `role:refusal:framer`, each the person's own CLI against the stand-in model under a home of the case's own, which starts no agent and needs no other platform, so the build makes them, on the installed version and, where the machine keeps an older one, on the oldest it keeps through `OWLERY_ROLE_CLI`. For C5's linked folder, one run of the same kind with an account folder whose `shell-snapshots` is a link. For the issue's "with the list stated": a case that reads `docs/architecture.md` and `docs/architecture.ko.md` in the tree and holds that each names every place of H1. | f3a9595c9 |

Where the work has to be cut, phase 1 merges first.

## Overlap with the release

Read on 2026-12-25: the issue of #469, and the frames of the release's other work items in their worktrees. Those of #469 and #1094 held a title and no more. Those of #1258, #1696 and #703 name none of the files below.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #469 | The call that gathers a launch's places in `apps/desktop/src/daemon/daemon-role-sessions.ts`; the head of a session in `apps/desktop/src/daemon/adapters/claude-roles.ts`; the paragraph of `docs/architecture.md` *Agent adapters* that opens "A role session's commands run in the operating system's sandbox", and the same of the Korean edition; the second case of `apps/desktop/test/role-session.test.ts` with `apps/desktop/test/role-session-cases.ts`; the cases that state a launch's places whole, in `apps/desktop/test/daemon-role-sessions.test.ts` and `apps/desktop/test/claude-role-launch.test.ts` | #285 | It is the smaller change: it adds places to one list and names no file by a folded spelling, which is where #460's rounds went. #469 then takes the base once, with the shape of *Alternatives considered* to build on: it adds to `refuse` and to the daemon's rule, and this work to `unread`. |
| each work item that changes a rule | `docs/architecture.md` and its Korean edition, in other paragraphs | either | Paragraphs apart merge by git. The branches of the release before this one change neither edition in the paragraph above (executed: `git diff -U0` of each against the release branch). |

## Operational impact

No migration, no environment variable, no dependency and no field of the protocol. After the update, a command of a role session that reads a place of `frame/design.md` H1 fails with `Operation not permitted`, and a package manager whose user config stands in one runs without that config. This pull request carries no version move. The screenshot run is not owed: the work changes no path that the `screenshots` entry of `Check inputs` in `agentory/config.json` selects.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. The list, the refusal and the run the issue asks for each have a phase. The other services of the loopback, which a comment names, stay out: Claude Code's sandbox opens or closes every loopback port at once, and closed ones stop the servers a role's own tests start. The policy document keeps saying that a session's commands reach them, and the orchestrator reports it to the owner. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A role's commands read files they have no use for; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
