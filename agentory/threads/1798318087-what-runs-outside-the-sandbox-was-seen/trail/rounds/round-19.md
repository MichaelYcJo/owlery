# Review round 19: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: e004a0fe7 against origin/release/next
```

The round reads the closes of round 18 and phase 10, `907801d7a..e004a0fe7`, less what the merge `318292637` brought from the base. Carried from round 18: phase 8's code, which no commit after it changed but for the head of `git-hooks.ts`. The merge adds nothing of its own: its diff against `042a3fe1c` is the base's own from `7a4e4c274` to `0be7aa1e4`.

## Findings

### 1. A crafter's command can still put another file in the place of an included one whose path goes through a link

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/role-grants.ts:297`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:127`, `docs/architecture.md:177`, `docs/architecture.ko.md:177`
evidence: executed `node <scratch>/test_tmp_includes.mjs <scratch>`; executed the `sandbox-exec` row of *Probes*
```

Why it matters: S48 has the write of an included file of the git folder refused, and `gaps.md` counts three kinds of include that are not. `refusedSources` gives a file two places: the name in its folder's real place, and the end of its links. A link on the way is in neither, so a command removes it and makes its own. Three layouts showed it, each under a profile that refuses what the function gave:

- `.git/team` is a link to a folder, and the configuration includes `team/x`. Refused is `real/x` alone. `rm team && mkdir team` and a write of `team/x` passed, and the file read by git's path was the command's.
- `.git/a` leads to `b`, which leads to `c`. Refused are `a` and `c`. A new `b` passed.
- `.git/l` leads to a file that does not stand. Refused is `l`, and the write of the file it names passed.

A file written so can name a program by its full path, which Owlery's git then runs with the person's rights. The layout is rare: no installer is known to make it, and a file included by a plain path is refused as S48 asks. A link of the git folder that leads into the main checkout, as `.git/team -> ../tools/git`, is the likeliest one, and nothing at all is refused for it.

The texts below state the limit. The mend in the code is to refuse each link of the path at its own place. It is not given as a snippet, because the probe's profile is not Claude Code's own: whether Claude Code refuses a link itself or only what it leads to was not run.

```text
gaps.md:127, in the place of its opening and its end:
- **Four kinds of include are not among the files a crafter's commands are refused**: a path that opens with `~<user>/`, `%(prefix)` or `:`, which git alone reads; one in a submodule's own configuration; one that a person adds while the session runs, since the files are read as it starts; and one whose path goes through a link in the git folder or the worktree, since a command can put its own folder or file in the link's place.

docs/architecture.md:177, in the place of "is not among them":
An include whose path git alone can read, such as one that opens with `~<user>/`, is not among them, and a command can get round the refusal of one whose path goes through a link, by changing the link.

docs/architecture.ko.md:177, after the sentence that ends "여기에 들지 않습니다.":
경로가 링크를 지나는 포함은 그 링크를 바꾸면 거절을 피할 수 있습니다.
```

```aicd
verdict: deferred #2207
answer: a `should` past the chain's third finding, so the code and the policy stand as the round read them. `gaps.md` counts the fourth kind of include now, and #2207 of this release takes the refusal of each link and the sentence of the policy.
```

### 2. The policy says that a role loses only the request to name Claude in a commit, and it loses all of Claude Code's directions on git

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:313`, `docs/architecture.ko.md:313`
evidence: executed the comparison of two first requests, the third row of *Probes*; read `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:33`
```

Why it matters: "What a role loses with the `git status` is Claude Code's own request to name Claude in a commit". The first request of a session with the setting also lacks a section headed "Git" in the text of the command tool: no interactive flags, `gh` for GitHub, commit or push only when asked, and no commit of a file that likely holds secrets. The frame's own row says so. Who later weighs whether the crafter's rules hold what Claude Code no longer says would look for one line and miss the rest.

No text of the bundle stands on the lost part. No role's text speaks of a `git status` it was given, and the state of git reached no role's request before either (F24). What a commit and a push may do stands in the bundle: `agents/crafter.md` rewrites no commit, and the agent contract pushes nothing. The one direction that no crafter's text repeats is the one on files that hold secrets. Git ignores the files `.worktreeinclude` copies, so this is a note and no part of the finding.

```text
docs/architecture.md:313, the last sentence:
With the `git status` a role also loses Claude Code's own directions on git, its request to name Claude in a commit among them, so the crafter's rules ask for a `Co-Authored-By` line that names no model.

docs/architecture.ko.md:313, the last two sentences:
`git status`와 함께 git을 어떻게 쓰라는 Claude Code 자신의 지시도 사라지고, 커밋에 Claude를 적으라는 요청도 그 가운데 있습니다. 그래서 crafter의 규칙이 모델 이름 없는 `Co-Authored-By` 줄을 적으라고 합니다.
```

```aicd
verdict: deferred #2207
answer: a `should` past the chain's third finding. #2207 of this release takes the sentence in both editions, and with it the one direction no crafter's text repeats, on files that hold secrets, which `gaps.md` names.
```

## Confirmations

```aicd
confirms: round-18#1
```
What holds: `apps/desktop/src/daemon/git-hooks.ts:17` and the row of `gaps.md` on the making of a worktree say what `worktree-making.ts` says and what round 18 ran. The search of the finding, run again, prints no other statement of the old fact.

```aicd
confirms: round-18#2
```
What holds: the title and line 10 of `changelog.md` and the last sentence of `docs/architecture.md:168` with its Korean twin read as the round gave them, and no other sentence of the two documents or the note says "a fetch".

Findings 3 and 4 of round 18 stand `deferred #2207`. The code is the one round 18 read: `git diff 907801d7a e004a0fe7` changes neither `git-programs.ts` nor `release-settle-worktree.ts` nor `worktree-making.ts`.

What matched: whether phase 10 does what the issue asks. Read in what the framer's probes left, with Claude Code 2.1.329 and 2.1.358 and the setting: before the first command its own process starts `git ls-files` alone, and after it `git config` and `git check-ignore`. None of these starts a filter. The setting and the variable reach each role's launch, and the orchestrator's run at `39d57c724` is carried as a claim: no mark with them, a mark without them. What else could start there: the launch gives no hook, no status line, no MCP server and no setting of the tree (`--setting-sources ""`, `disableAllHooks`, `--strict-mcp-config`), and the bundle names no language server. The person's shell setup starts outside the sandbox, and `gaps.md` names it.

What matched: whether a session still starts, and whether a stage still builds. The probe's 14 layouts gave no refusal of a start that git itself does not give. An include that does not stand, a chain of five, a cycle whose condition does not hold, one from the home, a path with a space, and `../.gitconfig` as many repositories have it each start. A cycle that holds, and an include that names a folder, fail at `git status` too, and did before. No place a commit writes was refused, also where the worktree stands inside the checkout. The reading took 70 ms with 60 worktrees, and 5.3 s with 200 files that each include another. A crafter whose `PATH` names `./node_modules/.bin` gets the main checkout's tools, as S42 asks and the release note says.

What matched: whether the two things that the build did not write in `gaps.md` belong there. The `git status` at a compaction does: a nit gives the row. The move of a folder that holds an included file does not: the real Claude Code refuses to move a folder that holds a refused file (`apps/desktop/test/role-session-submodules.ts:66`).

What matched: whether the release note is true, read whole at the target. Each sentence of the three new entries holds, and none of the older ones is made false by phase 10.

What matched: whether the tests protect phase 10. The round breaks no seam of its own: each of the three wirings, the setting, the variable with the resolved `PATH`, and the call that hands the files to the launch, has a break in `trail/phases/phase-10.md` that a case failed on. They are read as claims.

Cases that drive another program:
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": the look for the filter's mark, at line 92 of `apps/desktop/test/role-session-filter.ts`, stands on the session's end, shown reached by the wait at line 329; the second look, at line 98 of that file, stands on the daemon's commit, shown reached by the wait at line 97; the third, at line 102, stands on a git that the line before it runs to its end
- none in `apps/desktop/test/claude-launch.test.ts`, `apps/desktop/test/claude-roles.test.ts`, `apps/desktop/test/role-grants.test.ts`, `apps/desktop/test/git-hooks.test.ts`: units called in the case's own process; `apps/desktop/test/claude-role-launch.test.ts`: a stand-in program whose exit each case awaits; `apps/desktop/test/daemon-role-sessions.test.ts`, `apps/desktop/test/daemon-role-sessions-grants.test.ts`: a daemon on the fake adapter, whose session's end each case awaits

One subject: `apps/desktop/src/daemon/adapters/claude.ts` the launch of Claude Code and what its output says; the change is two of the launch's switches.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` the role sessions the daemon runs; the change is one more fact read before a start.

One subject: `apps/desktop/test/role-session.test.ts` the runs of the real CLI; the change is one call, with its unit in a file of its own.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/github.ts` as round 18 has them, unchanged since.

What matched: each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`. Five are the pairs of round 18, whose files no commit since changed but by the merge. The sixth is new:

- `gated`, `role-session.test.ts:765`: the case starts the real Claude Code against a stand-in model, so a flag keeps it out of the suite. The orchestrator ran it, and it is the one place that sees what Claude Code itself starts.

## Nits

| What differs | Location |
|---|---|
| "A setup that puts a relative folder on `PATH` again could still start one." The setup starts in an empty folder of the system, so a relative folder leads there, and what the agent runs later runs in the sandbox. In the place of the last two sentences: "A setup that itself changes to the worktree could still start one." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:125` |
| No row says what was not seen of Claude Code's own git later in a session. To add after that row: "**Whether Claude Code runs a `git status` of its own at a compaction, though the launch turns it off, was not seen.** The probes hold one command and one write. The program of 2.1.358 names a read of the state of git at a compaction. Where it ran one, a filter that the person's own configuration names would run as a stage left it." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not done* |
| The row on a folder of `PATH` that opens with `~` names the person's hooks alone. A role's launch resolves it the same way, as #2207 says. To add: "A role session does not find a tool there either." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:148` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the built-app files at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| Whether an included file whose name holds a `[` is refused. The daemon hands it on as it is written, and Claude Code reads patterns in these places. | `apps/desktop/src/daemon/role-grants.ts:297` | the orchestrator |

## Probes

`<scratch>` is the round's own folder, `<scratch>/target.cjs` a bundle of the daemon's units at the target, and `<probes>` the folder of the framer's probes of 2026-12-30. The round started no session of Claude Code.

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_includes.mjs <scratch>`: `configurationSources` and `commandPlaces` in 14 repositories of the probe's own, beside a `git status` in each | refused beside the places of before: the missing folder of a missing file; each file of a chain; both files of a cycle whose condition does not hold; the file that a file of the home includes; the paths with a space, `[` and `*` as written; for a folder that is a link `real/x` alone; for a link to nothing the link alone; for a link to a link the first and the last. In a fifteenth, `<scratch>/test_tmp_include_main.mjs`, a link of the git folder into the main checkout gave nothing refused. A cycle that holds and an include that names a folder threw git's words, and `git status` exited 128 there |
| `sandbox-exec -f <scratch>/sb2/p.sb /bin/sh -c <command>`, with a profile that refuses those places and the removal of the folders that hold them | `rm team && mkdir team && echo evil > team/x`, `echo evil > target` and `rm b && echo evil > b` each exited 0, and the file read by the included name held `evil`; `echo evil > team/x` and `echo evil > a` before them were refused |
| a comparison of `<probes>/b_global/body.0` and `<probes>/b_nogit/body.0`, the first requests of Claude Code 2.1.358 without and with the setting | with it the text of the command tool lacks its section "Git", of six lines, and the first message lacks the request for the co-author line; nothing else differs but paths |
| `sandbox-exec` with a profile that refuses `config.worktree`, `own/gitdir` and `team/filters` | a write of each by capital letters was refused too, and so was a move of `team` |
| `node scripts/documents-check.mjs` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, the five files of the `One subject:` lines |
