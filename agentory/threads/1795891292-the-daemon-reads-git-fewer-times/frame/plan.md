# Implementation Plan: the daemon reads git fewer times

## Technical context

The tree as read at `d181e877`. `<probe>` is the folder `frame/design.md` *Grounding* names.

- **The read of the branches.** `apps/desktop/src/daemon/daemon.ts:4827-4837`, `#readCommits`, calls `#readBranch` (`:4855-4886`) for every open work item at once. `#readBranch` reads the count and the head (`:4862`), checks the rename (`:4864`), and reads the distance (`:4871`) through `worktrees.ts#baseDistance` (`apps/desktop/src/daemon/worktrees.ts:806-816`), which calls `#baseRef` (`:246-260`). `#readBranchNow` (`:4943-4952`), the creation (`:1112`) and the hold (`:1572`) call `#readBranch` for one work item. The counts live in `#commitCounts` and `#aheadCounts` (`:560-562`), and what a head holds in `#branches`.
- **The read of where a worktree stands.** `worktrees.ts#whyNoCommit` (`:1179-1191`) starts `#underWay`'s `rev-parse --git-path` (`:1036-1041`) and a `symbolic-ref --quiet HEAD`. `#worktreeHead` (`:1255-1257`) and `#commitNamed` (`:1260-1266`) start one process each. The chain's start reads them at `daemon.ts:3700` and `:3713`, its stages at `:3784` and `:3787`, and `#chainBase` (`:3864-3868`) reads the base's commit. `chain-command.ts#here` (`:177-191`) and `#migrate` (`:747-761`) read the branch's short name themselves first.
- **The base.** `chain.ts#baseOf` (`:325-330`) and `#whyNoBase` (`:340-344`) take the worktree and call `commitNamed`, `baseRef`, `sharedCommit` and `holdsCommit` of `worktrees.ts`. `chain-command.ts#baseHere` (`:203-226`) asks the same of the name it is given before it calls both.
- **The bases of a repository.** `worktrees.ts#basesOf` (`:462-501`) starts its four processes in one `Promise.all`.
- **The cases.** `apps/desktop/test/worktrees.test.ts` (layer `process`) holds the cases of `newCommits` (`:781`), of what a branch holds since its base (`:817`, `baseDistance` at `:929-985`) and of what a chain reads of a worktree (`:1478`). `apps/desktop/test/daemon-run.ts#watchedGit` (`:110`) and `#heldGit` (`:137`) put a stand-in `git` first on `PATH`, and `apps/desktop/test/chain-run.ts#heldGit` (`:146`) does for the chain's files. No case counts processes by `GIT_TRACE2_EVENT` but `pr-check.test.ts:740`.

**The commands the phases name.** Each runs in `apps/desktop`, with the `ELECTRON_OVERRIDE_DIST_PATH` the orchestrator's spawn gives.

```
# <unit>: the suite `test:unit` names, a few files to a command
node scripts/test-in-electron.mjs <files>
# <app>: the suite `test:app` names, the built-app files
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
# <set>: each test file of the three layers that imports a module of src/daemon/, or a helper of test/ that does
{ git grep -l -E 'from "\.\./src/daemon/' -- 'test/*.test.ts'; git grep -l -E 'from "\./(built-app|chain-command-run|chain-run|daemon-run|interrupted-turn|repositories)"' -- 'test/*.test.ts'; } | sort -u | xargs grep -L '^// layer: app'
# the helpers that list holds, which a phase reads again where it adds one
git grep -l -E 'from "\.\./src/daemon/' -- 'test/*.ts' ':!test/*.test.ts'
# <built>: the built-app files, each of which runs the built daemon
git grep -l '^// layer: app' -- 'test/*.test.ts'
```

**What breaks in six months.** A change adds a field the poll reads for each work item, as one more command for each, and the read grows back toward four processes a work item with nothing failing. The case that counts the read's processes for a repository is what catches it. A second way: a release of git changes what `%(ahead-behind:…)` prints. The case of `worktrees.test.ts` that compares `readBranches` with `newCommits` and `baseDistance` in each state fails on the runner's git, which is newer than the owner's. A third: a person runs a git older than 2.41, and the read falls back at every poll. That costs what today costs, and the person sees the same counts.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One `for-each-ref` with `%(ahead-behind:…)` reads every open work item's branch of a repository, and a fallback reads the refs and asks each count with the commands of today | A git older than 2.41 refuses the atom, so the read starts the failed process and then the fallback at every poll. A branch name holding `)` would be read as another ref's name, and the design routes it to the fallback | Chosen. One process for a repository at each read on the owner's git and the runner's, no answer kept across reads, and every answer the one git gives today (`frame/design.md` *#200's exception, and why this design has none*) |
| #200's design: one `for-each-ref` of the refs, and the two counts kept beside the commit ids they were read at | A kept count outlives an object that left the repository, a fetch that deepens a shallow clone, and a `git replace` or a graft, and the window shows the last count where git gives another or refuses one | Rejected. It starts one process where nothing moved, as the chosen read does, and more where a head or a base moved. The exception it needed can be avoided (the same section) |
| Keep the four commands of each work item, and cut only what the cases start | A person's daemon starts four processes for each open work item every 3 s, and the chain's and the daemon's files keep that git in their time | Rejected. The premise that keeps the structure is that separate commands are what keep the answers exact. The probes of `frame/design.md` *Grounding* checked it: one process gives the same counts in every state they made, and a failure falls back to the same commands |
| Refs and counts in two processes always: the refs first, then the counts with atoms that name commit ids alone | Nothing a one-process read gets wrong, since no atom names a branch | Rejected as the first read: it starts two processes a repository at every poll where one answers. It is the chosen read's fallback on a git that takes the atom |
| Read git's version once for each daemon, and skip the one process on a git older than 2.41 | A person who upgrades git while the daemon runs keeps the fallback until a restart, and a second path needs a case of its own | Rejected. The failed process costs one process a poll on such a git, where the reads cost four a work item today |
| One `rev-parse` answers what is under way, the head, the branch in full and in short, and the base's commit, and a caller asks the commands of today where it fails | The merged command answers a state of the worktree otherwise than the separate ones did. The probes found two: strict `--abbrev-ref` against `symbolic-ref --short`, and a base name that names nothing, which fails the whole command | Chosen, with `--abbrev-ref=loose`, which printed what `--short` printed in each state probed, and with the fallback for every failure |
| #200's `standsAt` with `--symbolic-full-name HEAD` alone, and the branch's short name made by cutting `refs/heads/` | `here` would accept a worktree whose branch shares a tag's name, which it refuses today, and would name another branch where a remote of the branch's name has a `HEAD` | Rejected. Both are changes of the app. The first is named in *What the daemon could do beyond the issue* |
| Keep `whyNoCommit`, `worktreeHead` and `commitNamed` as separate processes at each caller | The chain starts four processes before each stage and the chain command five at each command, and the chain's cases keep that git in their time | Rejected. The premise is the same as the branches' and failed the same probes |
| Fold `rev-parse --show-toplevel` into `standsAt` in the chain command | `--git-path` prints a path relative to the folder git runs in, which is the person's folder and not the worktree's top, and a folder in no worktree must refuse with its own sentence | Rejected. `here` keeps its own `--show-toplevel`, and runs `standsAt` at the top |
| The base's answers kept for one stage or one command (`readsAt`) | A ref that moves within one stage gives the first answer to each later ask, where today the asks can disagree | Chosen. No answer outlives the step, so no store needs a bound |
| The base's answers kept across stages | The head moves at each stage's commit, so the answers need a store with a bound in the daemon's memory | Rejected, as #200's *Out, and why* rejected it for the records |
| The chain command's base read inside `standsAt` | A name given to `--base` that names nothing fails the one process, and the command then starts the four of today. `here` is shared by every command and does not read `--base` | Rejected. `readsAt` already makes the base's commit one process for a command |
| `basesOf` reads the checkout's branch from `%(HEAD)`, and keeps `config` and `remote` | Nothing the probes found: `%(HEAD)` marked the ref `symbolic-ref` named in each state | Chosen |
| Merge `basesOf`'s `config --get init.defaultBranch` and `remote` into one `config --get-regexp` | The parse has to rebuild what each command decides: the last of several values of a key, and remote names whose subsections hold dots. A wrong default base at a creation is a change a person sees | Rejected. One process of four, at a plan or a creation, and never on a poll |
| Leave `basesOf` as it is, as #200 judged | 475 plans and creations in #200's traced run of `daemon.test.ts` started four processes each | Rejected. #200's premise, that its four reads are of four stores, holds for `config` and `remote`, and not for `HEAD`, which `%(HEAD)` reads in the same pass over the refs |
| Make the chain command accept a branch that shares a tag's name now | It changes what the command refuses, which this issue does not ask | Rejected for this work, and named for an issue |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | The measurement before, then *Scope* items 1 and 2, and items 5 and 6 for those two reads | First, at `d181e877` and before any change, the rows *Before* of `frame/design.md` *The measurements* that the crafter reads: the chain's count with `test_tmp_chain_git.test.ts`, a traced run of each of `test/daemon.test.ts`, `test/daemon-work-items.test.ts`, `test/daemon-inbox.test.ts`, `test/daemon-word.test.ts` and `test/chain-command.test.ts` alone, and those four daemon files and `test/chain.test.ts`, `test/chain-judgments.test.ts`, `test/chain-gate.test.ts`, `test/chain-inspection.test.ts` and `test/chain-pull-request.test.ts` each alone. Then `<unit>` with every file `<set>` lists, and `<app>` with every file `<built>` lists, since the built app runs the daemon this phase changes. The parity probe of the branch read over `test/worktrees.test.ts` and the four daemon files, shown to fail with one sentence of the old reader changed. Each new case of `frame/design.md` *User scenarios & acceptance* on the branch read and on `basesOf`, seen red as its row states | `582d1d1d` |
| 2 | *Scope* items 3 and 4, and items 5 and 6 for those two reads | `<unit>` with every file `<set>` lists, and `<app>` with every file `<built>` lists. The parity probe of `standsAt` and of `readsAt` over `test/worktrees.test.ts`, `test/chain-command.test.ts` and the five chain files, shown to fail with one sentence of the old reader changed. Each new case of *User scenarios & acceptance* on where a worktree stands and on the base, seen red as its row states | `c7e907cf` |
| 3 | *Scope* item 7 | At the commit that closed phase 2, the rows *After* of *The measurements* that the crafter reads, by the same commands as phase 1's. `apps/desktop/measurements/daemon-git.md` and the rows of `apps/desktop/measurements/suite-times.md`, read by review against the runs' outputs, and W0 and W1 read from the orchestrator's reports, whose paths the spawn names. The phase changes no file a case reads: `scripts/suite-reads.mjs` names no file of `apps/desktop/measurements/` | `04bf116c` |

The orchestrator makes whole run W0 at `d181e877` before phase 1's first commit, and W1 at the commit that closed phase 2, each alone on the machine as `docs/testing.md` *How a run is measured* states, and hands phase 3 their reports. W1 is not the broad gate: the gate runs the documents' leg and the typecheck beside the suite, and keeps no time for each file.

## Overlap with the release

The spawn names no other open work item of the release. On 2026-11-29 the release branch stood at `0805e8de`, whose one other work item is #200's, merged and not yet settled, and `gh pr list --state open` listed no pull request (executed). #200's frame gives this issue its daemon reads, and this work edits no file of #200's work item. Issue #379 has no work item: its answer reads this work's W1 (`frame/design.md` *Issue #379*). None meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| none | | | |

## Operational impact

- **The daemon starts fewer git processes** for the read of the work items' branches, for the read of where a worktree stands, and for the base a chain reads. No setting, no stored file and no message of the protocol changes, and a daemon of this release reads a run folder an earlier one wrote as before. A person sees the same counts and the same refusals.
- **The one-process read of the branches needs git 2.41 or later.** An older git falls back to the commands of today at each read, with one failed process more. No new dependency and no environment variable.
- This work item does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-11-29 | The read keeps the design's one process where an open work item's branch is gone, and its fallback, rather than the two-process read *Alternatives considered* rejects. While a branch is gone a read of that repository costs the failed process, one `for-each-ref` and up to two `rev-list` for each work item, which is what today's read starts, so no read costs more than it does at `d181e877`, and every read where nothing is gone starts one process. No issue is filed | `trail/phases/phase-1.md` *The frame, judged before the build*; the counts of today in *Grounding* | `frame/design.md` *Scope* item 1; skills/core/SKILL.md *Asking a person is the most expensive step* |
