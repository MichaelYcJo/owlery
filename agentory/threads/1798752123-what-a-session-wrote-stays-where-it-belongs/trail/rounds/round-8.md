# Review round 8: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: ad19028d3af3a56f3cd5c84bcdfa99cc8cd30317, fixes e1295c25d..ad19028d3af3a56f3cd5c84bcdfa99cc8cd30317
```

Phase 3 as rebuilt: Owlery's push for a pull request, and of a person's marks, starts in the main checkout with the hooks that stand there, and decides nothing about what was read. No way this round tried made the decision come back, and round 7's three findings hold. What is left is one sentence of the policy that still states the decision, and one read that the fix moved to before the wait for the remote.

## Findings

### 1. The architecture still says that the push runs the worktree's hooks where a review read everything

```aicd
severity: must
kind: promise not shown
location: `docs/architecture.md:162`, `docs/architecture.ko.md:162`
evidence: executed `git grep -n "only where a review read everything" -- docs`, and the same count at `c63a0ff6c`, `459177abe^`, `459177abe` and the target
```

Why it matters: the rule on a role session's commands says of the daemon's git: "Its git runs the repository's hooks in a worktree only at the four acts that the rule on hooks below names, the push for a pull request among them only where a review read everything that stands there". The rule on hooks, `docs/architecture.md:168`, says that Owlery's push "runs the main checkout's hooks there, in place of the worktree's" and "That holds whatever a review read". Two sentences of one document disagree, and the first is the one a reader meets where the sandbox ends, so it is the one that says what a file from a stage can do. A later phase that builds by it gives the worktree's hook back to a reviewed branch.

The first build of this phase wrote the clause at lines 162 and 165. The count is 0 at the base `c63a0ff6c`, 2 before `459177abe`, and 1 at `459177abe` and at the target: the cut rewrote line 165 and left line 162. `frame/design.md` R1 lists the statement as `rewritten`, and `trail/phases/phase-3.md` *The statements of R1* claims that each such row was rewritten but for another one. The Korean edition has no clause on a review. Its sentence counts the push among four acts that run hooks in a worktree, and three do.

In `docs/architecture.md:162`, in place of the sentence that opens "Its git runs the repository's hooks in a worktree only at the four acts":

```text
Its git runs the repository's hooks in a worktree only at the person's three acts that the rule on hooks below names, and the rule after that one says where the programs that git's configuration names start.
```

In `docs/architecture.ko.md:162`, in place of "데몬의 git은 아래의 훅 규칙이 드는 네 가지 일에서만 워크트리에서 저장소의 훅을 돌립니다.":

```text
데몬의 git은 아래의 훅 규칙이 드는 사람의 세 가지 일에서만 워크트리에서 저장소의 훅을 돌립니다.
```

```aicd
verdict: fixed 9a32b934b
answer: Both editions say at line 162 that the daemon's git runs the repository's hooks in a worktree only at three acts of the person's and at the making of a worktree, as the rule on hooks says. That goes past the record's text in one thing: the rule on hooks keeps them at the making of a worktree too, where the new worktree's `post-checkout` runs, so "only at the person's three acts" would have been false. The Korean edition did hold the clause on a review, as a sentence of its own after the one the record quotes, and it is out. The class is each statement of the gone decision. It was searched again over `docs`, `apps/desktop/src`, `apps/desktop/test` and the work item's records but the trail, with `git grep -n -i` for "read everything", "a review read", "no review read", "nobody read", "counts as read", "is unread", "everything that stands there", "four acts", and in Korean for a review that read and for the four acts. That is a sample of spellings. What it still prints of the push: "whatever a review read" in the rule on hooks, its twin and the head of `pull-request-push.ts`, which state the rule as it is; the four acts that keep the hooks, in the rule on a configuration's programs and in `git-hooks.ts`, which are true; and in `frame/plan.md` *Judgments of the run* a dated row that says itself that nothing counts so any more. The sentence of `trail/phases/phase-3.md` *The statements of R1* that each `rewritten` row was rewritten was false of this one until this commit. Cases that drive another program: as at finding 2
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. A settings file of the worktree that gets its first setting while Owlery asks the remote still chooses the program the push starts

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/pull-request-push.ts:52`, `apps/desktop/src/daemon/pull-request-push.ts:126`
evidence: executed `node scripts/test-in-electron.mjs test/pull-request-push.test.ts -t "while the remote is asked"` in `<clone>/apps/desktop`, with the case below added
regression: round-7#3
recurs: round-5#1
```

Why it matters: the unit is the read of git's configuration for the push, `pushPlace` and `pushFrom`. S7 says that no file of a linked worktree runs at the push, and S8 that Owlery does not push where the configuration takes settings from such a file. The fix of round 7's finding 3 reads the configuration once in `pushPlace`, before the ask of the remote, and uses that answer at the push too. Before the fix the read stood right before the push, in the environment `pushFrom` made.

A file counts as one the configuration takes settings from once it gives a setting. So a file of the worktree that an `include.path` names, and that is absent or holds no setting yet, passes at `pushPlace`. What is written into it before the push is then read by the push's own git. Between the two stand the ask, which can take the minute its limit gives, and the reads and the look before the push.

| The included file | What ran at the ask, then at the push |
|---|---|
| absent at the read, written as the ask ends, the head | the main checkout's `ssh`, then the worktree's |
| the same, a person's marks | the main checkout's `ssh`, then the worktree's |
| absent, or holding a comment alone, written at the look before the push | the main checkout's `ssh`, then the worktree's |
| holding a setting at the read | nothing, and the person is told the file |

It is a `should` and no `must` for what it takes: the person's own configuration has to name a settings file of a linked worktree that gives nothing yet, and a pane's session or a process a stage left has to write it in those seconds. A session of the chain cannot name such a file, and its commands are refused the files the configuration names (`role-grants.ts#gitControl`).

With the change below the two cases pass and the file's other 26 cases too. What is left is the time git takes to start, as at each read of Owlery's.

In `apps/desktop/src/daemon/pull-request-push.ts`, the first statement of `pushFrom`:

```ts
  const { env, over } = await beforePush(remote, async () => {
    // The configuration is read again: the remote was asked since `pushPlace` read it, which can take a minute.
    const env = (await apartFrom(place, worktree.env, { limitMs: worktree.limitMs, ended: worktree.ended })) as Record<string, string>;
    return withHooks({ ...place, cli: { ...place.cli, env } });
  });
```

In `apps/desktop/test/pull-request-push.test.ts`, after the case "asks the remote nothing and pushes nothing where git's configuration takes settings from a file of the worktree":

```ts
  it.each(["the head", "a person's marks"])("pushes nothing where a file of the worktree that the configuration takes in gives its first setting while the remote is asked, at the push of %s (S8, S10)", async (of) => {
    const on = item(null);
    overSsh(on);
    git(on.repo, "config", "include.path", `${on.worktree}/shared.config`);
    git(on.repo, "config", "core.sshCommand", "./tools/ssh");
    if (of === "a person's marks") {
      await on.send();
      write(on.worktree, "a.txt", "marked\n");
      commitAll(on.worktree, "docs: a mark");
      on.ran();
    }
    const stood = on.there();
    // The ask answers, and what stands in the worktree changes before it ends.
    standIn(join(on.repo, "tools", "ssh"), `echo 'main' >> '${on.notes}'; for last; do :; done; eval "$last"; printf '[core]\\n\\tsshCommand = %s\\n' '${join(on.worktree, "tools", "ssh")}' > '${on.worktree}/shared.config'`);
    expect(await (of === "the head" ? on.send() : on.marks())).toContain("git push to origin did not start: git's configuration takes settings from");
    expect([on.ran(), on.there()]).toEqual([["main"], stood]);
  });
```

```aicd
verdict: fixed 9a32b934b
answer: `pull-request-push.ts#withHooks` reads git's configuration itself, by `apartFrom`, as the first step of the push, and takes the environment of `pushPlace` no more. So the configuration is read right before each of the two gits that reach the remote: in `pushPlace` before the ask, and in `pushFrom` before the push. The place is found once, since a session cannot move the main checkout. The class is those two gits for the head and for a person's marks: `git grep -n "pushPlace(\|pushFrom(\|remoteBranchHead(" -- apps/desktop/src` prints each, and nothing waits between `pushPlace` and its ask. What is left is the time between the read and git's own start, which holds the read of the hooks folder. In `trail/phases/phase-3.md`, that `pushPlace` gives the environment "for a push" was true of its commit: HEAD takes it for the ask alone. Cases in `test/pull-request-push.test.ts`: "pushes nothing where a file of the worktree that the configuration includes gives its first setting while the remote is asked", for the head and for marks, which also turns red where `beforePush` leaves `withHooks`, the break that survived; "gives git's words on one line where git cannot say where its hooks stand", red without the trim of git's line break in `beforePush` and without `beforePush` too; and "names the person's push alone as the way on where the hook refuses a person's marks", red with the head's ending given to the marks, whose sentence `unsent-marks.ts#sendFailedSays` ends with what Owlery does next. Breaks: `agentic mutate` of `pull-request-push.ts` gave 4 mutants, 4 red, and of `pull-request-send.ts` 1 red. Beside the findings: `gaps.md` and `changelog.md` say that a worktree's own settings do not count at Owlery's push and where it then goes, read in a scratch repository with a `pushurl` of `config.worktree`; and the two nits stand as the record gives them. Cases that drive another program: none in `apps/desktop/test/pull-request-push.test.ts`, whose added cases await the sending, and the stand-in that writes the settings file ends before the ask does
location: `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/test/pull-request-push.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/phases/phase-3.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md`
```

## Confirmations

```aicd
confirms: round-7#1
```
What holds: nothing of the worktree is read to choose the place of the push. `unread-work.ts` is gone, and `ignored-reads.ts` and `submodule-look.ts` equal the merge base. Round 7's shut folder was run again at the target: the main checkout's hook ran, and no file of the worktree.

```aicd
confirms: round-7#2
```
What holds: `base-adds-nothing.ts`, `commit-reads.ts` and `worktree-git.ts` equal the merge base, and `fetchCommit` is gone from `github.ts`. Round 7's rewritten tree object was run again: the main checkout's hook ran.

```aicd
confirms: round-7#3
```
What holds: both calls of `remoteBranchHead`, at `pull-request-send.ts:202` and `:349`, take the place and the environment of the push. Round 7's four ways were run again. By a full path, by `..` and by a link, the main checkout's program ran at the ask and at the push. By an included file nothing started, and the person was told the file. Finding 2 is what the fix added and no part of the old defect.

What matched, does it do what the issue asks: #2086's second row wants no hook of Owlery's own push to run what nobody read. It was answered for a hook in the tree, below git's folder and below an ignored folder; for hooks and programs named by a full path, `..`, a link and an include; for the head from the chain's stage, for a person's press and for a person's marks; for a remote that holds the head already, and for no main checkout. Each ended at the main checkout or at no push, but for finding 2.

What matched, a program chosen by a file of the worktree: `receivepack` by a relative path started the main checkout's. By a path into the worktree it started the worktree's, as `docs/architecture.md:171` and `gaps.md` say of a command that stands in the place of the remote. A hooks folder that git cannot expand stopped the push with git's words.

What matched, a worktree's own configuration: no file of it reaches the push or its asks, since neither starts there. So a push address that stands in the worktree's `config.worktree` alone, or in a file taken in by `includeIf "onbranch:"`, no longer counts for Owlery's push, where the same push from the worktree went. That is what the place of the push brings, and no sentence says otherwise.

What matched, what the cut left: `git grep` finds no use of `unread-work`, `baseUnread`, `PushHooks` or `fetchCommit` in `apps`, `docs` and `scripts`. Each export the phase leaves has a caller. Nothing that other code needs went with the cut, since the five shared modules equal the base. The one sentence left behind is finding 1.

What matched, what the person reads: the sentences of the view, of a refusal and of the changelog were read against each path of `pushFrom`, `sendHead` and `sendMarks`, and hold with and without a push hook, at a refusal, at a head the remote has, at the stage, at a press and at the marks.

What matched, a work item whose folder is the main checkout: the hook runs, nothing is said of it, and git's own line stands at a refusal, as the phase record says. In that state `ownAt` gives `shares` as null, so a hook or a program that the configuration names by a path into another work item's worktree runs from there. It is no finding, because no build makes such a work item: since the first one, `1732db4fe`, each gets a worktree of its own.

What matched, does a test protect it: the phase record's breaks cover the place, the environment, each ask, each sentence and each party that keeps the word. Three more were broken here. Handing the push no look (`starts`) failed two cases of `test/pull-request-send-head.test.ts`, and leaving the made hooks folder behind failed "leaves no folder of its own". With `beforePush` taken from around `withHooks` at `pull-request-push.ts:126` all 26 cases passed, since no case has git fail to name its hooks folder there. The case of finding 2 holds that line too.

What matched, the merge `84c0d6794`: in `daemon-work-items.ts`, `repositories.ts`, `test/fixtures/sample-gh/gh` and `test/repositories.test.ts` both sides stand whole, the stored word on the hook beside the base's new fields, and both sides' cases.

Carried and not established again: how git orders its scopes of configuration, and what `frame/grounding.md` F30 and F31 hold of forged objects and of submodules.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines, none of a case this range adds:

- `gated`, `apps/desktop/test/role-session-git.test.ts:32`: it stands, since it needs the person's login, and `pnpm run role:git` runs it
- `gated`, `apps/desktop/test/role-session.test.ts:635`: it stands for the same reason, and the branch changed its set-up alone
- `paired`, `apps/desktop/test/daemon-accounts.test.ts:443` with `apps/desktop/test/daemon-role-sessions.test.ts:550`: both stand, since one is the refresh of an account and the other a session
- `unreached`, `Started` of `apps/desktop/test/claude-look-cases.ts:10`: it stands, since it is the type of what the exported `startsIn` of that file gives

Cases that drive another program:

- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout at the push of": the read of the hook's notes at its line 55 stands on the push ended, shown reached by the wait for the work item's pull request at line 54; the second read, at line 59, stands on the person's push ended, shown reached by its answer `pushed` at line 58; the sentence's end stands on the lists after that push, shown reached by the wait for `pushHooks` at null
- `apps/desktop/test/daemon-push-hook.test.ts` "stops the stage where it refuses": the reads of the notes and of the calls of `gh` stand on the stage ended, shown reached by the waits for the chain at `stopped` and at `rested`; the read after the person's push stands on its answer `pushed`
- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout, and the marks reach the pull request": the press stands on the step that holds the merge, shown reached by the wait for `personHold`; the reads of the notes, the remote and the store stand on the marks sent, shown reached by the wait for `merged`
- `apps/desktop/test/chain-pull-request.test.ts` "pushes the head the stage checked, by its id": the commit of the stand-in stands on the push begun, shown reached by the stand-in's own call; the reads stand on the wait for the chain at rest
- none in `apps/desktop/test/pull-request-push.test.ts` and `apps/desktop/test/git-apart.test.ts`: each case awaits the sending or the git it starts; `apps/desktop/test/pull-request-send-head.test.ts`, `apps/desktop/test/unsent-marks.test.ts`: the changed lines are the stand-in of a callback; `apps/desktop/test/ignored-reads.test.ts`: two cases went; `apps/desktop/test/screenshots-scene.ts`: a text; `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/fixtures/sample-gh/gh`: the merge kept both sides, which read a store and answer a call

No file that the branch's own commits of this range changed grew past 800 lines by them: `daemon-pull-request.ts`, `github.ts` and `commit-reads.ts` shrank, and `repositories.ts` stayed as long as it was. The ten that `node scripts/file-sizes-notice.mjs --grew e1295c25d` prints grew by the base.

## Nits

| What differs | Location |
|---|---|
| "An old store can hold one", of a work item whose folder is no linked worktree: no build since the first made one. For it: "No build makes one; a store edited by hand can hold one" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/phases/phase-3.md:38` |
| "No file of a linked worktree runs": the code asks of the worktrees of the repository pushed from, as `docs/architecture.md:168` says and `test/git-apart.test.ts` pins. For it: "No file of a linked worktree of the repository runs" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md:58` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| Whether a repository may lose its push hook's check of the branch's files at Owlery's push. The build stands on the row's default, and the row is open | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/questions.md` Q2 | a person |
| The pushes went to a repository on the disk, through a stand-in for `ssh`. GitHub's answers were not run | `apps/desktop/src/daemon/github.ts` | the orchestrator, at the run on the real path |

## Probes

| Command | Result |
|---|---|
| `git grep -n "only where a review read everything" <commit> -- docs/architecture.md`, at four commits | no line at `c63a0ff6c`, lines 162 and 165 before `459177abe`, line 162 at `459177abe` and at the target |
| `node scripts/test-in-electron.mjs test/test_tmp_r8.test.ts` in `<clone>/apps/desktop`, a probe over the set-up of `test/pull-request-push.test.ts` | round 7's ways: a shut folder with a new file and a rewritten tree object ended at the main checkout's hook, and `ssh` by a full path, `..` and a link ran the main checkout's twice; by an include nothing ran |
| The same probe, an included file that gives its first setting after `pushPlace` | the table of finding 2 |
| The same probe, `receivepack` and a worktree's own configuration | `./tools/recv` ran the main checkout's, and `../item/tools/recv` the worktree's. A push address in `config.worktree`, or by `includeIf "onbranch:"`, did not count, and `git push --dry-run` from the worktree took each |
| The same probe, `pushPlace` and `pushFrom` for the main checkout's own folder | `core.hooksPath`, `core.sshCommand` and an include into another worktree each ran that worktree's file |
| `node scripts/test-in-electron.mjs test/pull-request-push.test.ts -t "while the remote is asked"`, with finding 2's case added | both failed: `sent`, where the push was not to start |
| `node scripts/test-in-electron.mjs test/pull-request-push.test.ts`, with the case and the fix of finding 2 | 28 passed |
| `pushCommit({ ...here, starts }, …)` made `pushCommit(here, …)`, over `test/pull-request-send-head.test.ts` and `test/pull-request-push.test.ts` | 2 failed, 49 passed |
| `beforePush(remote, () => withHooks(place))` made `withHooks(place)`, over `test/pull-request-push.test.ts` | 26 passed: no case holds it |
| `over()` taken out of `pushFrom`, over `test/pull-request-push.test.ts` | 1 failed, 25 passed |
