# Review round 16: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 5851c2842634face38c661667ac1b587a7bcd267 against 3b45e66fd376aa58e48fbae4a3f5c2327e7a0008
```

Phase 3 once more, now over the part with phases 1 and 2 that merged as 3b45e66fd. The merge lost nothing of either side's code, and phase 3's cases still fail where their facts are broken. One sentence of the policy says more than the push holds: a program that is named without a folder can still be a file of the worktree.

## Findings

### 1. The architecture says that Owlery's push runs no file of the worktree, and it runs one that `PATH` finds by a link

```aicd
severity: should
kind: promise not shown
location: `docs/architecture.md:170`, `docs/architecture.md:173`, `docs/architecture.ko.md:173`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r16.test.ts` in `<clone>/apps/desktop`, the cases "ssh of PATH", "sshCommand by name" and "hook by name"
```

Why it matters: the rule on hooks says "So neither the push nor that ask runs a file of the worktree, but for what the next rule says it does not reach", and S7 promises the same by way of that rule. The next rule's list does not name this case, and it says of these two gits that a spelling which "stands whole in the command, such as by a link or `..`" is led to the main checkout. `git-programs.ts#inMain` looks a part of a command up only where it holds a slash. So a name alone is found by git on `PATH`, and a file there that is a link into the worktree runs as a session left it. A tool's own link command, run in the worktree from a pane, makes such a link.

| A folder of `PATH` outside each worktree holds | What ran |
|---|---|
| `ssh`, a link to `tools/ssh` of the worktree | the worktree's file, at the ask and at the push |
| `reach`, such a link, and `core.sshCommand` is `reach` | the worktree's file, at both |
| `checks`, such a link, and `hook.x.command` is `checks run` | the worktree's file, in the main checkout. The view says that the hook ran there and checked the files there |
| `ssh` in a folder that is itself in the worktree, or a link to one | the main checkout's file, as the rule on `PATH` says |

`gaps.md` *Not done*, phase 1, names the limit for a program that git or `gh` starts by its name, and round 6's finding 2 mended the same two sentences for five other ways. It is a `should` as that one was: the limit is known and told in the records, and the sentence of the policy denies it. The text below is the small fix. Leading such a name too would be a change of `git-programs.ts#pathsNamed`, which could look each bare first word up on `PATH`; #2282 asks for the same of `ssh` and `gpg` behind a version manager.

In `docs/architecture.md:173`, in the sentence that opens "The rule does not reach a command that stands in the place of the remote itself", after "a file that a program of the main checkout starts itself,":

```text
a program that is named without a folder, as git itself names `ssh`, where the file that `PATH` finds for it is a link into a worktree,
```

In `docs/architecture.ko.md:173`, in its twin, after "메인 체크아웃의 프로그램이 스스로 띄우는 파일에도,":

```text
git이 `ssh`를 부르듯 폴더 없이 이름만으로 부르는 프로그램 가운데 `PATH`에서 찾은 파일이 워크트리로 이어지는 링크인 것에도,
```

```aicd
verdict: fixed 243418365
answer: Both editions name the case in the round's words, in the list of what the rule does not reach. Leading such a name to the main checkout is #2282's, which now holds the three ways the round ran.
```

## Confirmations

What matched, the merge: the tree of 3b45e66fd and of the last commit of #2201's branch are one. Git's own merge of `ef1223a1d` with that commit was made again, and the target differs from it in four files alone: the two places left to settle, `pr.md` and `routing.md`.

- `apps/desktop/test/screenshots-app.ts`: the import holds `mergeLeftHook` of this part beside the names of the other, and the stored pull request's line holds `hookRan` in the line as the base has it. Against 3b45e66fd it adds those two things and nothing else.
- `frame/plan.md` *Judgments of the run*: each row of this part stands. The row on the title's prefix is this part's now, as the nit below says.

What matched, nothing lost: the lines that phase 3 added and removed before the merge, over the parts it stood on, were set against `git diff origin/release/next...HEAD`, file by file. In `apps/desktop/src`, `apps/desktop/test`, `docs` and `scripts` the two are the same but for the import line above and two lines of `test/fixtures/sample-gh/gh`, which the base itself had moved to the same place.

What matched, the two parts by meaning: no source file of the later rounds of #2201 reads what phase 3 changed. `claude-program.ts` asks `process-list.ts`, which no push does. A folder of `PATH` in a worktree, or a link to one, is the main checkout's at the push and its ask too. No sentence that came with the base into `docs/architecture.md`, `docs/design.md`, `docs/testing.md` or `docs/product.md` speaks of a hook at Owlery's push, and `git grep` finds no call left of what phase 3 took away.

What matched, the stand-ins for `gh`: in phase 3's cases each pull request is one that the stand-in's own `pr create` opened, or one the case tells it of, so the refusal is met by none, and a refused read would fail the case at its cleanup. Ten breaks were made, one at a time, and each turned red the cases that hold it, as *Probes* shows.

What matched, phase 3 as it stands: the place is found once, git's configuration is read before the ask and again before the push, and the hooks folder after it. The sentence in the pull request section stands for an open pull request at the commit pushed alone, and goes with the person's own push of it. The refusal names the folder, what the hook printed and the way on, which for marks ends at the person's push. Nothing of rounds 5 to 9 stands open.

What matched, the changelog: each sentence was read against the tree with both parts in it, and holds. The first paragraph gives #2201 the choice of the `git`, the `gh` and the `claude`, and the second gives #2086 the push, as its first part, which `pr.md` says by `Part of #2086`. Both are true once this part merged.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

Cases that drive another program:

- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout at the push of", "stops the stage where it refuses" and "runs in the main checkout, and the marks reach the pull request": each read of the hook's notes, of `gh`'s calls and of the store stands on the push ended, shown reached by the wait for the pull request, for the chain at `stopped` or `rested`, for `merged`, or by the answer `pushed`, as round 8 states by line
- `apps/desktop/test/chain-pull-request.test.ts` "pushes the head the stage checked, by its id": the commit of the stand-in stands on the push begun, shown reached by the stand-in's own call; the reads stand on the wait for the chain at rest
- `apps/desktop/test/merge-left-view.test.ts` "raises one notification that says so": the read of the sentence stands on the view drawn, shown reached by the wait for the view's title
- none in `apps/desktop/test/pull-request-push.test.ts`, `apps/desktop/test/git-apart.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/config-turns.test.ts` and `apps/desktop/test/pull-request-send-head.test.ts`: each awaits the git or the sending it starts; `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-line.test.ts` and `apps/desktop/test/unsent-marks.test.ts`: a store, a view's facts and a callback in the case's own process; `apps/desktop/test/claude-accounts.test.ts`, `apps/desktop/test/daemon-made-accounts.test.ts` and `apps/desktop/test/with-environment.ts`: how a value is compared; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-merge-left.ts` and `apps/desktop/test/screenshots-scene.ts`: a text of the scene, which the scene waits for with the view

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` the change adds one field to the list of work items, which the file still is.

One subject: `apps/desktop/src/daemon/repositories.ts` the change adds the stored word on the push hook and its check, and the file still holds the store.

One subject: `apps/desktop/src/renderer/index.html` the change adds one line of the pull request section, and the file still holds the window's markup and style.

One subject: `apps/desktop/test/git-programs.test.ts` the change reads an environment by names and adds one line, and the file still holds the programs a configuration names.

One subject: `apps/desktop/test/repositories.test.ts` the change adds the case of the stored word, and the file still holds the store's cases.

One subject: `apps/desktop/test/view-line.test.ts` the change names the new field in facts it compares whole, and the file still holds the line and the facts of the view.

## Nits

| What differs | Location |
|---|---|
| The merge replaced the row on the title's prefix of the first part by this part's, so the table no longer holds a judgment of that part that `release/next` holds. For one row: keep both, each naming its part | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the typecheck and the screenshot run at this tree are open rows of `gaps.md` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run and the screenshot run |
| Whether a repository may lose its push hook's check of the branch's files at Owlery's push. The build stands on the row's default, and the row is open | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/questions.md` Q2 | a person |

## Probes

| Command | Result |
|---|---|
| `git merge-tree --write-tree ef1223a1d <the last commit of #2201's branch>`, and `git diff --stat` of its tree and the target | conflicts in `frame/plan.md` and `test/screenshots-app.ts`; the target differs in those two, `pr.md` and `routing.md` |
| A comparison of the added and removed lines, file by file, of phase 3 before the merge and of `git diff 3b45e66fd HEAD` | no line of code or policy lost, as *Confirmations* says |
| `node scripts/test-in-electron.mjs test/test_tmp_r16.test.ts` in `<clone>/apps/desktop`, a probe over the set-up of `test/pull-request-push.test.ts` | the table of finding 1 |
| `node scripts/test-in-electron.mjs test/pull-request-push.test.ts test/daemon-push-hook.test.ts` | 34 passed |
| The push started in the worktree, over `test/pull-request-push.test.ts` | 10 failed, 20 passed |
| The ask started in the worktree, over the same file | 1 failed, 29 passed |
| The push given the environment as it came, over the same file | 8 failed, 22 passed |
| The push made though the remote holds the head, over the same file | 4 failed, 26 passed |
| The word on the hook not kept at the marks, at the stage and at a person's press, each over `test/daemon-push-hook.test.ts` | 1 failed, 3 passed, each at its own case |
| The refusal taken for a push that went, over the same file | 1 failed, 3 passed |
| The word kept after the person's own push, over the same file | 2 failed, 2 passed |
| The field left out of the list, over the same file | 3 failed, 1 passed |
| `node scripts/test-in-electron.mjs test/merge-left-view.test.ts`, as it stands and with the sentence not drawn | 1 passed, then 1 failed |
