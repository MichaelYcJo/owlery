# Review round 2: 1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed

```iadd
target: c095b3ed642558b6e871d9552df2b53bcad2f946 against origin/release/v0.5.0
```

This round reads the range the rounds had not read, `9378d3e3..c095b3ed`. That range holds round 1's fix pass (`1e3a7937` to `96ef35c4`), the merge of the base `765a180c`, which took #64, #66 and #969's test fix, phase 2 (`101e39b4..ae828abf`), phase 3 (`d707686c..45e360a0`) and the orchestrator's fold `c095b3ed`. The merge was read with `git show --remerge-diff 765a180c`. It answers each finding round 1 closed and reviews phases 2 and 3 as new code. Carried from round 1, and not re-derived: where the press, the judgment and the control live (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/renderer/merge-pull-request.ts`), and that `ghStandIn` of `apps/desktop/test/chain-run.ts` is the `gh` the cases give. Every verdict below was reached at the target.

## Findings

### 1. The README says a press of "Merge" merges only while the inspection is cleared, and says nothing of the hotfix branch's merge that phase 2 built

```iadd
severity: should
kind: promise not shown
location: `README.md:91`, `README.ko.md:91`
evidence: executed `git grep -n -F "inspection is cleared at that head" c095b3ed -- . ':(exclude)agentory/threads'` (README.md:91 alone), `git grep -n -F "그 head에서 검수가 합격인" c095b3ed -- . ':(exclude)agentory/threads'` (README.ko.md:91 alone), and the plugin's `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`; read `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:48`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:116`, `apps/desktop/src/shared/merge-offer.ts:71`
```

Why it matters: *Scope* item 4 (`frame/design.md:48`) asks the README's paragraph "The verdict is a check" and its Korean edition to say that a person's press "merges only while the inspection is cleared at the head or on a hotfix branch". Phase 1 wrote the sentence before the hotfix arm existed. Phase 2 then made the press merge on a hotfix branch with no cleared inspection (`merge-offer.ts:71`, `daemon-merge-pull-request.ts:140-145`), and left the sentence as it stood. At the target, `README.md:91` says the press merges "only while the pull request is open and no draft, its head on GitHub is the branch's head, and the inspection is cleared at that head", and `README.ko.md:91` says the same. A person who reads the README is told that nothing in the app merges without a cleared inspection, which is false on every hotfix branch. The two searches above printed no other statement of these words outside the work item's records. They are a sample, since a statement in other words escapes them.

The chain check also prints, at the frame's `## Rule changes`:

```text
agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:116  this `to` repeats a passage of `README.md`: 10 of its runs of 15 words stand there, one of them "the pull request is open and no draft, its head on github is the branch's"
```

The `to:` at line 116 is the press's rule in its home, `docs/iadd.md` *What holds for every workflow* item 7. After the settle the README keeps a second copy of its conditions, and the copy is already stale, which is the cost the notice warns of. Round 1's fix pass kept the copy on the grounds that item 7 holds no press until the settle. The settle writes item 7 in the same release, before the release branch reaches `main`, so a reader on `main` meets both together. The fix below names the hotfix exception, which *Scope* item 4 asks for, and cites item 7 for the conditions, which ends the copy.

```md
**The verdict is a check, and never an approving review.** Owlery writes no review, and it merges a pull request only where the person chose the merge destination for its work item, only into the base the person chose it into, only where that base is none of the branches the person merges, which are the repository's default branch, whatever its settings hold, and the branches the patterns its settings list match, and only while the inspection is cleared at the pull request's head and every check GitHub lists on that head has passed, the check `inspection` having concluded `SUCCESS`, since a neutral or skipped one judged nothing ([docs/iadd.md](docs/iadd.md#a-work-items-route)). A person's press of "Merge" in a work item's view is that person's own merge, made through their `gh`, so none of those conditions holds it. It merges into whatever base the pull request names, while the inspection is cleared at the branch's head or the branch is a hotfix branch, under the conditions [docs/iadd.md *What holds for every workflow*](docs/iadd.md#what-holds-for-every-workflow) item 7 gives the press, and GitHub's own rules on the base, its required checks among them, decide the rest.
```

```md
**판정은 검사이고, 승인 리뷰가 아닙니다.** Owlery는 리뷰를 쓰지 않으며, PR을 머지하는 것은 사람이 그 작업의 목적지로 머지를 골랐고, 그 PR이 사람이 그때 고른 base로 가고 그 base가 사람이 머지하는 브랜치(저장소의 기본 브랜치는 설정이 무엇을 담든 늘 들고, 저장소 설정이 담은 패턴에 맞는 브랜치가 더해집니다)가 아니며, PR의 head에서 검수가 합격이고 GitHub가 그 head에 늘어놓는 검사가 모두 통과했으며 그중 검사 `inspection`이 `SUCCESS`로 끝난 동안뿐입니다. `NEUTRAL`이나 `SKIPPED`로 끝난 것은 아무것도 판정하지 않았기 때문입니다([docs/iadd.ko.md](docs/iadd.ko.md#작업의-경로)). 사람이 작업 화면에서 "Merge"를 누르는 것은 그 사람 자신의 머지이고 그 사람의 `gh`로 하므로, 위의 조건은 그 누름을 막지 않습니다. 누름은 PR이 가리키는 base가 무엇이든 그리로, 브랜치의 head에서 검수가 합격이거나 브랜치가 hotfix 브랜치일 때 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](docs/iadd.ko.md#모든-워크플로에-성립하는-것) 항목 7이 누름에 주는 조건 아래에서 머지하고, 나머지는 필수 검사를 비롯한 base에 걸린 GitHub의 규칙이 정합니다.
```

The fix pass reruns the chain check and reads that no notice prints at line 116 for `README.md`. *Scope* item 4 and G10 at `frame/design.md:34` name the paragraph and stay true.

### 2. The built-app case of round 1's finding 2 waits a fixed second for GitHub's refusal to reach the window, so under load it passes against the defect it was written for

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/merge-pull-request-view.test.ts:76-97`, `apps/desktop/test/merge-pull-request-view.test.ts:7-8`
evidence: read `apps/desktop/test/merge-pull-request-view.test.ts:76-107`, `apps/desktop/src/renderer/merge-pull-request.ts:51-73`, `apps/desktop/test/built-app.ts:452`, `docs/testing.md:71`, `docs/testing.md:73`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:89`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/plan.md:92`
regression: round-1#2
```

Why it matters: the unit is the case at `merge-pull-request-view.test.ts:76-107`, which commits `3d255811` and `368d9b49` of round 1's fix pass added. Acceptance row 5 (`frame/design.md:89`) has GitHub's refusal stand under the button "until the next press or the work item's next list", and phase 1's *Verified by* gives that to the built-app case. The fix pass kept the code's refusal by work item, which holds as read at `merge-pull-request.ts:65-73`, and wrote a case to pin it. The defect came from the window having no sign that a refusal has arrived: the case holds `gh pr merge`, opens the other work item, releases the call, waits for the stand-in's process to end, then waits a fixed 1 s (`:93`) before it asserts that the other work item's view shows no refusal (`:94`) and returns to the first work item (`:95`).

The case pins the fix only where the refusal reaches the window inside that second. `takeMergeRefusal` redraws the work item in front, which is the other one, so nothing on screen changes when the refusal arrives (`merge-pull-request.ts:71`). Where the daemon is slower than a second, as under a whole run's load or on the hosted runner, the refusal arrives after the click at `:95`, while the first work item is in front. The round-1 control at `9378d3e3` then draws it too, and the case passes against the defect it was written for. The read at `:94` asserts an absence that holds whether or not the refusal has arrived, so it pins nothing either. `docs/testing.md:71` states that a case waits on a state it can read, and that a fixed wait is wrong for a state a case can read. `docs/testing.md:73` states that a wait for something not to arrive is read where a later message shows the first one came. The orchestrator's fold names this line for this round (`frame/plan.md:92`, point (3)), and it is the class #970 fixes: a state awaited on a span of time.

The fix in code reorders the case, so that every wait is on what the window draws. The refusal is awaited under its own work item first. The absence under the other work item is then read once the refusal is known to have arrived. The return to the first work item shows the refusal outlives the view drawing another work item, which the control at `9378d3e3` drops (`showMerge`'s `refusal.workItemId !== workItem.id`). What the reorder no longer pins is a refusal that arrives while another work item is in front and is stored under the wrong one. To keep that claim, the window needs a sign it sets once it takes a refusal, which no module in the tree offers. The fix pass chooses between the two and names its choice in its `answer:`.

```ts
  it("keeps GitHub's refusal of a press under the button of its own work item, though the view drew another work item since (scenario 5)", async () => {
    const said = "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Pull Request is not mergeable (mergePullRequest).";
    await app.until(`document.querySelector('${LINE}')`, "the work item's line");
    await app.click(LINE);
    await app.until(`document.getElementById("pull-request-act").textContent === "Merge" && !document.getElementById("pull-request-act").disabled`, '"Merge", pressable');
    gh.answer("merge", { err: "GraphQL: Pull Request is not mergeable (mergePullRequest)", exit: 1 });
    const before = merges().length;
    await app.click("#pull-request-act");
    await calledToMerge(before);
    await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(said)}`, "GitHub's refusal under the first work item's button");
    // The other work item's view draws no refusal: read once the refusal is known to have reached the window (docs/testing.md, "A wait for something not to arrive").
    await app.click(OTHER_LINE);
    await app.until(`document.getElementById("view-title").textContent === "Other work" && document.getElementById("pull-request-act").textContent === "Merge"`, "the other work item's view with its Merge");
    expect(await app.evaluate<string>(`document.getElementById("pull-request-refused").textContent`)).toBe("");
    // The first work item's view draws its refusal again, though the view drew another work item since.
    await app.click(LINE);
    await app.until(`document.getElementById("view-title").textContent === "Cleared work" && document.getElementById("pull-request-refused").textContent === ${JSON.stringify(said)}`, "GitHub's refusal under the first work item's button again");
    expect(await app.evaluate<[string, boolean]>(`[document.getElementById("pull-request-act").textContent, document.getElementById("pull-request-act").disabled]`)).toEqual(["Merge", false]);
    // The work item's next press takes its refusal back while it waits for gh: lines 98 to 106 of the target, unchanged.
  });
```

The file's comment at `:7-8` says the refusal stands "though the view drew another work item while `gh` answered". Under the reorder it reads "though the view drew another work item since". The case is shown red against the control at `9378d3e3`, where the second wait for the refusal under the first work item fails.

### 3. The built-app case's wait for the daemon's `gh pr merge` gives up after 15 s, shorter than a wait on a state takes under load

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/merge-pull-request-view.test.ts:34-41`
evidence: read `apps/desktop/test/merge-pull-request-view.test.ts:34-41`, `apps/desktop/test/merge-pull-request-view.test.ts:84`, `apps/desktop/test/merge-pull-request-view.test.ts:102`, `apps/desktop/test/merge-pull-request-view.test.ts:122`, `apps/desktop/test/built-app.ts:452`; executed `git show origin/test/970-built-app-cases-keep-failing-on-the-hosted-runner:agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/design.md` (its *Scope* item 4 and H4)
```

Why it matters: `calledToMerge` polls the stand-in's notes until the daemon calls `gh pr merge`, and throws at 15 s (`:36`). The daemon reaches that call only after a git read of the branch's head, the inspection, the base's prefix, a `gh pr view` and a `gh repo view`, each a process. #970's issue lists five built-app failures on the hosted runner of this release, among them #969's 10 s wait for the daemon's commit. #970's frame sets one bound of 30 s for a wait on a state, the default of `BuiltApp#until`. It moves each shorter bound in the files its search reads at its own build commit. This file is not on the base until this work merges, so that search does not read it. The waits of this work that take `BuiltApp#until`'s default take the new bound with #970's change of `built-app.ts:452`; this one is a loop of its own and does not.

```ts
  /** Waits until the daemon called `gh pr merge` more times than `before`, 30 seconds at most. */
  async function calledToMerge(before: number): Promise<void> {
    const deadline = Date.now() + 30_000;
    while (merges().length <= before) {
      if (Date.now() >= deadline) throw new Error(`gh pr merge was never called: ${JSON.stringify(gh.calls())}`);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the screenshot run shows the view `merged`, with "Archive", "Pull request #13 merged." and the lit inspection, in both appearances. Executed: `ls` of the work item's `screenshots/`, 12 files, `night-watch-dark-merged.png` and `night-watch-light-merged.png` among them. Read: `night-watch-dark-merged.png`, and the view at `apps/desktop/test/screenshots-views.ts`, `merged`.

```iadd
confirms: round-1#3
```
What holds: the two cases hold acceptance row 8's refusals of a work item whose pane runs a stage and of one with no branch. Executed: round 1's probe again in the round's clone, with the guards at `apps/desktop/src/daemon/daemon-merge-pull-request.ts:196` and `:198` each prefixed `false &&`; the two cases failed and 12 passed. The first failed with a `pullRequestMerged` answer where an `error` was expected.

```iadd
confirms: round-1#4
```
What holds: `mergeStateOf` gives no state where `gh` left either field out (`apps/desktop/src/daemon/github.ts:393`), as H4 states, and the case at `apps/desktop/test/pull-request.test.ts:197-198` expects nothing for each field alone. Executed: `test/pull-request.test.ts` passed in the round's clone.

```iadd
confirms: round-1#5
```
What holds: the `to:` texts that add the press to `docs/architecture.md` and its edition cite item 7 for the press's conditions and keep only how the daemon does it. Executed: the chain check prints no repetition notice at those entries. It still prints the notice at line 116, which finding 1 takes up for the README, a file round 1's finding left to the fold.

Round 1's finding 2 is named by finding 2's `regression:` line. Its code holds as read: the control keeps presses by request and refusals by work item (`apps/desktop/src/renderer/merge-pull-request.ts:25-27`, `:65-73`, `:84-86`). Its case is the defect.

What matched: the merge of the base `765a180c` resolved each conflict by keeping both sides, as `trail/phases/phase-2.md` claims. Read with `git show --remerge-diff 765a180c`: the wiring of #64's and #66's subjects and of the press in `apps/desktop/src/daemon/daemon.ts` and `apps/desktop/src/daemon/daemon-handlers.ts`, both renderer imports and refusal takers in `apps/desktop/src/renderer/renderer.ts`, both comments in `apps/desktop/src/renderer/column.ts`, and both style blocks in `apps/desktop/src/renderer/index.html`. Nothing of #64 or #66 was dropped. The interim ids `pull-request-says` and `pull-request-merge-refused` it chose are gone at the target, where phase 3 put the button in #64's elements.

What matched: H2's `hotfix` arm stands after `cleared` and before the refusals (`apps/desktop/src/shared/merge-offer.ts:69-73`). So a draft on a hotfix branch is refused, a cleared head on one merges under `cleared`, and a work item sent with no `hotfix` reads as on no hotfix branch. The press reads the prefix at the work item's base with `basePrefix`, as #64's press and the daemon's reads do (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:140-141`, `apps/desktop/src/daemon/daemon-reads.ts:307`). It appends H5's entry before it stores the merge and answers, with no `await` between (`daemon-merge-pull-request.ts:185-187`). Executed: `test/daemon-merge-pull-request.test.ts`, 14 passed, its hotfix case among them, which reads the entry in the store before the answer and the count in the lists; and `test/merge-offer.test.ts`, `test/view-merge-pull-request.test.ts`, `test/view-records.test.ts`, `test/repositories.test.ts` and `test/pull-request.test.ts`, 116 passed.

What matched: H3 at phase 3. The section holds one element `data-pull-request-says` and one `data-way-back`, which #64's control and the merge button share (`apps/desktop/src/renderer/index.html`, `#pull-request-offer`). The merge button carries `data-pull-request-act` `merge` or `archive` and `disabled` where H2 gives `refused` (`apps/desktop/src/renderer/merge-pull-request.ts:38-47`). The place of the way back shows where H2 gives `refused` or `hotfix` (`apps/desktop/src/renderer/view/merge-pull-request.ts:73`, `:78`). `showPullRequest` shows the shared elements where either control stands (`apps/desktop/src/renderer/column.ts`), and each control writes them only where it stands. This answers round 1's row of `## Not judged` on the shared sentence element. Read.

What matched: the built-app cases this work adds or changes, read for #970's class. In `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, each press follows a wait for its element's state, each wait is on what the window draws with 30 s, and the read of `inspection.md` with git (`:104`) follows the window's sign that the chain rested. In `apps/desktop/test/merge-pull-request-view.test.ts`, each press follows a wait for its element, and the reads of the stand-in's calls follow the window's "Archive". In `apps/desktop/test/screenshots-views.ts`, the views `merge-lapsed`, `merge-hotfix` and `merged` wait 30 s on the drawn button, and the view `merge-conflict` and the leave of each wait on the drawn button with `BuiltApp#until`'s default. The records view keeps the 20 s bound it had on the base, which #970's search reads there. The two files of #64 this work changes change only what their waits read. The exceptions are findings 2 and 3. Read.

What matched: `trail/phases/phase-2.md` claims the scene's twenty-two work items run the sidebar past the status line, and `c810a9bc` scrolls the line of `cleared-again` into sight before its press. The fold hands the overflow to #970. #970's H3 (b) has a press wait until the element at the box's middle is the element, so a press on a covered line fails by its selector and lands nowhere else. Read at #970's branch.

`frame/plan.md` *Judgments of the run*, the row of phases 2 and 3, point (4), says #970's phases "merge before this work". That is a state outside this branch, which rule 19 keeps out of a record. No reader acts otherwise on it, since findings 2 and 3 are this work's either way. `gaps.md` took out the item of `## Not done` on the merged view, which round 1's fix pass made, and no row of `## Not verified` left: both rows were reworded in place. A press the daemon's close ends after GitHub merged on a hotfix branch keeps no entry of H5, since acceptance row 10 has such a press store nothing. No reader breaks on it.

One subject: `apps/desktop/src/daemon/daemon.ts` it is the daemon's root, which builds each subject and wires it, and this work adds the press's import, field, construction, handler entry and close; at 999 lines it stands one line under the limit of 1,000, so the next subject's wiring passes it.

One subject: `apps/desktop/src/daemon/github.ts` it holds every call of the person's `gh` and the reading of what each prints, and this work adds the two fields of `gh pr view` and their read.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its styles, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and this work adds the merge button and its style in #64's elements.

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's root, the table of the daemon's messages and the wiring of its parts, and this work adds one handler and one line of the refusal's routing.

One subject: `apps/desktop/test/pull-request.test.ts` it holds the cases of the pull request's parts that read no daemon, `chain/pull-request.ts` and the calls of `github.ts`, and this work adds one case of the read of `gh pr view`.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run's list to the front and takes it back, and this work adds four views of that list and their leaves.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app files `apps/desktop/test/merge-pull-request-view.test.ts` and `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, the screenshot run and the typecheck at the target: this round read them and ran none, by contract rule 2 and the spawn prompt, with #970's crafter on the machine. The suite stays `unverified`. | `apps/desktop/test/merge-pull-request-view.test.ts`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts` | The orchestrator, at its broad gate's run, as `gaps.md` *Not verified* names it |
| The press merges a pull request on GitHub through the person's own `gh`, GitHub's refusal reaches the button, and a hotfix branch's pull request merges there without a cleared inspection. | `frame/questions.md` Q1 | A person, as `gaps.md` *Not verified* names |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs $(cat <scratch>/logic-list.txt)` in `apps/desktop` of the round's clone at the target, the list `test/merge-offer.test.ts`, `test/view-merge-pull-request.test.ts`, `test/view-records.test.ts`, `test/repositories.test.ts` and `test/pull-request.test.ts`, checked as 5 paths that exist | 5 files, 116 passed, exit 0 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts`, the same clone, after waiting for the launcher's turn | 14 passed, exit 0 |
| The same command with lines 196 and 198 of `apps/desktop/src/daemon/daemon-merge-pull-request.ts` each prefixed `false &&` through the `Edit` tool; `git hash-object` of the file `0eccadd308e5801fb7eafd1ae531254f51972a3e` before, and the same after `git checkout` of it | 2 failed, 12 passed, exit 1: the pane-stage case and the no-branch case, each red (round 1's finding 3) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | six files past the guide of 800 that the change grew: `daemon.ts` 999, `github.ts` 802, `index.html` 1675, `renderer.ts` 829, `pull-request.test.ts` 808, `screenshots-views.ts` 956 |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`, the plugin's | exit 0, before and after this record was written; the notice at `frame/design.md:116` that finding 1 quotes, and the absent `trail/gate.md` and `inspection.md`, which are not this round's. Before the record it named round 1's closes as owing a verifying round; after it, it refuses this record's three findings as open, which is this record's one standing refusal |
