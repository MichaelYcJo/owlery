# Design: the release session reads only what is published

The tree as read at `95d9fbd42`. This work stands on #2107, whose branch `fix/2107-a-release-is-proposed-where-no-secret-stands` that commit does not hold, and on the first part of #2201, whose branch is `fix/2201-no-program-of-a-worktree-starts-unread`. Both were read on 2027-01-02, and each statement below about the base means the tree with both of them merged.

## Scope

A *judgment* below is a session of the orchestrator that belongs to no work item: the proposal of a release, and the proposal of a release's number at its close. Since #2107 it works in a linked worktree of the person's clone. A linked worktree shares the clone's git folder, and git there needs that folder to run. That is why it reads each stash and each commit (`frame/grounding.md` F1), and why no refusal of reads can close it (F3). So this work changes what the session works in.

In:

1. **A judgment works in a git repository of its own, which holds the one commit that the main checkout stands at** (S1, S2, S6 to S11, S13; H1). It shares nothing with the clone. The making of such a repository is a subject of its own, `apps/desktop/src/daemon/commit-repository.ts`. When it is made and when it goes stays with `apps/desktop/src/daemon/judgment-worktree.ts`.
2. **A judgment's commands read nothing in the folders Owlery keeps, but in the session's own folder and in what a session's start needs** (S3 to S5). The folders Owlery keeps are, when the session starts, each repository's main checkout, the folder of worktrees and each work item's worktree. The git folder of the judged repository is refused too where it stands outside them. What the start needs is the role bundle's folder, the folder of program names that #2201 puts first on the session's `PATH`, and the shell snapshots, which the launch gives back at the base. Which places these are is a judgment in a module of its own, `apps/desktop/src/daemon/unread-checkouts.ts`, and `apps/desktop/src/daemon/daemon-role-sessions.ts` asks it.
3. **The `git` that Owlery starts for a judgment's repository, and the `claude` of its session, are the ones the main checkout picks** (S12). #2201 gives a linked worktree this, and a repository of its own would lose it.
4. **The prompt, the orchestrator's definition and the policy say what the session works in and what it can read** (S15; H2).

Out:

- **The settler's session.** It also belongs to no work item, and what it writes goes to GitHub. Its work is to read the release's commits, so its git needs the clone's git folder, and a stash stays readable there whatever the sandbox refuses. It is the closest of the other places with this cause, and F8 lists them all.
- **The sessions of a work item.** Each works in a linked worktree too, and its commands can need what a setup linked from the main checkout.
- **Which commit is judged.** #2107 chose the main checkout's. Its files are read whether or not the commit was pushed, and the policy says so (S15).
- **A linked worktree that a person made in a folder Owlery does not keep.** Claude Code asks before a command reads there, and the daemon refuses, as at the base.

### What the daemon could do beyond the issue

- **A repository of its own for the settler**, which holds the release's commits and no stash. It costs a fetch of the span since the last release, and a second way for the daemon to take the settler's commit back into the clone.
- **A judgment with no command at all.** Its prompt already tells it to run none. It costs a grant that tells a judgment from the orchestrator's other sessions, and a run of Claude Code to see whether it still offers its search tools without the one that runs commands. F9 says why this work does not take it.
- **Judging the release branch's own documents for a number**, at the tip the daemon has fetched. It costs one argument of the making, and it changes which rules a release is numbered by.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "A command of that session cannot read the main checkout's files" | The main checkout is the person's home folder or a folder above it, as in a repository of their settings files | A command that reads a file there asks, and the daemon refuses it. The sandbox refuses its `.env` files and the credential places alone. Shown by `apps/desktop/src/daemon/role-grants.ts`, "the orchestrator at a judgment", whose grant reads `runs: false`, and by `apps/desktop/src/daemon/credential-places.ts`, "those whose refusal would stop a session's commands" | The same for the files. The stashes and the other commits are closed: the session's repository holds none, and the git folder below the home is refused | The policy leaves the home readable because the programs and settings a command needs stand there: git stops at a `~/.gitconfig` it cannot read | A refusal of each file of the home that is the repository's or that git ignores there, which is a list that is never whole | `chosen`: the files there are kept by the daemon's refusal of each command that asks, and refusing the home folder whole would stop every command of the session. `changelog.md` names the case |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 No stash and no other commit | Given a clone with a stash that holds an ignored file, a branch nobody pushed, a tag, and an earlier commit that held a file the current one does not / When a judgment runs / Then its repository holds one commit, the one the main checkout's `HEAD` names, with that commit's own trees and files and no other object. It names no remote and no other object store | A case of the daemon that lists every object of the repository. The run of phase 1 with Claude Code |
| S2 The files | Given a main checkout with a changed file, a file git ignores and one git does not know / When a judgment runs / Then the session's folder holds the commit's files as the commit holds them, and git names nothing changed, ignored or unknown there | A case of the daemon |
| S3 The main checkout is refused by the system | Given S1's clone, and a command of the judgment that is let run / When it reads a file of the main checkout by its full path, by `..` or through a link the commit holds, or has git read the clone's git folder, which may stand outside the checkout / Then the system refuses the read | Cases on the places the launch is given. A case that runs `/usr/bin/sandbox-exec` with a profile written from the launch's own lists. The run of phase 2 with Claude Code |
| S4 The other folders | Given other repositories and work items in Owlery / When a command of the judgment reads in one of their folders / Then the system refuses it | The same cases |
| S5 What stays readable | Given S3's refusals / When a command of the judgment runs git in the session's folder, reads a file there, or reads the role bundle / Then it gets what it asks, also where the session's folder or the bundle stands below a refused folder | The same cases |
| S6 It ends | Given a judgment that answers, fails, is stopped, is withdrawn while its repository is made, or loses its daemon / When no process of its session runs any more / Then its folder is gone once the daemon has closed in order, and after a kill once the next daemon that keeps the same folder of worktrees has started, also where the repository was removed from Owlery meanwhile. That daemon takes no folder it made itself. A removal that fails is named in the log and tried at the next start | Cases of the daemon |
| S7 It cannot be made | Given a checkout with no commit, or a full disk / When a judgment is due / Then no session starts and nothing of the folder stays. A proposal answers the window with the reason, and a release keeps its planned number with the reason | Cases of the daemon |
| S8 The clone stays as it is | Given S1's clone / When a judgment is made, runs and ends / Then the clone's refs, index, stashes and list of worktrees are what they were, and the main checkout's files too. A clone that leaves out objects by a filter gains those of the commit | Cases of the daemon |
| S9 Nothing of the repository's or the person's runs | Given a `post-checkout` hook of the repository, one that the person's git puts into or names for every repository, and a filter that the commit's `.gitattributes` names / When the judgment's repository is made / Then none of them runs, and a file the filter would change stands as the commit holds it | A case of the daemon |
| S10 Kinds of clone | Given a main checkout of a shallow clone, of a repository of SHA-256, of a repository whose git folder stands elsewhere, of a submodule, or of a repository that hides its refs or a person whose git allows no transport between folders / When a judgment is due / Then S1 and S2 hold | Cases of the daemon |
| S11 A clone that leaves out objects by a filter | Given such a clone, with a sparse checkout that leaves out files / When a judgment is due / Then git fetches what the commit lacks from the remote, and S2 holds for every file of the commit. Where the remote does not answer, S7 holds | A case of the daemon |
| S12 A version manager's shim | Given a `git` or a `claude` on `PATH` that picks its program by the folder it starts in, and refuses a folder it does not know / When a judgment's repository is made and read and its session starts / Then the main checkout's pick runs each time | Cases of the daemon and of the adapter with a stand-in shim |
| S13 The checkout moves meanwhile | Given a commit or a switch in the main checkout while the repository is made / When the session starts / Then its repository holds one commit that `HEAD` named during the making, whole | A case of the daemon |
| S14 Other sessions | Given a session of a work item or the settler's / When it starts / Then the places its commands write in, are refused and may read are those of the base | The cases of the base |
| S15 The documents | Given a person who reads the policy / Then it says that the session works in a repository of its own, that the one commit it reads is the main checkout's, pushed or not, and which reads of its commands the system refuses | The phase's reading of both editions, and `node scripts/documents-check.mjs` |

## User flow

The work changes no flow a user follows: the dialog, its answer and a release's close keep their steps.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A judgment's repository is the folder `<Owlery's folder of worktrees>/<the repository's folder name>/.owlery-judgment-<8 hexadecimal digits>`, with its git folder as `.git` inside it and its `HEAD` detached at the one commit. A folder at such a place whose name holds exactly those digits is Owlery's to remove, with all it holds, and a link there is not followed. Git's list of the clone's worktrees does not name it. An earlier build leaves it standing. No published release made a linked worktree of that name (F10). One that an unpublished build left loses its folder, and git's list keeps its entry until the person runs `git worktree remove --force --force` on it | The daemon at its next start. A person who finds the folder. Phase 2, which refuses the clone's git folder because the session has its own |
| H2 | The prompt of a proposal goes on opening with the words "The proposal of a release of the repository checked out at ", then the session's folder between backticks. The rest of that first line, in both prompts, says that the folder is a repository made for the session that holds the main checkout's one commit | `apps/desktop/test/fixtures/sample-cli.sh`, which knows a proposal by those words. The session |

## Rule changes

| Rule | Document |
|---|---|
| The orchestrator's judgment for a repository works in a git repository of its own that holds the main checkout's one commit, pushed or not, and shares nothing with the clone | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가* |
| The commands of that session read nothing in the folders Owlery keeps, nor in the clone's git folder, but in its own folder and in what its start needs | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| A `git` that Owlery starts for a judgment's repository, and the `claude` of its session, are the main checkout's pick, as for a linked worktree | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |

## Statements of a rewritten fact

The searches ran on 2027-01-02. `$R` is `origin/fix/2107-a-release-is-proposed-where-no-secret-stands`, and `$P` is `origin/fix/2201-no-program-of-a-worktree-starts-unread`.

### R1 what a judgment works in

*Scope* item 1, H1, H2.

```
git grep -n -i -E "worktree made for (it|the session)|worktree that was made for the session|worktree of its main checkout's commit|worktree Owlery made of|worktree of its own made from|worktree the daemon makes for it|made for the session alone|read in its place that worktree's|names the worktree you work in|git (makes|cannot make) (its|the|no) worktree|worktree git cannot make|the daemon made for it for a session|따로 만든 워크트리|워크트리를 하나 만들고|워크트리를 만들지 못" "$R" -- docs apps/desktop
git grep -n -i -E "judgment-worktree|judgments?'s? worktree|worktrees? of (each judgment|the orchestrator's judgments)|worktree of its own at the main" "$R" -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "A window's ask has the orchestrator propose a release's planned number" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "The session is the one a window's ask starts", with the two later places of that paragraph on the worktree's making | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the same places | `rewritten` |
| `docs/architecture.md` *Agent adapters* "The orchestrator's session for a release's proposal or number belongs to no work item" | `rewritten` |
| `docs/architecture.ko.md` *에이전트 어댑터*, the same sentence | `rewritten` |
| `apps/desktop/role-bundle/agents/orchestrator.md` "its first line names a worktree Owlery made", "read in its place that worktree's `CLAUDE.md`", "Your prompt names the worktree you work in" and "read in that worktree" | `rewritten` |
| `apps/desktop/src/daemon/judgment-worktree.ts`, its head comment and the comments of its units | `rewritten` |
| `apps/desktop/src/daemon/session-worktrees.ts` "a settle's (`release-settle-worktree.ts`) and a judgment's (`judgment-worktree.ts`)" | `rewritten` |
| `apps/desktop/src/daemon/daemon-release-number.ts`, its head comment, "or git makes no worktree" and "where git makes no worktree or the role sessions refuse the session" | `rewritten` |
| `apps/desktop/src/daemon/daemon-release-proposal.ts`, its head comment | `rewritten` |
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "Begins a headless session of the role", "as one of no work item runs in the worktree made for it", "`beginForRepository` in a worktree made for it" and the comment of `HeadlessSession.over` | `rewritten`, since a settler's session still gets a worktree and a judgment's a repository |
| `apps/desktop/src/daemon/release-number.ts` and `apps/desktop/src/daemon/release-proposal.ts`, the prompt's first line and the comment on it | `rewritten` |
| `apps/desktop/src/daemon/release-number.ts` and `apps/desktop/src/daemon/release-proposal.ts` "read the repository's documents in that checkout" | `stands`, since the first line names the folder |
| `apps/desktop/src/shared/protocol-sessions.ts` "or in a worktree the daemon made for it for a session" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts` "So do the worktrees of the orchestrator's judgments" and "The worktree of each judgment for a repository goes" | `rewritten` |
| `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-proposal.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`, the sentences each holds of those texts | `rewritten` |
| `apps/desktop/test/role-session-proposal.test.ts`, `apps/desktop/test/role-session-release-number.test.ts` and `apps/desktop/test/role-session-judged.ts`, their head comments and their reads of git's list of worktrees | `rewritten` |
| `apps/desktop/src/daemon/worktrees.ts` "Git makes the worktree" and `apps/desktop/test/ready-worktree-ports.test.ts` "git makes the worktree" | `stands`, since both speak of a work item's worktree |
| `apps/desktop/src/daemon/daemon-parts.ts` and `apps/desktop/src/daemon/daemon-wiring-sessions.ts`, the import of `judgment-worktree.ts` | `stands`, since the file and its class keep their names |

### R2 what git in a judgment's folder reads

*Scope* item 1.

```
git grep -n -i -E "Git's store is the repository's own|git의 저장 공간은 저장소의 것" "$R" -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "Git's store is the repository's own, so a command there can still read its other commits" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "다만 git의 저장 공간은 저장소의 것이므로" | `rewritten` |

### R3 which reads a judgment's commands are refused

*Scope* item 2.

```
git grep -n -E "folders Owlery keeps when the session starts|does not read the main checkout's .\.env. either|in a folder Owlery keeps, such as the main checkout|no .\.env. file under the home, in a|Owlery가 가진 폴더" "$R" -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "so it does not read the main checkout's `.env` either" | `rewritten`: that session is refused the folder whole |
| `docs/architecture.ko.md` *에이전트 어댑터*, the same sentence | `rewritten` |
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "no `.env` file under the home, in a" | `rewritten`, with the judgment's refusals beside it |
| `docs/architecture.md` *Agent adapters* "Every role's commands are also refused each read of a `.env` file", and its Korean edition | `stands`, since it still holds for every role |
| `apps/desktop/src/daemon/adapters/claude-roles.ts` "in a folder Owlery keeps, such as the main checkout", and `apps/desktop/test/claude-roles.test.ts`, which holds it | `stands`: the head is one text for the orchestrator's every judgment, and what it says of `.env` files stays true |

### R4 which folders' programs are the main checkout's pick

*Scope* item 3.

```
git grep -n -E "in no linked worktree|that Owlery starts for a linked worktree starts in the repository's main checkout|of a role session starts in a linked worktree only" "$P" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "A `git` or a `gh` that Owlery starts for a linked worktree starts in the repository's main checkout" and "The `claude` of a role session starts in a linked worktree only as a file", and their Korean editions | `rewritten`, with the judgment's repository beside the linked worktree |
| `apps/desktop/src/daemon/worktree-starts.ts` "For a folder in no linked worktree" | `rewritten` |
| `apps/desktop/src/daemon/claude-program.ts` "A session in no linked worktree starts the file itself" and "or null where `cwd` stands in no linked worktree" | `rewritten` |
| `apps/desktop/test/claude-program.test.ts` "starts with no look where the session stands in no linked worktree" | `stands`, for a folder that is no judgment's |
| `apps/desktop/src/daemon/git-hooks.ts` "itself where it leads into no linked worktree" and `apps/desktop/test/role-shims.test.ts` "started in no linked worktree" | `stands`, since both speak of a file on `PATH` or of a run's reading |
| `apps/desktop/src/daemon/worktree-archive.ts`, `apps/desktop/src/daemon/worktree-loss.ts` and `apps/desktop/test/worktree-loss.test.ts` | `stands`, since they speak of git's list for an archive or a deletion |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| A judgment as a kind of Owlery's linked worktrees, with its lock's reason | `apps/desktop/src/daemon/judgment-worktree.ts#JUDGMENT` | The name's start stays in that file by H1. The reason can go, since no lock of git's stands on the folder. The settle keeps `apps/desktop/src/daemon/session-worktrees.ts` |
| The wait of a making for the start's look at what an earlier daemon left | `apps/desktop/src/daemon/judgment-worktree.ts#looked` | S6 holds what it was for: no daemon takes a folder it made itself. The look reads folder names and asks git nothing, so a git that does not answer holds up nothing |
| The assertions on git's lock and git's list, and the four other worktrees that the look leaves by their reason or their place | `apps/desktop/test/judgment-worktree.test.ts`, the cases "holds the files of the main checkout's commit alone" and "is removed at the next daemon's start" | The same two cases hold H1's name and place, and that a folder of another name or at another place stays. The settle's case "lists the settle's worktrees a daemon left" holds the lock's reason for the settle |
| The case "begins for one repository while git does not answer the start's look in another" | `apps/desktop/test/judgment-worktree.test.ts` | The look starts no git. The case "is not taken for an earlier daemon's" stays, for S6 |
| The case "is removed also where the daemon's close ends its reads while the removal reads the configuration for the hooks it turns off" | `apps/desktop/test/judgment-worktree.test.ts` | `apps/desktop/test/release-settle-worktree.test.ts` takes the case for the settle's worktree, whose removal still runs through `apps/desktop/src/daemon/session-worktrees.ts` |

Framed 2027-01-02 by framer, before the build.
