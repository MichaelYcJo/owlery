# Review round 2: 1798872483-the-release-session-reads-only-what-is-published

```aicd
target: 3240fe0e4, fixes 170c595ce..75b2741e3
```

## Findings

### 1. No case fails where the daemon hands a judgment no git folder of the other repositories

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-role-sessions.ts:468`, `apps/desktop/test/unread-checkouts.test.ts:73`, `apps/desktop/test/unread-checkouts.test.ts:113`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts` with the first pair of the Probes row, over `unread-checkouts` and `judgment-worktree`: the mutant survived
regression: round-1#2
recurs: round-1#2
```

Why it matters: `RoleSessionsSubject.commandsOf` now parts Owlery's folders into two lists of the same type, `checkouts` and `others`, and `checkoutReads` asks git for the git folder of the first list alone. `frame/design.md` S4 says that the git folder of each repository is refused where it stands apart, and the code does so. The case that holds it calls `checkoutReads` itself, so nothing holds which list the daemon puts a repository in. With each checkout handed over as one of `others`, the launch refuses every checkout and no git folder that stands apart, finding 2 of round 1 is back for such a repository, and both files stay green. The fix made the two lists, so the gap is the fix's and no phase's.

The case "are refused by the system in the main checkout" takes the daemon's whole way already, so one more repository's state in it is enough. Run in the clone: the file passes with it, and the break above is red at the added command. The fix assumes nothing of the system beyond what the case assumes now.

```ts
// apps/desktop/test/unread-checkouts.test.ts, after the line that writes `loose.txt` into `settings`:
    // Its git folder stands apart from it, and holds a stash.
    const apart = join(base, "settings.git");
    git(settings, "init", "--quiet", "--separate-git-dir", apart);
    git(settings, "stash", "push", "--quiet", "--all", "--", "loose.txt");
    writeFileSync(join(settings, "loose.txt"), `${SECRET}\n`);

// and as the last of the refused commands, after the one that shows `HEAD~1:gone.txt`:
      `${gitOf} --git-dir='${apart}' show 'stash@{0}^3:loose.txt'`,
```

```aicd
closes: round-2#1
verdict: fixed 5528463da
answer: The record's lines stand in the case "are refused by the system in the main checkout". With each checkout handed over as one of `others` it is red at the added command, and it passes as the code is. The change is in the test alone.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a daemon that starts beside another leaves the judgment's folder, and the session goes on `working` (round 1's probe of two daemons, run again). The lock is taken before anything stands in the folder and is given up after its removal. What the replaced set `own` and the look by name handled is listed in the close, and each item has its case. No child of the daemon inherits the lock, neither a process it starts nor a terminal, so a session that outlives a killed daemon keeps no folder from the next start. A folder that is renamed while it is held stays held. Three processes that did nothing but look, beside one that made 2,626 folders, took no folder from it once it held a file.

What the same run showed beside that, and why it is no finding: in 60 of the 2,626 makings `makeHeld` gave a folder that was already gone. macOS opens the folder and takes the lock in two steps, and a look can lock, remove and let go of the still empty folder between them. `makeCommitRepository` then makes the folder again with no lock on it. It takes looks that never pause to meet this. A person would need a second daemon's one look in the same fraction of a millisecond, and then a third daemon's start while the agent still works. No case can open that window. One line would close it where the file is next changed: after the lock, go on to another name where `fstatSync(descriptor).nlink` is 0 or the inode is not the one at the path.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/unread-checkouts.ts:44` asks git for the folder of each kept checkout and refuses it. Round 1's probe "others" ran again: the stash of a repository that is the home and of one with its git folder apart is "not a git repository", where round 1 printed the word. The judged checkout as the home is refused its files by its full path, in capitals, through `/System/Volumes/Data` and through a link, its stash by `--git-dir`, and the session's own file is read. The case the frame left out is gone with it. Finding 1 is the wiring of this fix and not its result.

```aicd
confirms: round-1#3
```
What holds: the two searches of its `evidence:` print round 1's record and nothing else. The changelog's title and first paragraph name what the person keeps in Owlery, and both editions say of the session's `git` that the next one on `PATH` is taken.

```aicd
confirms: round-1#4
```
What holds: `apps/desktop/test/judgment-worktree.test.ts` "is made by the git of the environment" is red where the making is given the daemon's own environment, the break that survived in round 1.

What matched: the changelog says plainly what the agent no longer reads: each kept repository, each one's git folder, each work item's worktree, the home where it is such a repository, and the history. It says too what is still read: a folder nobody keeps in Owlery, a lender of a `--shared` clone, a repository added meanwhile, and the top of the disk but for its git folder.

What matched: nothing stays readable through another spelling of a kept folder. A checkout given as `/System/Volumes/Data/...` would be refused by a name the system does not match, and its files read. No such path reaches the list, since git names the checkout Owlery keeps, and it names the one without that prefix (run).

What matched: what the home's refusal breaks is outside what the session does. Claude Code, its login and its settings are read by its own process, which the sandbox does not hold. The shell's snapshots, the bundle, the names of programs and the session's folder are given back. A program folder of the home on `PATH` is passed over, and the daemon asks for `git` with those folders left out (`apps/desktop/src/daemon/session-path.ts:87`).

What matched: the merge. The import line of `git-hooks.ts` holds the names of both parents, and each of them is used. In both editions of `docs/architecture.md` each sentence that differs from one parent is the other parent's. `pull-request-push.ts` and `hook-stands.ts` are entered with a work item's worktree alone, from `pull-request-send.ts`, and a judgment's repository belongs to no work item, so `ownAt` and `apartAt` never meet one. Were `ownAt` given one, it would name the folder itself, which has no remote. What #2292 says of a linked worktree stays true, and so does what this work says of a repository that is none.

Judged from `case-candidates.mjs --new origin/release/next`:

- `paired`, `release-number.test.ts:97` and `release-proposal.test.ts:111`: both stand, as in round 1. Each holds the text of another prompt.
- `unasserted`, `commit-repository.test.ts:194`: it stands. Its assertions are in `holdsOnly`.
- `unasserted`, `judgment-worktree.test.ts:235`: it stands. Its assertion is the wait `gone`, which fails where the second daemon leaves the folder, and no other case holds that a failed removal gives the lock up.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` still holds the life of role sessions; the fix adds one list to what it hands `unread-checkouts.ts`.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` is still the Claude adapter alone; the fix does not touch it.

Cases that drive another program:

- `apps/desktop/test/held-folder.test.ts` "is another process's until that one was killed": the first read, at line 65, stands on the holder's lock, shown reached by the wait at line 64 for the file the holder writes after it; the read at line 68 stands on the holder's end, shown reached by `untilGone` at line 67.
- `apps/desktop/test/judgment-worktree.test.ts` "stays while the daemon that made it works in it": the reads of both folders stand on the end of the second daemon's look, shown reached by its awaited close at line 228; the last read stands on the awaited close at line 231.
- `apps/desktop/test/judgment-worktree.test.ts` "is held no more once its removal failed": the second start stands on the failed removal, shown reached by the wait at line 242 for its line in the log; the folder's end is waited for at line 247.
- `apps/desktop/test/judgment-worktree.test.ts` "is made by the git of the environment": the read stands on the end of the making, shown reached by the awaited `judge`; the folder's removal is waited for at line 260.
- `apps/desktop/test/role-session-proposal.test.ts` "reads the files of the main checkout's commit": the added command and its marker stand on the second session's end, shown reached by the wait at line 181.
- none in `apps/desktop/test/unread-checkouts.test.ts`: the changed cases run each command and each git to its end

## Nits

| What differs | Location |
|---|---|
| The row's failure scenario says "A program that stands in such a folder does not start in a command of the session". The changelog and the policy now say it of a script alone, since a compiled program there starts by its full path. | `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/frame/plan.md` *Alternatives considered* |
| The same sentence, "a program there does not start", which the close of round 1's finding 2 names and leaves. | `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/trail/phases/phase-2.md` *Gaps of the frame filled* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Claude Code itself with the home refused: that its shell starts there, and what it writes into the sandbox from the lists | `gaps.md` row 6 | the orchestrator, with `pnpm run role:run:proposal` |
| `grep` and `find` in a command of that session, where Claude Code's snapshot has them started from its own file below the home. The run asks for neither, and the prompt of a judgment asks for no command | `apps/desktop/test/role-session-proposal.test.ts` | nobody in this run; the orchestrator, where it wants the answer |
| A real session's judgment of a number and of a proposal | `gaps.md` rows 2, 3 and 5 | the orchestrator, with its two runs |
| A folder of worktrees on a disk that takes no lock. Read, and held by the build with the system's code alone | `apps/desktop/src/daemon/held-folder.ts:38` | nobody in this run |
| The whole suite, the lint and the typecheck, labelled `unverified` by the build, and honestly so | `gaps.md` rows 1 and 4 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts test/test_tmp_two.test.ts` in `<clone>/apps/desktop`: round 1's two daemons, "spellings" and "others", with the new arguments of `checkoutReads` | two daemons: the folder stands, its session `working`. "others": both stashes refused, exit 128. "spellings": as in round 1, each read refused but after a `mv`, which the launch lets no command of a judgment make there |
| The same file, "home and firmlink": the judged checkout is the home, given as it is, in capitals and by the firmlink, with six commands each; another kept checkout given by the firmlink | the first five commands refused, the session's own file read, in all three. The other checkout's file is read, and git names its top without the prefix |
| `node scripts/test-in-electron.mjs test/test_tmp_lock.test.ts`, "race": three processes that lock, remove and let go of every folder they see, beside `makeHeld` for 10 s | 6,416 names, 2,626 folders held, none taken while held, 60 already gone as they were given |
| The same file, "inherit", and a script under the app's own runtime: a lock, a process and a terminal started in the folder, a rename, then the release | held meanwhile and under the other name; free at the release with both children alive |
| `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts` with four pairs: `checkoutReads(cwd, home, checkouts, others,` to `checkoutReads(cwd, home, [], [...others, ...checkouts],` and to `checkoutReads(cwd, home, checkouts, [],`; `envReads(home, [...others, ...checkouts],` to `envReads(home, others,` and to `envReads(home, checkouts,`; over `unread-checkouts` and `judgment-worktree` | the first SURVIVED. The second red at "are refused by the system in the main checkout", the third at "is a repository of its own that holds". The fourth SURVIVED here |
| The first and the fourth of them again, over `unread-checkouts` with finding 1's lines and `daemon-role-sessions` | the files pass as they are. The first red at the added command, the fourth at "gives each role's session the places its commands write and are refused" |
| `agentic mutate apps/desktop/src/daemon/judgment-worktree.ts`, `{ env: judged.env, ended: judged.ended }` to `{ env: process.env as Record<string, string>, ended: judged.ended }`, over `judgment-worktree` | red at "is made by the git of the environment the judgment is given" |
| The two `git grep` of round 1's finding 3 at the target | `trail/rounds/round-1.md` alone |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three candidates and two files, judged under *Confirmations* |
