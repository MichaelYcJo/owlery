# Phase 1: 1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft

## What this phase found

**The frame holds for this phase.** Each path, file and handover of `frame/design.md` and `frame/plan.md` that phase 1 builds on stood as written: the calls of `gh` of `issues.ts` and `github.ts`, `daemon-clients.ts#readOutside`, `daemon-repositories.ts#repositoryOf`, the root's options, and `main.ts`. There is no correction row. Judged against `frame/design.md` *Grounding* and `frame/plan.md` *Technical context*, read at the spawn.

**What phase 2 reads.**

- **H2, the call's spelling.** `gh api graphql -F owner={owner} -F name={repo} -f query=<DRAFTS_QUERY>`, run with the repository's main checkout as its working folder, where `{owner}` and `{repo}` are `gh`'s own placeholders. The arguments are `DRAFTS_ARGS` of `apps/desktop/src/daemon/draft-releases.ts`, and a stand-in `gh` that answers by arguments sees `$1 $2` as `api graphql` and `-F owner={owner}` at its fourth argument. It prints `{"data":{"repository":{"viewerPermission":"<permission>","releases":{"nodes":[{"name","tagName","isDraft","url","createdAt"}]}}}}`; `apps/desktop/test/github-stand-in.ts#draftsText` and `#releaseNode` build that text, and a case of the daemon sets it with `githubStandIn(...).answer("api graphql", { out })`.
- **H3, the switch's name.** `draftReleases?: boolean` in `DaemonOptions` (`DraftsOptions` of `apps/desktop/src/daemon/daemon-drafts.ts`, which `DaemonOptions` extends), with `draftPollMs?: number` for the interval, `DRAFTS_EVERY_MS` (15 minutes) where absent. `apps/desktop/src/daemon/main.ts` passes `draftReleases: true`, so the built app's daemon always reads.
- **The built app's `gh` meets the read at every hello.** Because the entry turns the switch on, each daemon the built app starts calls `api graphql` once for each repository it keeps at a hello and at a `readLists`. The stand-ins that built-app cases run had to learn that (see the gap below); the scene's stand-in `apps/desktop/test/fixtures/sample-gh/gh` (G13) answers it as it stands today with whatever it prints for an unknown call, so phase 2 gives it the answer of `draftsText`. The hello's `ready` does not wait for the read, so a shot waits for the `inbox` that carries `drafts`.
- **H1 as built.** `Repository.drafts`, `draftsReadAt` and `draftsFailure` are sent only by a daemon whose switch is on. `drafts` and `draftsReadAt` come with the first read that succeeded and stay through a later failure, `draftsFailure` stands while the latest read failed, and a read that failed before any succeeded sends `draftsFailure` alone. A change of the time of a read alone sends no `inbox`.
- **What a look waits for.** A `readLists` is answered with the `inbox` after the reads of the drafts have ended, or after `listsWaitMs`, as it waits for the watch's pull requests, so the refresh shows a published draft gone at once (D3).

**Left to the build.**

- *Alternatives considered* row 10, which lines leave `apps/desktop/src/daemon/daemon.ts`: the root held 998 lines and holds 993. I moved `Daemon#workflowNow` (a private method, 9 lines and its import) to `apps/desktop/src/daemon/workflow-choice.ts#bundleWorkflow`, where the root's other reader of the bundle's workflow, `workflowReader`, stands, and the root's one use of it, `workflowNow: () => bundleWorkflow(options.bundleDir)`, stays. The new subject is wired by 6 lines of the root: its import, its field and its comment, its construction, and one line in each of `RepositoriesSubject`'s and `ClientsSubject`'s uses. `DaemonOptions extends DraftsOptions` adds no line, and `close` names the subject on the line of `sharedGitHub.close()`. No other wiring moved. Reader: the round's proofer, by `node scripts/file-sizes-notice.mjs --grew <base>`.
- Row 11, the words: the failure sentences are those of `draft-releases.ts#failureOf` (not logged in, no remote, `gh`'s first line, the time limit, an answer not of the query's form). The group's words are phase 2's.
- Row 12: written above.
- The name `daemon-drafts.ts` and `draft-releases.ts` are the frame's; `hasNoRemote` of `issues.ts` is exported for the read's use of it, which is no change of its body.

**Gaps of the frame filled.**

- Making the switch of H3 on in the entry breaks every built-app case whose `gh` stand-in refuses a call it does not know: `chain-run.ts#ghStandIn` answers exit 97 to an unknown call and its cleanup then fails, and `shared-github-dialog.test.ts` asserts the whole list of calls. The frame names neither. I took: `ghStandIn` answers `api graphql` with a repository the person cannot push to and no release, and `calls`, `bodies`, `environments` and `heldBy` leave that call out, all from one reading of the stand-in's folder; `shared-github-dialog.test.ts` filters its own list of calls. Readers: phase 2's crafter, whose built-app cases run on the same stand-ins, and the proofer.
- A look that comes while a repository's read is under way takes that read's end and starts none (D9), so a refresh pressed just after a draft was published may be answered with a read that began before the publish, one read's time old at most, bounded by `githubLimitMs`. The frame's D9 says only that no second read starts. Reader: the proofer.
- The timed read's own condition: *Scope* item 2 says the timer reads each repository "whose last read that succeeded gave a permission" that pushes; the daemon keeps that permission from the last read that succeeded through later failures, so a repository whose latest read failed stays on the timer. Reader: the proofer.

**Departures from the frame:** none beyond the gaps above.

**Run on the real path (`executed`).** The daemon of this phase's build, `node build.mjs <scratch>/dist`, was started as the app starts it, with Electron's Node and `OWLERY_RUN_DIR` in the scratch folder, with `NODE_PATH` at the worktree's `node_modules` for `node-pty`, which the bundle leaves external. A probe `<scratch>/test_tmp_drafts.mjs` read `daemon.json`, connected over the WebSocket with the token, added a clone of this repository (`git clone --no-checkout --shared`, its `origin` set to the GitHub address of the main checkout's), and read the first `inbox` that carried `drafts`: four drafts, `v0.7.0`, `v0.6.1`, `v0.6.0` and `v0.5.0`, each with its `untagged-` page address, the newest first, and no `draftsFailure`. `gh release list --json name,tagName,isDraft,createdAt` in the main checkout, run at that time, listed the same four tags as drafts with the same times. The daemon was ended by `SIGTERM` and ended. The clone and the build stay in the scratch folder.

**Suites** (each `executed`, from the worktree's `apps/desktop`):

- The set of the *Phase boundary* row: `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed against the release branch>` printed 309 test files, and `node scripts/test-in-electron.mjs <those files>` ran them once. It ended with 8 files and 11 cases failed: five files (`merge-pull-request-view`, `merge-pull-request-way-back-view`, `open-pull-request-view`, `open-pull-request-way-back-view`, `shared-github-dialog`) failed on the call of `api graphql` named above, which the gap's fix removed; `diff-view`, `files-view` and `daemon-restart` failed on a key not sent, a count of reads and a bystander daemon gone, in a run on a machine other sessions were running the suite on, and passed in a run of the 8 files together after the fix. The 56 files that read `test/chain-run.ts` or `test/shared-github-dialog.test.ts`, which the fix changed, ran again and passed after a second fix (the stand-in's list read the folder twice and met a half-written count once); `test/chain-pull-request.test.ts` also passed alone.
- The two added files under `OWLERY_TEST_SLOW=1`: `test/draft-releases.test.ts` and `test/daemon-drafts.test.ts`, 22 cases, passed.
- `pnpm run typecheck` printed no error after the last change.
- No lint or format tool stands in this repository.

**Mutation claims** (`agentic mutate`, each run after a commit; the command as typed, then the last line it printed):

```
agentic mutate src/daemon/draft-releases.ts --replace <9 pairs> --tests "node scripts/test-in-electron.mjs test/draft-releases.test.ts --bail 1"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (14.1s)
```

The survivor was `if (ended.stopped || ended.code === null)` without `ended.stopped`; the case "says that gh was stopped at its limit even where it exits with 4 at the signal" was added, and the one mutant then ran red (`red: the cases failed against the mutation (exit 1) (6.8s)`).

```
agentic mutate src/daemon/daemon-drafts.ts --replace <16 pairs> --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts --bail 1"
agentic mutate: 16 mutants, 9 red, 6 SURVIVED, 1 with no verdict (597.3s)
```

The six survivors: the check `clients.size === 0` of `added` and of `tick` removed (each is held by `arm`, which reads it too, so a timed read is at most one more than the case waits for); `if (running !== undefined) return running;` removed, which a case then pinned (`agentic mutate ... --replace 'if (running !== undefined) return running;' 'if (running !== undefined && false) return running;'` printed `red: the cases failed against the mutation (exit 1) (14.0s)`, `expected [ …(3) ] to have a length of 1 but got 3`); the check after a read that the daemon closed, or the repository was removed, removed (no case holds a read to its end through a close or a removal, since the stand-in's held call ends only at a signal); `before?.failure !== after.failure ||` removed from `changed` (a failure still reaches the client in the `inbox` an adding or a `readLists` sends, so no case reads the broadcast alone); and the body of `dropped` emptied (the daemon never asks a removed repository's drafts). The one with no verdict, `pushes: true` for every read, timed out at 300 s with its process group ended, which this run read as a hang and not as a red case.

```
agentic mutate src/daemon/daemon-clients.ts --replace <2 pairs> and src/daemon/daemon-repositories.ts --replace <2 pairs> --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (40.5s) and agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (71.3s)
```

`main.ts` without `draftReleases: true` ran green under `test/daemon-drafts.test.ts` (`SURVIVED: the cases passed against the mutation, so nothing they run watches this unit`): no case of the suite starts the entry, and the real-path run above is what held the switch. Phase 2's built-app case holds it in the suite.

**Files that grew past their guide.** `apps/desktop/src/daemon/github.ts` stands at 804 lines against the guide of 800 (802 before); the two lines are the opening comment `frame/design.md` *Scope* item 7 asks for, and the file still holds the pull request's reach. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named only that file.
