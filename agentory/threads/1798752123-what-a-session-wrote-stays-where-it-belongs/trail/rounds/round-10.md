# Review round 10: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 59c34659e91e14ac5feaea36b68a3c9bfd6e5bab, fixes 6760031d4c56909ebcf105cab08710f2b51f654a..59c34659e91e14ac5feaea36b68a3c9bfd6e5bab
```

The round reads the merge `87ba941ae`, which took release 0.24.0 at `ab20ec7ac` into this branch, and holds phases 1 and 2 (#2201) against the merged tree. The branch's own commits since round 4 change records alone. Rounds 5 to 9 are left out of the count here, because the branch of phase 3 takes those numbers, and it takes this branch in later. `<clone>` is a clone of the branch at the target, and a file `test_tmp_*` is a probe that stands there alone. No probe prints an environment.

## Findings

### 1. The architecture still says that the `gh` of the pull request watch runs in the work item's worktree

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:609`, `docs/architecture.ko.md:609`, `apps/desktop/src/daemon/base-tip.ts:5`, `apps/desktop/src/daemon/head-runs.ts:9`
evidence: read `github.ts#runProcess`, `git-hooks.ts#gitStart` and `daemon-pull-request.ts#watchCli` at the target
```

Why it matters: the sentence is "That `gh` runs in the work item's worktree, or in the repository's folder where the worktree's is gone". Phase 1 made it false: `runProcess` starts each `gh` where `worktree-starts.ts` says, which is the main checkout for a linked worktree. The rule of phase 1 in the same document says so. The sentence is older than this branch, and *R2* of `frame/design.md` *Statements of a rewritten fact* does not list it. The merge did not bring it, and rounds 1 to 4 did not meet it. A reader who adds a call of `gh` by this sentence would expect the worktree's files to choose the program. The product does the right thing, so words alone change:

- `docs/architecture.md:609`: "That `gh` starts in the repository's main checkout, also where the work item's worktree is gone, so the pull request of such a work item is read too."
- `docs/architecture.ko.md:609`, for the sentence that opens "이 `gh`는 작업의 워크트리에서 돌고": "이 `gh`는 저장소의 메인 체크아웃에서 시작하고, 작업의 워크트리 폴더가 없을 때도 그러므로, 그런 작업의 PR도 읽습니다."
- `base-tip.ts:5` and `head-runs.ts:9`, for "the person's `gh` in a work item's worktree": "the person's `gh` for a work item's worktree".

The list comes from every sentence of `docs/architecture.md`, `docs/product.md`, `docs/testing.md` and `docs/design.md` that names `gh` with a worktree, a folder or a checkout. For the comments of `apps/desktop/src` it comes from a search for a `gh` "in a worktree", so that part is a sample.

```aicd
verdict: fixed 24fb68015
answer: Each place reads as the round wrote it, and the three comments of its nit say "for a worktree" too.
```

## Confirmations

What matched, the conflict in `apps/desktop/test/fixtures/sample-gh/gh`: both helpers stand whole, and each is called. The file differs from the release's by this branch's own change to it and nothing else, and `sh -n` reads it.

What matched, the starts of a process that the release brought: none is new. The call sites of `spawn`, `execFile`, `execFileSync`, `spawnSync`, `execGit`, `runProcess`, `githubCli`, `claudeAdapter` and `pty.spawn` under `apps/desktop/src/daemon` and `apps/desktop/src/main` are the same at `eb33db3da`, the commit of the release that `c80c83bde` stands on, and at `ab20ec7ac`. Two of them changed the parts they are handed, and no start. The sites that differ between the release and the merge are the ones phases 1 and 2 changed. #2244 and #2246 stood in the release before `eb33db3da`, so phase 1 was built over them.

What matched, what the release asks of a start that stood:

- The board (#2266) lists milestones and reads their issues by `gh` from `repositoryOf`'s main checkout, through `githubCli` and `callGh`. It reads the paths by git, two at a time.
- The rings (#2269, #2278) start no process. The plan they stand on is read by git at the branch's head.
- The path of a work item (#2246, #2259, #2263) is read from the commits by `commit-reads.ts`.
- The look before a merge, a push or an opening (#2262) stands in `runProcess` after `gitStart`, with nothing awaited before the process starts. Phase 1 made the wait before it longer and left that order, so the look still sees what a person did meanwhile.
- The removal of a repository (#2244) and the folder's turn (#2258) call git by `worktree-git.ts#git`.
- The route in a pane (#2260) calls it by `chain-command-here.ts#gitSays`, which is `execGit`.
- What is left to settle at a closing release (#2266) is read by `releaseGit`, which is `runProcess`.

With a shim of `git` and one of `gh` that take their pick from the folder they start in, each of these took the main checkout's: the plan's read, the path's section, the fetch of a release's tip, a push under a look, the milestones and their issues. A `git` started in the worktree by itself took the worktree's. A push that the look kept back started nothing.

What matched, the sentences that say "each", "every" or "all": "this holds at every start" and "each start of git in the daemon asks it" hold over the merged tree, since every place that starts a `git` by its name takes where it starts from `git-hooks.ts`, and the other calls go through those. "Each start of `claude` for no session" holds: the release brought none. The changelog's sentences hold. The release's own sentence that a judgment of the rings asks neither git nor GitHub anything holds too.

What matched, the records since round 4: the title's row in `frame/plan.md`, `pr.md` and the part's sentence in `routing.md` say what the branch holds.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines of round 4, over the same cases:

- `gated`, `role-session-git.test.ts:32`: it stands. It starts the person's Claude Code and reads their shell's start files, so no run of the suite can hold it.
- `gated`, `role-session.test.ts:635`: it stands. The change adds the stand-in's signature to it alone.
- `paired`, `daemon-accounts.test.ts:443` and `daemon-role-sessions.test.ts:550`: both stand: two callers and two sentences.
- `unreached`, `claude-look-cases.ts:10` `Started`: it stands. It is the type of what the file's helpers give.

Cases that drive another program: none in `apps/desktop/test/fixtures/sample-gh/gh`, a stand-in's text, the one file of the tests that the merge's resolution changed.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` the change adds the calls of the look and of the names to the start, whose logic stands in modules of their own, and the file still holds the adapter alone.

One subject: `apps/desktop/test/built-app.ts` the change adds one import to it, and it still holds one subject, the built app a case starts.

One subject: `apps/desktop/test/git-programs.test.ts` the change adds two lines to it, and it still holds one subject, the programs a configuration names.

One subject: `apps/desktop/test/role-session.test.ts` the change adds two lines to it, and it still holds the runs of a role session.

One subject: `apps/desktop/test/screenshots-app.ts` the change adds two lines to it, and it still holds one subject, the scene the screenshot run starts the app on.

## Nits

| What differs | Location |
|---|---|
| Three comments name "the person's `gh` in a worktree" for the call a worktree's folder is given to. "For a worktree" is the word `daemon-pull-request.ts#githubCli` uses | `apps/desktop/src/daemon/daemon-hand-git.ts:57`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:80`, `apps/desktop/src/daemon/hand-push.ts:47` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the merged tree is `unverified`, and the typecheck is the orchestrator's word. A case of the release that stands on the folder a `gh` or a `git` starts in would show there | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The screenshot run over the board's views, whose stand-in for `gh` is the file of the conflict, was not run | `apps/desktop/test/screenshots-board.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r10.test.ts` in `<clone>/apps/desktop` | the main checkout's pick at each of the six reads and writes *Confirmations* names, the worktree's for a `git` started there by itself, and nothing started under a look that kept the push back |
| The call sites of a process's start, listed by `git grep` at `eb33db3da`, `ab20ec7ac` and `87ba941ae`, and compared | as *Confirmations* states |
| `node scripts/file-sizes-notice.mjs --grew ab20ec7ac` | the five files of the `One subject:` lines |
