# Review round 2: 1798314458-a-renamed-branch-keeps-its-work-item

```aicd
target: 83e6f9e68, fixes 44dedeeec..83e6f9e68
```

## Findings

### 1. After a rename, a push can add the person's commits to a colleague's branch, and the work item takes the colleague's pull request for its own

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-find.ts:219`, `apps/desktop/test/hand-push.test.ts:437`, `frame/design.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts`, probes O1, O2 and O3 of `## Probes`
regression: round-1#1
```

Why it matters: the unit is `boreOn`, which `f8f1218f0` added. The frame has a push go on to the name the branch bore before "where the branch holds what stands there", the fix built that and one more way to tell, and the defect came from both: neither says whose the remote's branch is. `docs/architecture.md:563` has the rule right. It counts such a branch only where "this branch was pushed to" it.

- **O1 and O2, the push goes through.** The commit the remote's branch stands at is in the local branch's history, which `holds` takes as proof. It is also so where the person merged a colleague's branch, or checked it out, and then gave their own branch another name to keep the two apart. The person's next push from Owlery went to the colleague's branch as a fast-forward, and into the pull request that stands on it. No push of this clone had ever gone there. With no earlier name read, the same push goes to the new name.
- **O3, the push is refused for good.** The branch was pushed once, the remote deleted it, and a colleague pushed other work under the name. After a fetch the last push of this clone still stands in the log of the remote-tracking branch, and `holds` finds that commit in the local branch. Git refuses each push as no fast-forward, and its hint is to pull the colleague's work in. The new name was free.

In all three, `pushedAs` gives the colleague's branch, so the look finds the colleague's pull request and has it stored with the work item (`belonging`, read by the probe).

The snippet takes a push of this clone as the one sign, and only while the remote's branch still holds what that push sent. It keeps what the replaced lines handled but one: a branch of the person's own that another clone pushed. Such a push then makes a branch of the new name, as `changelog.md` can say. The case at `hand-push.test.ts:437` pins the wrong rule and turns. The case of another person who committed on the work item's own branch stays. With the snippet in the clone, O1, O2 and the fetched O3 push to the new name, and of the 48 cases of the three files run, the one at 423 alone fails, on the line 439 that turns. O3 before a fetch is still refused, since the clone does not know of the colleague's push yet, and git says to fetch.

```ts
      const [sent = ""] = (await gitIn(folder, ["log", "--walk-reflogs", "--no-show-signature", "--max-count=1", "--grep-reflog=^update by push", "--format=%H", tracking(name), "--"])).printed;
      // A branch another person pushed under the name can stand in this one's history too, as one it merged or was checked out from, so only a push of this clone tells, and only while the remote's branch still holds what it sent.
      if (sent === "" || (await gitIn(folder, ["merge-base", "--is-ancestor", sent, tracking(name)])).failed || !(await holds(folder, branch, sent))) continue;

// The docstring of boreOn, from "and where the":
//   and where this clone never pushed the branch there, or the remote's branch holds what it
//   pushed no more: it is another person's by then, though the branch can hold its commits
//   (`renamed-branch.ts#holds`).

// hand-push.test.ts:437, in place of the two lines on a branch that is "its own":
//   Another person's work that the branch took in makes the remote's branch no more its own.
//   expect(await read()).toEqual([[], NEW]);
// and one case of O3: pushed, deleted on the remote, pushed anew by another person, fetched: [[], NEW].

// frame/design.md, Out, the sentence on an upstream of another name:
//   ... or where it is a name the branch bore before, this clone pushed the branch there, and the
//   remote's branch still holds that push.
```

```aicd
verdict: fixed 83a854e24
answer: An earlier name counts only where this clone pushed the branch there and the remote's branch still holds that push. The snippet is taken with one thing more: the push has to fall within the time the branch bore the name (`Borne`, `pushedWhile`), read from the branch's own log, since a push of an earlier branch of the same name can stand in this one's history too. The replaced lines decided four kinds of remote branch. Kept: one this clone pushed (`apps/desktop/test/hand-push.test.ts` "goes on to the branch of the remote its pull request stands on") and one on which another person committed since ("goes on with the work item's own branch where another person committed on it"). Dropped: one whose tip the branch merely holds, which is the defect, and with it the person's own branch pushed from another clone, which the clone cannot tell from another person's, so the push goes to the new name. O1 and O2 stand in "never goes to a branch another person pushed under the name", O3 in "goes to the new name where the remote deleted the branch". Before the fetch git refuses O3's push and nothing lands on the colleague's branch. The case at 437 turned. Mutants: each guard taken out failed a case but the check for no push at all, which is equivalent: git then answers for no commit and the name is passed over the same. The window already names the branch a push went to (`apps/desktop/src/renderer/view/hand-git.ts:51`). One case of round 1's fix, "is not another branch that bore the name before", failed in one run when a second passed between two of its commands; it now gives them one time. Cases that drive another program: none in `apps/desktop/test/hand-push.test.ts`: git and the stand-in for gh, each run to its end before the next line, and the push the case awaits; `apps/desktop/test/renamed-branch.test.ts`: git, run to its end before the next line, and the module, whose promise the case awaits
location: `apps/desktop/src/daemon/renamed-branch.ts`, `apps/desktop/src/daemon/pull-request-find.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `frame/plan.md`
```

### 2. On a remote that is not GitHub, every push after a rename is refused, and the sentence gives no way on

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/hand-push.ts:123`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts`, probe O4 of `## Probes`
regression: round-1#1
```

Why it matters: the unit is `nameOf`, which `f8f1218f0` has reached for a renamed branch too. The frame says nothing of a remote that is not GitHub, the fix asks `gh` for the pull requests of the old name wherever it stands, and the defect came from there. A branch that keeps its name is pushed to such a remote without `gh`. After a rename each push from the Changes tab is refused: "Owlery pushes to … only where GitHub lists one open pull request of this repository on it, and it could not list them". The same holds on GitHub for a person with no `gh`. That is true, and it does not say what to do. In O4 the push went through once the person had run `git push --set-upstream origin` with the new name by hand. To refuse is right, since Owlery cannot tell whether a pull request stands on the old name. The sentence owes the way on. It serves an upstream of another name as well.

```ts
    if (error instanceof UpstreamUnlisted) throw new Error(`${NOT_PUSHED}: Owlery pushes to ${error.upstream} on ${remote}, the name the branch has there, only where GitHub lists one open pull request of this repository on it, and it could not list them: ${error.message.replace(/\.$/u, "")}. To push to the branch's own name instead, run ${codeSpan(`git push --set-upstream ${shellQuote(remote)} ${shellQuote(place.branch)}`)} once.`);
// The cases of hand-push.test.ts that hold this sentence's end take the new words.
```

```aicd
verdict: fixed 83a854e24
answer: The refusal ends with the record's command, the remote and the branch quoted for a shell, and says to run it once in the worktree. It stands for an upstream of another name too. `apps/desktop/test/hand-push.test.ts` runs the printed command over a real remote with a gh that knows no GitHub host, on a branch whose name holds a quote and a dollar sign, and the next push goes to the new name with no call of gh. It fails without the quoting and without the `--set-upstream`. In the built app, `apps/desktop/test/hand-git-view.test.ts` presses push, reads the command as drawn and as a selection copies it, runs that text in a shell and presses push again. The sentence is an answer to the person's press alone: the chain's stage has a sentence of its own, which holds no command. Cases that drive another program: `apps/desktop/test/hand-git-view.test.ts` "draws the command of a refused push of a branch renamed in git without its backticks": the read of the head at 477 stands on the commit of the new name, shown reached by `until` at 476; the press at 479 stands on the tab drawn at that head, shown reached by `app.until` at 478; the reads at 482 and 483 stand on the refusal, shown reached by `app.until` at 480; the press at 486 stands on the tab drawn at the head, shown reached by `app.until` at 485; the read of the remote at 488 stands on the push's answer, shown reached by `app.until` at 487
location: `apps/desktop/src/daemon/hand-push.ts`, `apps/desktop/test/hand-git-view.test.ts`, `changelog.md`
```

### 3. The changelog says two things of the follow and the push that are false in a state a person can be in

```aicd
severity: should
kind: acted-on record
location: `changelog.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts`, probe O1 of `## Probes`; executed `git grep -n -F -e "takes it only where that branch holds" -e "Where one open pull request stands on it, your next push"`, which printed the changelog's two lines alone; read `apps/desktop/src/daemon/daemon-branch-follow.ts:206`
```

Why it matters: a person reads the changelog to know what a push will do.

- "Owlery … takes it only where that branch holds the last commit Owlery knows of the work item's." False where Owlery knows no commit, as after a restart with the folder gone: a branch whose `routing.md` names the old branch is taken.
- "Where one open pull request stands on it, your next push from Owlery goes to it." False once finding 1 is repaired, where the branch was pushed from another clone, and where a colleague's pull request stands on the name.

```text
Owlery reads the new name from git's own log, and takes it only where a commit or the work item's records tell that the branch holds this work.

- The branch keeps its name on GitHub. Where you pushed it there from this clone and one open pull request stands on it, your next push from Owlery goes to it. Otherwise the push can make a branch of the new name there, as where another branch of yours has taken the old name.
```

```aicd
verdict: fixed 83a854e24
location: `agentory/threads/1798314458-a-renamed-branch-keeps-its-work-item/changelog.md`
answer: Both sentences are replaced. The first is the record's text. The second says that the push "can go on" to the old name and otherwise "can make" a branch of the new name, since a branch another local branch or work item has taken, and one whose records name it, go other ways than the plain rule. A line on a remote that is not GitHub is added for finding 2. The `git grep` of the evidence prints neither sentence in the changelog. The nit is corrected in `trail/phases/phase-1.md` with the record's words.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: with an upstream or none, and with records or none, a push after a rename goes to the branch the pull request stands on, and the look reads the same name (P3, and `apps/desktop/test/hand-push.test.ts:379`). What the fix adds beside it is findings 1 and 2.

```aicd
confirms: round-1#2
```
What holds: neither P2 nor P6 is followed or named, and the sentence is the one of a branch with no rename. The right branch is followed after a squash of the whole branch, a reset to an older commit, an amend, a rebase, a `git pull --rebase`, a commit made between the last read and the rename, and a `gc` that dropped what those left behind, both where the daemon read the branch before and where it started after (F).

```aicd
confirms: round-1#3
```
What holds: P7 waits, and the sentence says that no commit holds the change (`apps/desktop/src/daemon/renamed-routing.ts:265`).

```aicd
confirms: round-1#4
```
What holds: P5 is followed. `apps/desktop/test/renamed-routing.test.ts:228` holds it for `core.autocrlf` and for the attribute.

```aicd
confirms: round-1#5
```
What holds: `apps/desktop/src/renderer/shared.ts:614` draws the sentence by `withCode`, and `apps/desktop/test/branch-owed-window.test.ts` holds the command, its face and the text of a selection.

```aicd
confirms: round-1#6
```
What holds: with the follow's `queueChange` calling its step at once, `apps/desktop/test/daemon-branch-follow.test.ts:235` fails on one look where it expects none, and the file's other 11 cases pass. The answer is right that the round's sketch could not fail: a read of a work item under a rename in the window is dropped before the look.

What matched: no push of Owlery's is by force and none is offered, so nothing on the remote is overwritten. A push goes past an old name that another work item stores, that is the work item's base, or that a local branch bears, and past one a stale remote-tracking branch still shows, since GitHub lists no pull request on it (O5, `apps/desktop/test/hand-push.test.ts:403`). The remote is the one `pushTarget` gives, so a branch on a fork's remote is not read, and a fork's pull request is not counted.

What matched: where another local branch bears the old name, the push goes on to the old name only for a branch whose upstream holds its records (O6). That is the work item's own branch and its pull request. Without records it goes to the new name. In both, the answer in the Changes tab names the branch it went to, "Pushed … to … on origin." (`apps/desktop/src/renderer/view/hand-git.ts:51`), so the person sees it.

What matched: the merge of the base lost no sentence of either side and added none in the two editions of `docs/architecture.md`, `docs/design.md` and `docs/product.md`, compared sentence by sentence with both parents. The work item's rules hold against the tree as merged.

One narrow state keeps a sentence that is not exact, and the command it gives works: where the daemon read a head, that head was amended, every log was cut by `git reflog expire --expire=now --all`, and the branch was then renamed before the next read, the view says that the log tells of no rename.

Cases that drive another program:

- `apps/desktop/test/daemon-branch-follow.test.ts` "is not looked for while another change of the repository is under way": the rename at 247 stands on git held in the hook of the other work item's delete, shown reached by `until` at 246; the reads at 249 stand on reads of the branches that began after the rename, shown reached by `more` at 248; the read at 253 stands on the delete's answer and the commit of the row, shown reached by the answer at 251 and `followed` at 252
- `apps/desktop/test/branch-owed-window.test.ts` "says in the work item's view that its branch was not made": the reads of the command, its text and its selection stand on the lists of a branch that is gone, shown reached by `window.until` on the drawn `code` element before them
- none in `apps/desktop/test/branch-follow.test.ts`, `apps/desktop/test/renamed-branch.test.ts`, `apps/desktop/test/renamed-routing.test.ts`: git, run to its end before the next line, and the module, whose promise the case awaits; `apps/desktop/test/hand-push.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts`: git and the stand-in for `gh`, each run to its end before the next line; `apps/desktop/test/pull-request-find.test.ts`, `apps/desktop/test/view-decisions.test.ts`: functions of the module

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the fixes pass one more value to two calls, and the file still holds the pull request of a work item alone.

One subject: `apps/desktop/src/renderer/index.html` the fixes add one line of style beside the rule it extends, and the file still holds the window's page and its styles.

## Nits

| What differs | Location |
|---|---|
| "The commit each line of git's log holds, which can tell the two apart, is not read" was true as phase 1 closed and is not since `122abb7fe`. `gaps.md` sends a reader there for the limits of the build. In its place: "Round 1 closed this: the commit tells the two apart." | `trail/phases/phase-1.md` *Limits* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target: it is labelled `unverified`, which is honest | `gaps.md` *Not verified* | the broad run |

## Probes

Each ran in a clone at the target, from `apps/desktop`. The files `test_tmp_*` are the round's own and are in no commit.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts` | P1 to P8 of round 1, written again: P2 and P6 name no branch, P3 keeps the old name in its four cases, P5 is followed, P7 waits, and P1, P4 and P8 are as in round 1. F: a branch rewritten in seven ways before the rename is followed, by a daemon that read it before and by one that started after. With every log cut before the rename it is followed after a start alone, and with every log cut after the rename it is not, as git then tells of none |
| `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts` | O1, a colleague's branch of the name merged in before the rename, and O2, one checked out and renamed: `pushedTo` gives the colleague's branch, and the push stood on it with the person's commit. O3, the name taken by a colleague since: the push is refused, fetched or not. O5, the remote's branch deleted and still shown: the push goes to the new name. O6: the old name with records, the new one without. In O1, O2 and O3 the same refs with no earlier name read give the new name |
| The same file with a stand-in for `gh` that exits 1 as on a remote that is not GitHub (O4) | refused with the sentence of finding 2, and pushed to the new name after `git push --set-upstream origin` with it by hand |
| The snippet of finding 1 in the clone, then `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts test/hand-push.test.ts test/pull-request-send-head.test.ts` | 47 of 48 cases pass, and the case at `hand-push.test.ts:423` fails. O1, O2 and the fetched O3 push to the new name |
| In `daemon-wiring-work-items.ts` the follow's `queueChange` calls its step at once, then `node scripts/test-in-electron.mjs test/daemon-branch-follow.test.ts` | the case at 235 fails, 11 pass |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | names `apps/desktop/src/daemon/daemon-pull-request.ts`, 985 lines, 980 at the base, and `apps/desktop/src/renderer/index.html`, 2276 lines, 2275 at the base |
