# Review round 25: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: d7dadc3f0 against 20d5c14d2
```

This round reads phase 3 alone, issue #2080. Phases 1 and 2 stand on their own branches with their own rounds.

## Findings

### 1. After a Save that names an idle pattern, the sidebar's foot keeps the whole text in a failure's ink once the settings are closed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/renderer.ts:647`, `apps/desktop/src/renderer/renderer.ts:658`, `apps/desktop/src/shared/protocol.ts:431`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_settings.test.ts`, `git grep -n -e "status line, and also" -e "and in the settings that wait on it too" -- apps/desktop/src docs`
```

Why it matters: the handler of `done` hands every `said` to the status line before the settings take it. In the built app, a Save of `relase/*, release/*` and then "Cancel" left twelve lines in the sidebar's foot. The status line grew from 17 to 199 pixels and the list of repositories shrank from 600 to 418. `#status.notice` draws the text in `--state-failed`. It does not name the repository, and its line ends collapse, so the pattern runs into the sentence after it. Opening the settings again and closing them did not clear it. Only a later answer of the daemon, another notice or a reload replaces it.

A person who keeps `release/2.*` on purpose is told in the settings that it can stay, and then reads the same text as a failure for as long as nothing replaces it, also after the branch stands and the sentence is no longer true. `docs/product.md` has the settings name it "as a hint and not as a fault" at each opening, and S36 of `frame/design.md` says that nothing is coloured as an error. The path is that of #2036 and older than this work. This work is what sends a text of this length through it, and for a pattern that is often right.

The search printed the two statements of the fact, the comment above `tell` in `renderer.ts` and the comment of `done` in `protocol.ts`. It is a sample by its words. `docs/design.md` names the place of a refusal alone, which the fix makes true. The status line keeps the words where the settings closed before the answer, which `setup-approval-window.test.ts` holds. With this change in the clone, `menu-dialogs`, `setup-approval-window` and `work-item-menu` passed with the probe, 52 cases, and the status line read "Daemon running, no agent" after the settings closed. The assertion at the end of the block was not run itself.

```ts
// renderer.ts, in `done`. `dialogOpen` and `untell` are imported there already.
    if (answered(message.requestId, null, message.said)) {
      // A dialog that stays open shows the words itself. In the status line they would stand on in the ink of a failure after the person closed it.
      if (dialogOpen()) untell(message.said ?? "");
      return;
    }
// The comment above `tell(message.said ?? "")` ends: "is said here, or in the settings where they are open and wait on it."
// protocol.ts, the comment of `done` ends: "which the window shows in its status line, or in a repository's settings where they are open and wait on it, which then stay open."
// menu-dialogs.test.ts, the case of #2080, after the first `dialogClosed("settings-dialog")` that follows a Save:
    expect(await value<string>(`document.getElementById("status").textContent`)).not.toContain("relase/*");
```

```aicd
verdict: fixed c11e3f76c
answer: the settings alone say it where they stay open, by the record's `untell`. It holds for an idle line of the files to copy too. A dialog that the answer closes, and settings closed before it, still leave the words to the status line: only the settings give their request words of their own, and every other dialog closes at `done`. The case of #2080 reads the status line while the answer stands and after "Cancel", and is red with the line taken out. The break that always takes the words back survived `setup-approval-window.test.ts`, so `branch-owed-window.test.ts` gained a case in `a157d2950`: a delete whose dialog the answer closes keeps the daemon's words in the status line. It is red on that break. `setup-approval-window.test.ts` holds the settings closed before the answer. Its comment that the line still says the first answer had become false and is rewritten, and both editions of `docs/design.md` say it. The record's search, run again, prints nothing. Cases that drive another program: `apps/desktop/test/menu-dialogs.test.ts` "stays open at a Save of a branch pattern that matches no branch": the read of the status line beside the answer stands on the Save's answer, shown reached by the wait for the answer's text and the button; the read after "Cancel" stands on the settings closed, shown reached by `dialogClosed`; `apps/desktop/test/setup-approval-window.test.ts`, the case whose comment changed: the read of the store stands on the answer told in the status line, shown reached by the wait for that text; `apps/desktop/test/branch-owed-window.test.ts` "says in the status line what git left of a delete": the press of "Delete" stands on the menu, shown reached by the wait for it; the press of the dialog's button stands on the loss read, shown reached by the wait for that button; the read of the dialog and of the status line stands on the answer, shown reached by the wait for the line gone, which the lists sent after the answer bring
location: `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/test/menu-dialogs.test.ts`, `apps/desktop/test/setup-approval-window.test.ts`, `apps/desktop/test/branch-owed-window.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 2. No case holds that the settings open without the patterns of the repository they were last open on

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/repository-dialogs.ts:174`, `apps/desktop/test/menu-dialogs.test.ts:347`
evidence: executed `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts` with the call of `showIdleMerges` taken out of `openSettings`, once with the case as it stands and once with the case below
```

Why it matters: the call in `openSettings` is right, and with it the settings opened with an empty text also while git was held. Without it all 21 cases of `menu-dialogs.test.ts` pass, and the settings of one repository open with "No branch of this clone matches" and a pattern that only another repository holds. They say so until their own plan arrives, which is as long as git takes. `docs/design.md` says that the text stands "once the daemon has answered the settings' plan", so this is a stated behaviour of the change that a later edit can take back unseen. The builder names the gap in `trail/phases/phase-3.md`.

The case below was run in the clone. It passed on the code as it stands and failed with the call taken out, on `[true, ""]`.

```ts
// menu-dialogs.test.ts, after line 347, where the settings of `second` last showed `release/*`
    // The settings hold nothing of the last opening until their own plan arrives. The press and the read are one turn of the page, so no answer of the daemon stands between them.
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    expect(await value<unknown[]>(`(() => { [...document.querySelectorAll('${MENU} [role="menuitem"]')].find((item) => item.textContent === "Settings").click(); return [document.getElementById("settings-dialog").open, document.getElementById("settings-merges-idle").textContent]; })()`)).toEqual([true, ""]);
    await app.click("#settings-cancel");
    await dialogClosed("settings-dialog");
```

```aicd
verdict: fixed bf10acb89
answer: the record's case stands in the case of #2080, after the openings that show `release/*`. It is red with the call of `showIdleMerges` taken out of `openSettings`. The sentence of `trail/phases/phase-3.md` that no case watches that call is true of its own commit and no more of HEAD. Cases that drive another program: `apps/desktop/test/menu-dialogs.test.ts` "stays open at a Save of a branch pattern that matches no branch": the press of "Settings" stands on the menu shown, shown reached by `menuShown`; the read of the text shares one turn of the page with that press, so it stands on no state of the daemon; the next opening stands on the settings closed, shown reached by `dialogClosed`
```

### 3. With a remote whose name holds a slash, a pattern that works is told as matching nothing, and one that does nothing is not told

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/shared/protocol-route.ts:122`, `apps/desktop/src/shared/idle-merge-patterns.ts:27`, `apps/desktop/src/daemon/worktrees.ts:132`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_idle.test.ts`, read `apps/desktop/src/daemon/chain/pull-request.ts:260`, `apps/desktop/src/daemon/worktree-bases.ts:170`
```

Why it matters: S16 of `frame/design.md` has a remote's branch matched by its name without the remote. In a clone whose remote is `team/origin` and holds `hotfix/1`, `hotfix/*` is told as matching no branch, and `origin/hotfix/*` is not. The merge of a pull request reads GitHub's own name, `hotfix/1`, so `hotfix/*` holds that merge and `origin/hotfix/*` does not. A person who follows the text and changes the first to the second gets silence, and Owlery can then merge into the branch they meant to keep, which is the harm the issue reports.

The severity is `should` and not `must`, although the second half misses the *Done when* there. It needs a remote with a slash in its name, the pattern is stored and works as typed, and `mergesInto` has read a base this way since before the work. The statement in `gaps.md` *Not done* holds, and names the first half alone. Where the orchestrator defers this finding, `changelog.md` *What to know* owes the limit, since its "Owlery compares the patterns with the branches your clone holds" is not true of such a remote.

`worktree-bases.ts` already reads a base's remote against `git remote`, and `basesOf` holds the same list as `remoteNames`. The replaced line decides one kind of input, a base that is a remote's, and the fix keeps it for a plan that names no remotes.

```ts
// protocol-route.ts. `remotes` is the names `git remote` gives, or none for a daemon of an earlier build.
export function branchOf(base: string, remote: boolean, remotes: readonly string[] = []): string {
  if (!remote) return base;
  const name = remotes.filter((each) => base.startsWith(`${each}/`)).sort((a, b) => b.length - a.length)[0];
  return base.slice((name === undefined ? base.indexOf("/") : name.length) + 1);
}
// worktrees.ts: `WorktreePlan` gains `remotes: string[]`, NAME NOT IN TREE, and `basesOf` returns `remotes: remoteNames`.
// protocol.ts: `workItemPlan` gains `remotes?: string[]`, NAME NOT IN TREE.
// idle-merge-patterns.ts, `mergesInto`, `mergeIntoBase` and `view/route.ts` hand it to `branchOf`, so the settings, the form and the creation read one name.
// idle-merges.test.ts holds a clone whose remote is `team/origin`: `hotfix/*` is not named, and `origin/hotfix/*` is.
```

```aicd
verdict: deferred #2243
answer: The fix changes what the making of a work item and a change of its route answer, which #2080 does not ask for. The issue holds all callers and the tried patch. The limit stands in `changelog.md` and `gaps.md`, in both directions.
```

## Confirmations

What matched: whether the change does what the issue asks. It was answered in these cases: a mistyped pattern, a pattern for a branch to come, a branch GitHub holds and the clone has not fetched, several patterns at once, `~DEFAULT_BRANCH` with a default branch known and unknown, loose and packed refs, a file system that folds case, a remote branch that a local branch's name hides, a local alias of another branch, no branch at all, and a stored pattern as the settings open. In each case of the probe `idleMergePatterns` and `mergesInto`, asked with that one pattern, gave the same answer. The one case that fails is finding 3.

What matched: whether what worked before still works. A Save is stored before git is asked. With git held in the built app, the store held the pattern while the answer waited, "Save" was off and "Cancel" worked. Settings opened again meanwhile held the stored pattern, a second Save was stored, and the first answer closed nothing and said nothing of a pattern the store no longer held. An answer that came after the settings closed was told in the status line. A Save pressed before the plan arrived named each pattern once. Where the connection to the daemon closes, the window loads again (`apps/desktop/src/renderer/renderer.ts:879`), and the settings name the pattern at the next opening.

What matched: whether each caller of `dialog.ts#waiting` reads what it read. Each `Asking` constant of `apps/desktop/src/renderer/` has a dialog of its own, `ask` forgets the dialog's earlier request, and only the settings ask under a copy. So for the callers in `adoptions.ts`, `conversations-dialog.ts`, `records.ts`, `release-dialog.ts`, `removal.ts`, `restore.ts`, `wait.ts` and `work-item-dialogs.ts` the comparison by dialog is the one by object. A `waiting` that never waits turns the case of #2080 red and no other of the four files run. That those callers wait at all is watched by none of those cases, at the base as here, so it is no gap of this change.

What matched: whether the tests protect the change, in a mistyped pattern, a pattern of a remote's branch, a Save a later one replaced, git that fails, the settings opening on a stored pattern and the text giving way to an answer. The one seam no case held is finding 2.

The two shots were opened, and the text stands whole between the hint and the next field in both appearances. It is true, and it is long and hard to read: "it does not keep Owlery from merging there" is the warning the person needs, and it comes last, after two sentences that say all is well. No finding stands on it. This text says the same in fewer lines and puts the warning first: `If you mistyped it, it does not stop Owlery from merging a work item's pull request into the branch you meant to keep. If it is for a branch still to come, or for one on GitHub that this clone has not fetched, leave it: from then on Owlery merges no work item's pull request into that branch.`

The line `case-candidates.mjs` prints: `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`. It stands, since `screenshot-command.test.ts` holds the count and the order of the shots this list gives, and the screenshot run draws each view of it.

Cases that drive another program:

- `apps/desktop/test/menu-dialogs.test.ts` "stays open at a Save of a branch pattern that matches no branch": the typing at lines 324, 335, 342, 351 and 358 and the reads at lines 317, 332, 333 and 350 stand on the settings' plan read, shown reached by `openSettings`, which waits for the ready worktree's sentence that the same draw of the plan writes after the idle text; the reads at lines 327 and 338 stand on the Save's answer, shown reached by the waits at lines 326 and 337; the openings at lines 331, 341, 349 and 357 and in `reopened` stand on the settings closed, shown reached by `dialogClosed` before each; the reads of the store at lines 345 and 361 stand on the Save carried out, shown reached by `dialogClosed` at lines 344 and 360, which the answer alone brings
- `apps/desktop/test/daemon-idle-merges.test.ts` "names each pattern that matches no branch once the Save is kept and told": the reads at lines 43 and 44 and the refused creation at line 47 stand on the Save carried out, shown reached by its answer at line 40; the branch of line 46 is made by a git that has ended
- `apps/desktop/test/daemon-idle-merges.test.ts` "answers a Save of both kinds of patterns": the later Save at line 67 stands on the first one's branches being read, shown reached by the wait for the file `asked` at line 65; the release at line 69 stands on the later Save stored, shown reached by the `inbox` awaited at line 68
- `apps/desktop/test/setup-approval-window.test.ts`, helper `tellsOf`: each read after a Save stands on its answer, shown reached by the wait for the whole text and the button in `tellsOf`
- `apps/desktop/test/screenshots-ready.ts`, helpers `ownSettings`, `idleMergeSettings` and `noMerges`: each shot stands on the text drawn, shown reached by the wait for that text and the field; the next view stands on the pattern taken back, shown reached by the answer and the refresh
- none in `apps/desktop/test/idle-merges.test.ts`, `apps/desktop/test/idle-patterns.test.ts`: git run to its end by each call; `apps/desktop/test/idle-merge-patterns.test.ts`, `apps/desktop/test/repository-settings.test.ts`, `apps/desktop/test/view-settings.test.ts`, `apps/desktop/test/screenshot-command.test.ts`: a function called; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`: the table of views and the comment that lists them

One subject: `apps/desktop/src/renderer/index.html` the page's one document, which gains the element and the style of the text.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the dialogs the menus open over one start of the app, to which the settings of a repository belong.

One subject: `apps/desktop/test/screenshots-views.ts` the table of how each view is reached and left, which gains one view.

## Nits

| What differs | Location |
|---|---|
| H4 has the text say that Owlery "can merge into a branch that stands now and was meant by it". The build says that the pattern "does not keep Owlery from merging there", for the reason `trail/phases/phase-3.md` gives. A person reads the same fact | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the repository's checks over the tree | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` | the orchestrator's broad run |
| Whether the settings hold the text at their width in the themes Register and Desk, whose shots nobody opened | `apps/desktop/test/screenshots-views.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_idle.test.ts`, a clone with loose and packed refs, a branch whose folder differs in case, remotes `origin` and `team/origin`, a local alias and a local branch named `origin/qa`, each pattern judged by `idleMergePatterns` and by `mergesInto` | exit 0; the two agreed on every pattern. With the remote `team/origin` holding `hotfix/1`, `hotfix/*` was idle and `origin/hotfix/*` was not. Beside `Release/1.4` git made `release/1.5` as `Release/1.5`, and `release/*` was idle by both |
| The same file, with 30,000 remote-tracking branches | git's list took 1.1 to 1.6 s, the judgment 33 ms for one pattern and 79 ms for six |
| `node scripts/test-in-electron.mjs test/test_tmp_settings.test.ts`, the built app with a git that holds the list of branches on demand | exit 0; the results stand under finding 1 and the second `What matched:` line |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts`, the call of `showIdleMerges` taken out of `openSettings` | exit 0, 21 passed: no case failed |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts test/held-dialogs.test.ts`, `waiting` answering for any dialog | exit 0, 33 passed: no case failed. The comparison by object at the base was held by no case of these files either |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts test/held-dialogs.test.ts test/merge-ask.test.ts test/work-item-menu.test.ts`, `waiting` always false | exit 1, 1 failed of 69: the case of #2080 in `menu-dialogs.test.ts` |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts test/setup-approval-window.test.ts test/work-item-menu.test.ts test/test_tmp_settings.test.ts`, with the fix of finding 1 and the case of finding 2 | exit 0, 52 passed; the status line told of the daemon again once the settings closed |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts`, with the case of finding 2 and the call of `showIdleMerges` taken out of `openSettings` | exit 1: the case failed on `[true, ""]` |
