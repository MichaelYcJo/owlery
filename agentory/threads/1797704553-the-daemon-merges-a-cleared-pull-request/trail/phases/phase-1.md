# Phase 1: 1797704553-the-daemon-merges-a-cleared-pull-request

## What this phase found

**The frame holds for this phase, with one departure and one gap below.** `frame/plan.md` *Judgments of the run* holds no correction row. At `3b9656ac5`, the statements of `frame/design.md` *Grounding* that this phase stood on held: the watch read the pull request once with `gh pr view` and asked `gh pr merge` with no read of the base after the turn (G4, G11), `apps/desktop/src/daemon/daemon-pull-request.ts` held 880 lines (G15), and the stand-in of `apps/desktop/test/watch-merge.test.ts` noted each call in order (G12).

**Departure: the press of "Merge" reads the base again too.** `frame/design.md` *Scope* puts the press Out, and the row *The press of "Merge" reads the base again too* of `frame/plan.md` *Alternatives considered* reads `rejected for this work`. The row of *Judgments of the run* dated 2026-12-20 takes the press into this work, through the same `base-again.ts`, and the spawn asked the build to build it. That row does not open with `Which frame statement this corrects:`, so it corrects no frame statement, and the *Phases* row's Delivers cell does not name the press. The build built the press's read on the spawn's request. In the press's turn of the base (`daemon-merge-pull-request.ts#MergePullRequestSubject.press`), after the wait for the turn and before `gh pr merge`, the press reads the base again and refuses with the read's sentence where the base is not the one its own `gh pr view` read at the press, the base its merge method was judged for. The check that the work item still runs (`runnable`) stays the last check before the merge, as it was. The sentence is the watch's, as the row of *Judgments of the run* asks. Judged against that row and against `docs/aicd.md` *What holds for every workflow* item 7.

**Gap: `## Rule changes` states no operation for the press.** `docs/aicd.md` item 7 lists what the press reads and where it merges ("At the press the daemon reads ..."), and `docs/architecture.md` *Code runs the order, the orchestrator judges* lists the press's calls in order. Once the press reads the base again, both lists would leave out a read the code makes. The build added one sentence after "It names that head to GitHub, so GitHub refuses a head that moved after the read." in `docs/aicd.md`: "In its turn of the base it reads the pull request's base on GitHub once more, last, and merges nothing where that base is no longer the one it read at the press or that read fails, as the merges Owlery makes do." It added the matching sentence to `docs/aicd.ko.md`. In `docs/architecture.md` and `docs/architecture.ko.md` the press's paragraph now says that the press reads the base again with `gh pr view` in its turn of the base, before `gh pr merge`. The four operations of `## Rule changes` stand as the design states them. The proofer reads the added sentences, and the orchestrator writes them as a correction row of `frame/plan.md`. Judged against `skills/agent-contract/SKILL.md` rule 19 and `docs/aicd.md` item 7.

**Where the watch reads the base.** In `mergeRead`, the read stands after the read of the branch's head again and before `mergeWaits`, and `gh pr merge` follows with no other call. A head that moved returns before the base is read, with no hold, as before. `mergeWaits` reads the daemon's own state and calls nothing. It stays after the base read, since that read's wait is a turn of the daemon's thread in which a person's change of the route can be stored. A base that moved or was not read gives the pull request that read's sentence in `held`, and no merge is noted in `mergeAsks`, so the next read of the watch judges the merge again at the same head and checks. Judged against H1 and A2.

**The base is compared as `gh pr view` named it at the watch's first read** (`viewed.base`). That read's base is the one `mergeOwed` judged against the person's chosen base and the default branch, and the one the rules, the comparison and the turn were taken for. Judged against H1.

**The `left to the build` row on further places that state the order of the watch's reads.** The build ran `grep -rn -e "before the merge" -e "right before it asks" -e "just before" -e "read last" -e "last read" -e "before it asks GitHub" apps/desktop/src` and `grep -rn -e "match-head-commit" -e "head again" -e "pins the head" apps/desktop/src`, both at `0baa4055e` before its commit, and `grep -n match-head-commit docs/*.md`. It rewrote the docstring of `daemon-pull-request.ts#PullRequestSubject.mergeRead`, which said the head was read again "just before the merge". It also rewrote the opening comment and the docstring of `press` in `daemon-merge-pull-request.ts`, and the comment on `mergePullRequest` in `apps/desktop/src/shared/protocol.ts`. These places stay as they were:

- The docstring of `mergeWaits`, whose "just before the merge is asked" still holds, since it is read after the base.
- `daemon-release-close.ts`, whose merge is #1107's.
- The docstring of `github.ts#mergePullRequest`, which names the call alone.
- `renderer/view/open-pull-request.ts`, whose "reads the head again at the press" still holds.

The proofer reads this row's result here.

**The `left to the build` row on the case of A5.** A5 is a new case of `apps/desktop/test/watch-merge.test.ts`, "asks no merge and stores nothing where the daemon closes during the read of the base again (A5)". The stand-in holds the read of the base while `base-again-held` stands, and the daemon's close ends the call.

**The stand-ins of `gh` (*Scope* item 3, A9).** The stand-ins of `apps/desktop/test/watch-merge.test.ts` and `apps/desktop/test/chain-run.ts` answer each `gh pr view` with the whole pull request, whatever fields it names. Each of them already answered the new call with a `baseRefName`, and each existing case merges with the method and `--match-head-commit` it merged with. The stand-in of `watch-merge.test.ts` gained the flags `base-again-<number>`, `base-again-fails-<number>` and `base-again-held`, which act on the read of the base alone. The case "merges, with no client connected, the cleared pull request a pane's session opened ... (scenario 9)" of `apps/desktop/test/chain-pull-request.test.ts` listed the calls before the merge. So did the case "merges at a cleared head into the default branch ... (scenario 2)" of `apps/desktop/test/daemon-merge-pull-request.test.ts`. Each now lists `pr view` right before `pr merge`. The stand-in of `apps/desktop/test/daemon-release-close.test.ts` meets no new call, since the close of a release reads no base again.

**`baseAgainOf` lost a guard after the red run.** The first commit also refused an answer that is a list. `JSON.parse` gives no list that holds a `baseRefName`, so that guard decided nothing. `a35ab230d` takes it out.

The new and changed cases of the daemon were seen red against the code before the change, with the three source paths as `3b9656ac5` holds them. The run's output went to a file under `<scratch>`, the crafter's scratch folder of this phase. The run at `3b9656ac5` failed the eight cases the phase added or changed in `watch-merge.test.ts`, `chain-pull-request.test.ts` and `daemon-merge-pull-request.test.ts`, and no other case. Each failed on the line that reads the base read or its hold. None of the three files imports `base-again.ts`, so no case failed at an import, whatever the tool's last words say of a path that did not stand.

```
agentic red --from 3b9656ac5 --timeout 600 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-merge-pull-request.test.ts >> <scratch>/red-out.txt 2>&1'" apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-merge-pull-request.ts apps/desktop/src/daemon/base-again.ts
agentic red: red (exit 1 with the paths as 3b9656ac5 holds them, exit 0 at HEAD 0baa4055e; 1 of 3 paths did not stand at 3b9656ac5, and 1 files of HEAD's were taken out; 218.9s): a file HEAD holds under the paths did not stand at 3b9656ac5, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The mutants of the new unit `apps/desktop/src/daemon/base-again.ts` each failed a case of `apps/desktop/test/base-again.test.ts`. They are, in order:

1. A base that stands where it is any text.
2. An empty base read as a base.
3. A null answer read as a record.
4. The call asking one more field.
5. A failed call that throws.
6. An answer that is no JSON read as the judged base.
7. The full stop kept on `gh`'s line.
8. The two bases swapped in the sentence.

```
agentic mutate apps/desktop/src/daemon/base-again.ts --replace 'if (now === judged) return { stands: true' 'if (now !== "") return { stands: true' --replace 'typeof now !== "string" || now === ""' 'typeof now !== "string"' --replace 'typeof answer === "object" && answer !== null ?' 'typeof answer === "object" ?' --replace '[url, "--json", "baseRefName"]' '[url, "--json", "baseRefName,number"]' --replace 'return unread(judged, error instanceof Error ? error.message : String(error));' 'throw error;' --replace 'answer = undefined;' 'answer = { baseRefName: judged };' --replace 'detail.replace(/\.+$/u, "")' 'detail' --replace 'is now ${now}, and Owlery judged its merge into ${judged}' 'is now ${judged}, and Owlery judged its merge into ${now}' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/base-again.test.ts --bail=1'" --out "<scratch>/mutants-base-again"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (10.0s)
```

The seams the change touches are two calls that wire `base-again.ts#readBaseAgain` in. The first is the watch's call in `daemon-pull-request.ts#PullRequestSubject.mergeRead`. Four mutants broke it, each run under the cases of `apps/desktop/test/watch-merge.test.ts` whose names hold "again":

1. The read replaced by a base that stands. It failed "merges with a squash where the base's rules allow it alone".
2. The hold taken out.
3. The hold's sentence dropped.
4. The hold noted as a merge asked.

The last three failed "asks no merge where GitHub gives the default branch as the base at the read again". The fourth failed it at the wait for the merge at the next read.

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'const base = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), viewed.url, viewed.base);' 'const base = { stands: true as const, why: null };' --replace 'if (!base.stands) return { ...read, held: base.why };' '' --replace 'if (!base.stands) return { ...read, held: base.why };' 'if (!base.stands) return read;' --replace 'if (!base.stands) return { ...read, held: base.why };' 'if (!base.stands) { this.mergeAsks.set(item.id, { asked: asked.reads, held: base.why }); return { ...read, held: base.why }; }' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts -t again --bail=1'" --out "<scratch>/mutants-watch"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (122.4s)
```

The second seam is the press's call in `daemon-merge-pull-request.ts#MergePullRequestSubject.press`. Two mutants broke it. The read replaced by a base that stands failed "merges at a cleared head into the default branch" of `apps/desktop/test/daemon-merge-pull-request.test.ts`. The refusal taken out failed "refuses a person's press of Merge, with the sentence that names both bases" of `apps/desktop/test/watch-merge.test.ts`.

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace 'const again = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), read.url, base);' 'const again = { stands: true as const, why: null };' --replace 'if (!again.stands) throw new Refused(again.why);' '' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-merge-pull-request.test.ts -t \"again|scenario 2\\)\" --bail=1'" --out "<scratch>/mutants-press"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (61.7s)
```

The change removes, moves and narrows no behaviour a case held.

**The run on the real path of the read (A1, H1).** A probe `test_tmp_base_again.mts` under `<scratch>` imported `apps/desktop/src/daemon/base-again.ts` from the worktree. It called `readBaseAgain` through the person's `gh` (`gh pr view`, run with `execFile` in the worktree in place of `github.ts#ghCall`), read-only, on 2026-12-20, against pull request #1639 of this repository, and printed three lines. Judged as `release/v0.12.0`, the read printed `{"stands":true,"why":null}`. Judged as `main`, it printed the sentence that the base on GitHub is now `release/v0.12.0`. Against pull request 999999, which does not exist, it printed the sentence that Owlery could not read the base again, with `gh`'s line `GraphQL: Could not resolve to a PullRequest with the number of 999999.` No merge was asked.

The runs of the phase, each in `apps/desktop`:

- `pnpm run typecheck` exited 0 at `a35ab230d`'s tree.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/base-again.test.ts test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-merge-pull-request.test.ts test/merge-pull-request-view.test.ts test/merge-pull-request-way-back-view.test.ts` at `a35ab230d` printed `Test Files  6 passed (6)` and exited 0. The first four files are the files the phase changed. The last two are files of the layer `app` that press "Merge" in the built app, a sample of the files that read the phase's paths.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-merge-pull-request.test.ts` at `a35ab230d` printed `Test Files  3 passed (3)` and exited 0, the files of the layer `daemon` the phase changed run slowed once (`docs/testing.md` *The runs of a work item*).
- `node scripts/documents-check.mjs` from the repository's top printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 after the edit of the four documents.
- `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths prints the files of every layer that start a daemon, since every daemon builds the pull request's subject. The phase ran none of them beyond the six files above, and `gaps.md` names them for the broad gate. No `pnpm run test:app` ran either: the broad gate's first run takes every test file, the built-app files among them.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` names `apps/desktop/src/daemon/daemon-pull-request.ts`, 889 lines at `a35ab230d` and 880 at the merge base, as G15 foresaw. The proofer judges it.
