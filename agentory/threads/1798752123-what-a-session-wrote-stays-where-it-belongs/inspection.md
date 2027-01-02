# Inspection: 1798752123-what-a-session-wrote-stays-where-it-belongs

The tables are the audit of phase 7 (#2107) over the merges of `release/next`. Phases 1 and 2 (#2201) were audited by the first two blocks below and merged as #2287. `D` stands for `apps/desktop/src/daemon`, and `T <file>` for `node scripts/test-in-electron.mjs test/<file> --bail 1`. Each command ran in `apps/desktop` of a clone of the repository at 9c1190da2, and the one over `D/daemon.ts` again at 87b25bb56, since the merge 14a2e6516 changed that file. That merge changed no other file these claims name. It changed the launcher `scripts/test-in-electron.mjs`, which now tells a gate how long it waited, and the run at 87b25bb56 went through it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A making waits for its own repository's look, so the look takes no worktree of this daemon's | `trail/rounds/round-21.md` finding 1 | `agentic mutate D/judgment-worktree.ts --replace '    await this.looked.get(repo);' '' --tests "T judgment-worktree.test.ts"` | holds: red in "is not taken for an earlier daemon's" |
| The worktree stands until the session's process has ended | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `await Promise.race([session.over, this.closed]);` to nothing | holds: red in the file's first case, where `--bail` ended the run |
| The daemon's close has the run stopped before the removal | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `if (this.closing.signal.aborted) await session.run?.stop();` to nothing | holds: red in "is gone once the daemon has closed" |
| No session begins where the judgment is not owed any more once the worktree stands | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `if (judged.owed?.() === false) return null;` to nothing | holds: red in "goes once the session failed" |
| The removal runs no hook, so it starts also where the close ends its reads | `trail/rounds/round-21.md` finding 2, `gaps.md` row 8 | `agentic mutate D/session-worktrees.ts --replace ', env, hooks: "none" })(repo' ', env })(repo' --tests "T judgment-worktree.test.ts"` | holds: red in "is removed also where the daemon's close ends its reads" |
| A left worktree is known by its lock's reason too | `trail/phases/phase-7.md`, the survivor made red | the same file and cases, `lockReason === kind.reason && ` to nothing | holds: red in "is removed at the next daemon's start" |
| The making runs no hook of the repository | `trail/phases/phase-7.md`, the breaks of `session-worktrees.ts` | the same file and cases, `, limitMs: making.limitMs, hooks: "none" })` to `, limitMs: making.limitMs })` | holds: red in "holds the files of the main checkout's commit alone" |
| The ask holds its session from the turn it began in | `trail/phases/phase-7.md`, the breaks of `daemon-release-proposal.ts` | `agentic mutate D/daemon-release-proposal.ts --replace 'begun: (begun) => (ask.session = begun),' '' --tests "T daemon-release-proposal.test.ts"` | holds: red in "stops the session of an ask that a newer ask for the same repository takes the place of" |
| An ask withdrawn during the making begins no session | `trail/phases/phase-7.md`, the breaks of `daemon-release-proposal.ts` | the same file and cases, `ended: ask.cut.signal,` to `ended: new AbortController().signal,` | holds: red in "begins no session for an ask withdrawn while git makes" |
| A person's word on the number during the making keeps a session from beginning | `trail/phases/phase-7.md`, the breaks of `daemon-release-number.ts` | `agentic mutate D/daemon-release-number.ts --replace 'owed: () => this.uses.releases.release(releaseId)?.numberTaken === null,' '' --tests "T daemon-release-number.test.ts"` | holds: red in "begins no session where the person's word was taken" |
| Where the daemon's close ended the making, the release keeps nothing | `trail/phases/phase-7.md`, the breaks of `daemon-release-number.ts` | the same file and cases, with `if (this.closing.signal.aborted) throw error;` of `begin` taken out | holds: red in "keeps nothing where the daemon's close ended the making" |
| The daemon's start removes what an earlier daemon left, and its close waits for the removals | `trail/phases/phase-7.md`, the breaks of `daemon.ts` | at 87b25bb56: `agentic mutate D/daemon.ts --replace '    this.parts.judgments.start();' '' --replace 'proposing, judgmentsEnded, diffsRead' 'proposing, diffsRead' --tests "T judgment-worktree.test.ts"` | holds: 2 red, in "is removed at the next daemon's start" and in "stands until the process of a stopped session has ended" |
| A session says that no process of it runs once its process ended, and once it was stopped as it waited for the machine | `trail/phases/phase-7.md`, the breaks of `daemon-role-sessions.ts` | `agentic mutate D/daemon-role-sessions.ts` with each of the two calls of `session.leave()` taken out, `--tests "T judgment-worktree.test.ts"` | holds: 2 red |
| The worktree stands at the commit of the main checkout and holds no ignored, unknown or uncommitted file, the checkout stays as it is, and the worktree goes | `changelog.md:32`, `changelog.md:34`, `changelog.md:38`, `changelog.md:42` | a probe over `JudgmentWorktrees`: a main checkout at a detached commit, with an ignored, an unknown and a changed file | holds: the committed `CLAUDE.md` stood there and none of the three, `git worktree list` showed one more worktree, which was gone after, and the status of the checkout was the same throughout |
| The agent can still read the stashes and the other branches, and the text a git filter fills a committed file with from an ignored one | `changelog.md:39`, `changelog.md:40`, `trail/rounds/round-24.md` finding 1 | the same probe: a stash made with `--all`, another branch, and a `smudge` filter that fills `config.yml` from `.env` | holds: git in the worktree gave the stashed `.env` and the branch, and `config.yml` held the word of `.env` while no `.env` stood there |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the session reads no file git ignores in the main checkout, or its judgment is made where no such file stands | `D/judgment-worktree.ts` `run`; its two callers, `D/daemon-release-proposal.ts` and `D/daemon-release-number.ts`; `D/daemon-role-sessions.ts` `beginForRepository`, which takes the folder always | holds: the judgment is made in a worktree of the main checkout's commit. Round 24's deferral stands beside it: a filter's text is in a tracked file, `changelog.md:40` names it, and #2247 of the same release holds it |
| *Done when* 1: a case holds it | `apps/desktop/test/judgment-worktree.test.ts` "holds the files of the main checkout's commit alone", with the cases of the proposal and of the number that read where their session starts | holds |
| *Done when* 2: the comment of `beginForRepository` says what the session can read and run | `D/daemon-role-sessions.ts` `beginForRepository` | holds: it says that a command Claude Code runs without asking still runs and reads what stands in that folder |
| *Done when* 2: `docs/architecture.md` and its Korean edition say it | `docs/architecture.md` and `docs/architecture.ko.md`, lines 164, 170, 716 and 776 | holds: both editions agree with each other and with the code, the stashes and other commits that git there can read among it |
| The release note | `changelog.md`, its second section against HEAD and the issue, and its first against the text #2287 merged | holds: the first differs from that text in its headings alone |
| The merges of the base | 10a89119c, whose resolution changed `D/git-hooks.ts`, both editions of `docs/architecture.md` and records, and 14a2e6516, which git merged with no resolution | holds: the comment of `startWithoutHooks` and line 170 say what the code of both parts does |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-7.md` line 74, "No case of this phase is red without it" | The case "is removed also where the daemon's close ends its reads" of `apps/desktop/test/judgment-worktree.test.ts`, which the fix of round 21 added, is red without it |
| `routing.md` *Why this way*, which reads the mode for release 0.25.0 | #2107 stands in the milestone of release 0.24.1 |
| `trail/rounds/round-24.md` finding 1, whose sentences for `docs/architecture.md` were left to #2247 | Line 716 of both editions says which files stand in the worktree and is not contradicted, and does not name the filter. Where #2247 left the release, both editions would owe the round's sentences |

```aicd
target: 489b85d9bce6c4cf6aee9f7e91cbf87ec620c12f against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD, since none has started at 489b85d9b; changelog.md:17 says that a person who puts Claude Code's own program first on the login shell's PATH to skip the look has it in the next session with no restart, and adapters/claude.ts#claudeAdapter keeps the shell's first answer until a refusal, so where the look works every later session still takes the old one until Owlery's daemon starts anew; changelog.md:18 says that the program gets the variables the person's script gave it, and adapters/claude.ts gives the session's own value to each name both set and puts the script's folders of PATH last
```

```aicd
target: f1830cbc416a018ffdd671be70ba03db91ab4a65 against bdb47fad29eb005c2a41eefdc5ea531f6adadf30
Verdict: cleared
```

```aicd
target: 05de4ddb11d0c4fd9dd0ad7f7af6bc6aba1b57ac against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```

```aicd
target: 87b25bb5634e8ca47196d5ff044c3d7003f04b9a against de0ca23b4ab7f1a163550407d5d60efc5c62785a
Verdict: cleared
```
