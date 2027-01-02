# Review round 12: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 6147354d9e8cfa84395e7819e69894eb554a9db0, fixes 2fb7abb16da245ac561e9dd4d22f3f9eed8a5c1a..6147354d9e8cfa84395e7819e69894eb554a9db0
```

The round reads two commits: the words of three comments, and the stand-ins of the screenshot run and of `machine-dialog.test.ts`, which now stand outside the tree. The tests' mend holds. One finding is left, of words: what the changelog and one rule say of a program other than `git`, `gh` and `claude` that a person keeps in a linked worktree on their `PATH`.

## Findings

### 1. The changelog and the rule on `claude` say that an agent's commands find the worktree's own program, and a folder of `PATH` in a linked worktree is the main checkout's for every program

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:10`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:16`, `docs/architecture.md:177`, `docs/architecture.ko.md:177`
evidence: executed `test_tmp_kept.test.ts` in the clone's linked worktree: with `<kept>/bin` first on `PATH`, a linked worktree's folder that holds `gh`, `git` and `lint`, `git-hooks.ts#pathAt` gives the folder of the same place in the main checkout; `lint` is then the main checkout's, or the one of the next folder of `PATH` where the main checkout has no such folder, or none
```

Why it matters: a person keeps their own tools in a linked worktree and has its folder on their `PATH`. The changelog tells them that Owlery no longer searches that folder "for these programs", which are `git`, `gh` and `claude`, and that an agent's commands "still find the branch's pick of every other program". A session's whole `PATH` is what `pathAt` gives (`adapters/claude.ts:716`), so the agent runs the main checkout's `lint`, an older one of another folder, or finds none. Nothing in the window says so, as `gaps.md` notes of a bare repository's worktree. The screenshot run met this same rule. The behaviour is right and stays: words alone change.

`changelog.md:10`, the whole item:

> - **Where your `PATH` names a folder inside a worktree, Owlery looks in the folder at the same place in that repository's main checkout instead**, whatever an agent moved or linked into the worktree. That holds for `git` and `gh`, for the programs they start by name, and for every program an agent's session finds by its `PATH`. If the main checkout holds no such folder or program, the next folder on your `PATH` counts. So if you keep tools of your own in a worktree, an agent gets your main checkout's copy of them, and a tool only the worktree holds is not found there.

`changelog.md:16`, for "and an agent's commands still find the branch's pick of every other program, such as `node`":

> and an agent's commands still find the branch's pick of every other program, such as `node`, unless your `PATH` itself names a folder inside the worktree

`docs/architecture.md:177`, for "Another program that a command starts by name is still the worktree's pick, in the sandbox.":

> Another program that a command starts by name is found on the rest of that `PATH`, where a folder in a linked worktree is the main checkout's too, and a shim that stands there still takes the worktree's pick, in the sandbox.

`docs/architecture.ko.md:177`, for "명령이 이름으로 띄우는 다른 프로그램은 여전히 워크트리가 고른 것이고, 샌드박스 안에서 돕니다.":

> 명령이 이름으로 띄우는 다른 프로그램은 그 `PATH`의 나머지에서 찾습니다. 거기서도 연결된 워크트리 안의 폴더는 메인 체크아웃의 폴더로 읽습니다. 찾은 것이 shim이면 여전히 워크트리가 고른 것을 띄우고, 샌드박스 안에서 돕니다.

```aicd
verdict: fixed 7a14b1b7d
answer: The four places take the round's texts, and both editions say the same.
```

## Confirmations

```aicd
confirms: round-11#1
```
What holds: `merge-method.ts`, `base-again.ts` and `git-programs.ts` read as the round gave them, and each says what the code does: `gh` and a `git` of Owlery's start for a worktree, in the main checkout.

What matched, the two new cases: each passes in a main checkout and in a linked worktree of it, and each fails with its mend taken out. With `sampleShell` giving the tree's own files, the case of `sample-gh.test.ts` fails in both checkouts. In the linked worktree it shows the fault itself: the daemon's lookup gives the main checkout's `gh` for the one the shell named. In a main checkout both are one file, and the case fails since the stand-in stands in the tree. So it holds the mend on the runner and in the owner's checkout too. With the refusal taken out of `built-app.ts`, the case of `built-app-gh.test.ts` starts an app and fails.

What matched, the other stand-ins a daemon or the app is handed: each was read for a folder of `PATH`, a `claude` or a `gh` of the tree, and none is left.

- `claude`: the sign-in's stand-in is made outside the tree by `standInFrom` in `accounts-cases.ts`, `claude-adapter.test.ts`, `theme-controls.test.ts` and `usage-panel.test.ts`. The one of the terminal cases (`fixtures/claude-stand-in`) is put on `PATH` by the pane's own shell, where the daemon maps nothing. The role sessions' runs take the person's installed one.
- `gh`: `built-app.ts#ghFolderOf` refuses one of the tree. `sample-gh.test.ts:40` starts the tree's file by its full path, past any lookup.
- `git`: each stand-in stands in a case's temporary folder, and the launcher's in the run's own.
- The login shells of the tree, `receiver.sh`, `basics-shell.sh`, `hangup-shell.sh` and `printer.sh`, are started by their full path, as they stand in the worktree. They name no folder of the tree and no `claude` of it: `receiver.sh` prints what a case gives it, and the others answer the daemon's lookup with nothing.
- The opener of addresses and paths (`OWLERY_OPENER`) is a file of the case's folder, run by its full path. An editor and a terminal are opened through the system by the bundle's path. `OWLERY_NOTIFIER` is a full path too.
- `scripts/role-shims.mjs` makes its programs in a folder that its caller names and that must stand nowhere yet.

What matched, the reach of the refusal: it covers `gh` alone. A login shell of the tree that names a `claude` beside it, which was the fault of `machine-dialog.test.ts`, would start as before. `sample-pane.sh` is the one such shell, and `sampleShell` is its one user now, so nothing is asked.

What matched, the changelog on the three programs: it is true that `git` and `gh` are looked for at the main checkout's place, that a `claude` in a worktree is the main checkout's or no session starts, and that a folder with a link into a worktree is left out whole. Where the only `gh` stands in a worktree, the message names it and the way on. Rules 174 and 322 of both editions say of the folder what the code does, for every program.

Cases that drive another program: none in `apps/desktop/test/built-app-gh.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/sample-gh.test.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/built-app.ts` and `apps/desktop/test/sample-shell.ts`. The app, the shell and the stand-ins they start are the cases' own.

What matched, the candidates of `case-candidates.mjs --new origin/release/next`: the two new cases add no line. The four it prints are those of round 10, and they stand for its reasons: two gated runs on a real session, one pair of titles that hold the same sentence at two places of the daemon, and the type `Started`, which a type import reaches.

One subject: `apps/desktop/test/built-app.ts` the range adds three lines to it, the refusal and its reason, and it still holds the built app a case starts.

One subject: `apps/desktop/test/screenshots-app.ts` the range adds two lines to it, and the making of the stand-ins stands in a module of its own.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at this tree is `unverified`, as `gaps.md` labels it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The screenshot run and the cases of `machine-dialog.test.ts` in the built app were read and not run here | `apps/desktop/test/screenshots-app.ts:489` | the orchestrator, by the screenshot run and the broad run |

## Probes

| Probe | Result |
|---|---|
| `sample-gh.test.ts` in the clone, a main checkout, and in a linked worktree of the clone | passes in both |
| the same, `sampleShell` giving the fixtures of the tree | its new case fails in both; in the linked worktree the `gh` found is the main checkout's |
| the new case of `built-app-gh.test.ts` in both checkouts | passes in both, and starts no app |
| the same in the linked worktree, without the refusal | fails: an app started |
| `test_tmp_kept.test.ts`, a linked worktree's `bin` on `PATH`, with and without that folder in the main checkout | as finding 1 says; `gh` alone in such a folder is named in the message of `gh-on-path.ts#noGhSays` |
