# Review round 4: 1798314458-a-renamed-branch-keeps-its-work-item

```aicd
target: d9fb39240, fixes 5e1ab868a..d9fb39240
```

## Findings

### 1. After a rename on GitHub too, the look asks for the old name alone and misses the pull request, which stands on the new one

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-find.ts:221`, `apps/desktop/src/daemon/pull-request-find.ts:227`, `docs/architecture.md`, `docs/architecture.ko.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts -t "^E[0-9]"`, probes E7, E2 and E5 of `## Probes`
recurs: round-2#1
```

Why it matters: `boreOn`, the function round-2#1 stood in, no longer sets the old name aside where the clone holds a branch of the new name that it did not push since the rename. `pushedAs` then gives the old name alone. A person who pushed a branch, opened its pull request by hand, renamed the branch on GitHub, ran `git branch -m` and fetched without `--prune` has both names in the clone, and the pull request stands on the new one. The work item finds neither that pull request nor its merge until the next push. Before this work the look gave the new name there (E7, "with no earlier name read"), and `docs/architecture.md` says that a work item whose own name stands on the remote is looked for. The push itself goes right: `gh` lists nothing on the old name, and it goes to the new one. The state needs a branch with no records or with no upstream; with both, the records tell, and with the upstream set to the new name nothing is missed. The same is met where the person pushed the branch to the new name before the rename (E2), and after a rename there and back with the middle name pushed (E5).

The fix gives the look the new name second, and only where the branch there holds this clone's push under the old name and the local branch holds all of it. A colleague's branch of the name holds no such push, so E1 and E6 stay as they are.

```ts
// boreOn, whose map and return type take `own: boolean` beside `remote` and `name`; in place of `bore.set(branch, { remote, name });`
      // The branch of the new name there is this one's too where it holds that push and this branch holds all of it, as after a rename on GitHub.
      const own = refs.has(tracking(branch)) && !(await gitIn(folder, ["merge-base", "--is-ancestor", sent, tracking(branch)])).failed && (await holds(folder, branch, (await git(folder, ["rev-parse", tracking(branch)])).trim()));
      bore.set(branch, { remote, name, own });

// branchRefs, in place of its return's `bore` and `recordedOwn`
  const bore = await boreOn(folder, asked);
  // return { bore, ..., recordedOwn: new Set(branches.filter((branch, index) => held[index]?.own || bore.get(branch)?.own)), ... }

// BranchRefs, after "as a stage's push of a cleared head leaves it", for `recordedOwn`
 * and, of the branches `bore` holds, those whose own name's remote-tracking
 * branch holds what this clone pushed under the earlier name and nothing the
 * branch does not hold, as a rename on GitHub leaves it

// apps/desktop/test/hand-push.test.ts, in the describe of #1937; red at the target
    it("gives the look the new name too where the branch was renamed on GitHub as well and fetched with no prune, and pushes there", async () => {
      for (const upstream of [true, false]) {
        const of = await renamed({ upstream });
        git(of.origin, "branch", "-m", of.old, NEW);
        git(of.worktree, "fetch", "--quiet", "origin");
        expect(await of.names()).toEqual([[of.old, NEW], of.old]);
        of.gh.answer("list", { out: "[]" });
        expect((await pushWorkItem(of.place, of.bounds)).branch).toBe(NEW);
        expect(of.onRemote()).toEqual([`${NEW} ${of.tip()}`]);
      }
    });
```

```text
docs/architecture.md, after "Where the remote holds the branch under both names, ... where the first gave none.":
The same goes for a branch renamed in git, where the branch of the new name there holds what this clone pushed under the old one and nothing the local branch does not hold, as after a rename on GitHub.

docs/architecture.ko.md, after the same sentence:
git에서 이름을 바꾼 브랜치도, GitHub에서 함께 이름을 바꾼 뒤처럼 리모트의 새 이름 브랜치에 이 클론이 옛 이름으로 올린 커밋이 들어 있고 로컬 브랜치에 없는 커밋은 없으면 그렇게 찾습니다.
```

```aicd
verdict: fixed ac8d376d0
location: `apps/desktop/src/daemon/pull-request-find.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `gaps.md`
answer: The snippet, its case and both sentences are taken. The docstrings of `BranchRefs`, `pushedAs` and `boreOn` say the new part too. The case is red on the code before the fix, at its first read of the look's names. It has one part more: another person's commit on the branch of the new name, which keeps the look on the old name alone, since no case held the second condition. Mutants: without the check that the branch there holds this clone's push, "goes on to the old name where the remote's branch of the new name is another person's" fails, and without the check that this branch holds all of it, the new part fails. Left: a branch of the new name that another person made at this clone's pushed commit or later on this branch, with no commit of their own, cannot be told from this one's, and the look asks for it second. `changelog.md` was read against the change and stays true. The nit is corrected in `gaps.md` with the record's words. Cases that drive another program: none in `apps/desktop/test/hand-push.test.ts`: git and the stand-in for `gh`, each run to its end before the next line, and the push the case awaits
```

## Confirmations

Round 3 left no finding to confirm. The inspector's four grounds are answered by `cea3b7df3`, and each answer holds.

What matched: with one open pull request on the old name, a push goes there and leaves a colleague's branch of the new name as it stood, though this branch merged it (E1), and so does a colleague's branch at the middle one of two renames (E6). The look gives the old name alone in both, so it cannot take the colleague's pull request. The same goes where this clone pushed the new name before the rename, by this branch once or twice or by another branch (E2).

What matched: a push of the new name by this clone since the rename has the push go to the new name, whichever of the clone's branches it sent (E3). That is this clone's own push, as the rule states.

What matched: after a rename back, the push goes to the first name, whether the middle one was never pushed, pushed by hand with no pull request, or is a colleague's (E5).

What matched: O1 to O6, B1 to B7 and C1 to C3 of the rounds before give what they gave in round 3.

What matched: each of the two parts of the new condition fails a case of `apps/desktop/test/hand-push.test.ts` when taken out.

What matched: the replaced sentences hold. The changelog's "After a push from the Changes tab" and "The Changes tab then gives you the command" name the one surface that does either. "Your other files", with `docs/product.md` and its Korean edition, and "unless Owlery still has an answer or a route of yours to commit there", with both editions of `docs/architecture.md` and the comment of `renamed-routing.ts`, say what `ownChange` does. The two comments of `daemon-branch-follow.ts` and both editions say what `read` counts. The box `new` of `user-flow.md` holds for a work item with no records. The docstring of `boreOn`, that of `branchRefs` and both editions give the new condition as the code has it.

What matched: no sentence of this work claims that a push never lands on another person's branch of the new name. The changelog and the documents say where a push goes on to the old name, and `gaps.md` names the state that is left.

Cases that drive another program: none in `apps/desktop/test/hand-push.test.ts`: git and the stand-in for `gh`, each run to its end before the next line, and the push the case awaits

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the range does not touch it, and the file still holds the pull request of a work item alone.

One subject: `apps/desktop/src/renderer/index.html` the range does not touch it, and the file still holds the window's page and its styles.

## Nits

| What differs | Location |
|---|---|
| "It is the same with no rename, and the orchestrator files it for later" names no issue, and it is filed. In its place: "It is the same with no rename: #2134." | `gaps.md` *Not done*, the last paragraph |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target: it is labelled `unverified`, which is honest | `gaps.md` *Not verified* | the broad run |

## Probes

Each ran in a clone at the target, from `apps/desktop`, over a bare repository as the remote. The file `test_tmp_own.test.ts` is the round's own and is in no commit. The stand-in for `gh` lists one open pull request on the name the row gives and none on another.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts`, O1 to O6, B1 to B7, C1 to C3 | as in round 3 |
| The same file with `-t "^E[0-9]"`: E1 a colleague's branch of the new name, merged in; E6 the same at the middle name | push and look on the old name, the colleague's branch unmoved |
| E2 the new name pushed by this clone before the rename, once, twice, and by another branch | the pull request on the old name: push and look on it. The pull request on the new name: the push goes there, and the look misses it |
| E3 the new name pushed since the rename, by another branch, and by this one before and since | push and look on the new name |
| E5 a rename back, the middle name not pushed, pushed by hand, a colleague's | the push goes to the first name. The look gives it, but with the middle name pushed by hand it gives the middle one alone and misses the pull request |
| E7 the branch renamed on GitHub and in git, fetched with no prune | the push goes to the new name. The look gives the old name alone with no upstream or the old one, and the new name with the upstream set to it |
| The snippet of finding 1 and its case in a copy of the clone, with `test/test_tmp_own.test.ts test/hand-push.test.ts test/pull-request-find.test.ts test/pull-request-send-head.test.ts test/renamed-branch.test.ts` | 112 cases pass. The look finds the pull request in E7, E5 and E2 but for another branch's push, and E1 and E6 are unchanged |
| The condition of line 221 read from 0 and not from the rename, then the line taken out, each with `test/hand-push.test.ts` | one case fails for each |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | names `apps/desktop/src/daemon/daemon-pull-request.ts`, 985 lines, 980 at the base, and `apps/desktop/src/renderer/index.html`, 2276 lines, 2275 at the base, as in round 2 |
