# Implementation Plan: the release session reads only what is published

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A judgment works in a repository of its own that holds one commit, in place of a linked worktree of the clone (*Scope* item 1). | A large repository needs the disk for a second compressed copy of that commit's files, and some seconds more, until the session ends. | chosen: the shared git folder is the cause (F1), and no refusal of reads takes a stash out of it (F3). The cost is F6's. |
| "Git's own folder" of the issue is the git folder of the session's own repository, and the clone's is refused with the main checkout. | A reader takes the words for the clone's folder, and finds it refused. | chosen: the issue asks for it so that git goes on working in the session, which S5 holds. The clone's folder holds the stashes that the issue's other item wants closed. |
| The system refuses a judgment's commands every folder Owlery keeps, where it refused their `.env` files alone (*Scope* item 2). | A script that stands in such a folder does not start in a command of the session; a compiled program there does, by its full path. | chosen: its prompt asks for no command (F9), and the daemon has the list already. |
| Git fetches the commit by its id, read from the main checkout once, with no history. | A checkout that moves between the read and the fetch is judged at the commit it left. | chosen: the id names one commit whatever moves, and it is found where a person's git hides the refs (F7). |
| No filter of the commit's `.gitattributes` runs at the making. | A document kept through such a filter, as a file of a large-file store is, stands as the pointer that the commit holds. | chosen: no program of the person's then starts or can fail the making, and an encrypted file stays encrypted. |
| `apps/desktop/src/daemon/judgment-worktree.ts` and its class keep their names. | A reader takes "worktree" there for a linked one. | chosen: a repository's own folder of files is its main worktree to git, and the head comment says which it is. |
| How the daemon tells that a folder is a judgment's: for a `git`'s start, for the `claude` of the session, and for the reads it refuses. | | left to the build: S3, S12 and S14 hold each result, and no other party reads the way. |
| Whether the making takes `git clone`, or `git init` with a fetch, and how it turns the filters off. | | left to the build: H1 and S1 state what stands after it, and F4 and F7 show one way that works. |
| The words of the prompts' first line after H2's, of the log's lines and of the reason where the repository cannot be made. | | left to the build: no program reads them but the cases that hold them. |
| Which places a launch gives back beside the session's folder, where a refused folder holds them. | | left to the build: the proofer stands on the list, and reads it in `trail/phases/phase-2.md` under `## What this phase found`. |
| A statement of R1 to R4 outside the policy root that the searches did not print. | | left to the build: the proofer stands on it, and reads each in `trail/phases/phase-1.md` or `trail/phases/phase-2.md` under `## What this phase found`. |

## Phases

The build waits for the merge of #2107 and of the first part of #2201, and its first commit merges the release branch that holds both. Both phases are one pull request. In both the commands are, in `apps/desktop`, `pnpm run typecheck` and `pnpm run test <files>`, with each file that reads what the phase changes, `test/file-sizes.test.ts`, `test/layers.test.ts` and `test/citations.test.ts` among them, and at the repository's top `node scripts/documents-check.mjs`. The rows call them "the commands".

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | the session that proposes a release, or its number, works in a repository of its own, where git knows no stash and no commit but the one it judges. *Scope* 1 and 3, and 4 for both; H1, H2; R1, R2, R4; S1, S2, S6 to S13, S15 for what it works in | The commands, the files of the judgment, the proposal, the number, the settle's worktree, the role's text and the start of a `git` and a `claude` among them. On the real path: a case that makes the repository with the system's `git` from a clone that holds a stash, a branch nobody pushed and an earlier commit, and lists its objects. By the orchestrator, since it starts Claude Code, once after phase 2: `pnpm run role:run:release-number`, bounded at 20 minutes. Its stages are the app's build and start, the reads of git and GitHub, the making of the repository, the session and the removal. Outside the repository stand the account's usage limit and the model's rate, and GitHub's 5,000 requests an hour | ef270e176 |
| 2 | H1 | the system itself refuses that session's commands the main checkout's files, and those of every other folder Owlery keeps. *Scope* 2, and 4 for it; R3; S3 to S5, S14, S15 for the reads | The commands, the files of the role sessions' places and of the adapter's launch among them. On the real path: a case that runs `/usr/bin/sandbox-exec` with a profile written from the launch's own lists, over a command that reads the main checkout's ignored file and one that runs git in the session's folder. By the orchestrator, since it starts Claude Code: `pnpm run role:run:proposal`, bounded at 20 minutes, whose first case gains a session of the real adapter in a judgment's repository whose commands are let run, so the system alone answers. That session reads the main checkout's ignored file, asks the clone's git folder for the stash, and asks its own git for its history. Its stages are phase 1's, with three sessions in place of one, and the limits outside are phase 1's too | 3504d2e70 |

## Overlap with the release

Read on 2027-01-02. Each branch named here was ahead of the release branch then and not merged.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2107 | `apps/desktop/src/daemon/judgment-worktree.ts` and its cases, both prompts, the orchestrator's definition, and the two places of `docs/architecture.md` that R1 and R2 name | #2107 | This work changes what #2107 makes |
| #2201, its first part | `apps/desktop/src/daemon/worktree-starts.ts`, `apps/desktop/src/daemon/claude-program.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/adapters/adapter.ts` and the two rules of `docs/architecture.md` that R4 names | #2201 | *Scope* item 3 gives a judgment's repository what #2201 gives a linked worktree |
| #2163, phases 8 and 9 of the same record | `apps/desktop/src/daemon/daemon-role-sessions.ts`, where phase 9 gives a session's git its environment. What it gives is for a crafter's session | either | The lines differ. A judgment writes no commit |
| #2086, phases 3 to 6 of the same record | `apps/desktop/src/daemon/git-hooks.ts` and `apps/desktop/src/daemon/role-grants.ts`, and *Agent adapters* of `docs/architecture.md` | either | Phase 3 changes the start of a push, and phase 4 what a crafter's commands are refused. This work changes neither |
| #2099 | `apps/desktop/src/daemon/adapters/claude.ts`, where the login shell's answer names `claude`. No branch of it stood | either | This work changes what the adapter does with the file, and not how it is found |
| #2192, #2226 and #2237 | `docs/architecture.md` and its Korean edition, in other paragraphs | either | Git merges them, or the later one keeps both |

#2075 and #2088 of the same record and #2224 meet no file and no rule of this work: they change what the window shows, the text of a pull request and how the suite waits for the machine.

## Operational impact

- A judgment's folder takes the disk of one checkout and of one commit's compressed files until its session ends, and a large repository waits some seconds longer for it. `git worktree list` no longer names it.
- A judgment reads a file that a filter of git's changes as the commit holds it, such as the pointer of a large-file store or an encrypted file.
- No migration, no environment variable and no dependency. A daemon of an earlier build that starts after this one was killed during a judgment leaves the judgment's folder standing, and a later daemon of this build removes it.
- Neither phase changes `apps/desktop/src/renderer`.
- The work carries no version move: the release's settle does.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2027-01-02 | Is a main checkout that is the home folder, or one above it, left out? No. Round 1's fix pass refuses it whole, and `frame/design.md` S4 holds it | Commands of the session ran under `/usr/bin/sandbox-exec` with the home refused and the session's own folder, its names of programs, the role bundle and the shell snapshots given back. Claude Code's temporary folder stands outside the home | #2247, *Done when* 1; `docs/roadmap.md` *How a finding becomes an issue* |
| 2027-01-02 | What becomes of the settler's and the work item's sessions, which reach the same things? #2286 holds them | They need the clone's git folder for their commits, so this work's repository of its own does not fit them as it is | `frame/design.md`, what is out of scope |
| 2027-01-02 | Which prefix the pull request's title takes: `fix:`. What the agent that judges a release wrote could tell of what the person never published | #2247; the changelog | the plugin's `skills/commit-pr-convention/SKILL.md` |
| 2027-01-02 | Is each refused place written in another form where its path holds `*`, `?`, `[` or `]`, as with a `?` for each such letter? No. The entries stay the paths they are, and `apps/desktop/test/launch-sandbox.ts`, which had read them as patterns alone, reads them as Claude Code's sandbox does | The published source reads such an entry also as the name it spells where that stands (`path-entries.ts#literalReadings`, from version 0.0.79 on), for what is refused and for what is given back. Under the profiles that source wrote for a judgment's launch in checkouts named `[일] 앱`, `a*b`, `what?`, `[a]?*`, `x]y`, `[z-a] x`, `a{b}` and `back\slash`, 49 commands ran: with no sandbox at least 28 of them read an ignored file or an earlier commit of the main checkout, and under it none did, while the session's own git and files were read. A `?` refuses the neighbours too and closes nothing more | #2247, *Done when* 1; the core, *The rule a mechanism is kept against* |
