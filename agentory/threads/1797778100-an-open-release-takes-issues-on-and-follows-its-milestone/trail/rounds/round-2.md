# Review round 2: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

```aicd
target: 10c4659fe, fixes 2eaad48a1..10c4659fe
```

The round is a verifying round. It read round 1's record first, then the fix diff `2eaad48a1..10c4659fe`: the comparison of `showRelease` in `apps/desktop/src/renderer/release-dialog.ts` (commit 1ceb6df02), its built-app case in `apps/desktop/test/release-dialog.test.ts` (1ceb6df02, d2b952150), the paragraph of `docs/architecture.md` and `docs/architecture.ko.md` (bec97c6eb), `changelog.md` and `gaps.md` (07c19bd8d), and the orchestrator's correction row of `frame/plan.md` with the frame's two `to` lines and its definition and T3 (10c4659fe). The range holds no merge of the base. The round carried from round 1 where the follow, the press and the release's subjects live, and the list of seams it ran in the phase records; it re-derived every verdict on the fix diff.

## Findings

### 1. The new built-app case presses the refresh button while the request of its first press may still be under way, so its second press can be dropped and the case fail at its 30-second bound

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/release-dialog.test.ts:221`, `apps/desktop/test/release-dialog.test.ts:224`
evidence: read `docs/testing.md:118`, `apps/desktop/test/refresh-press.ts:16-31`, `apps/desktop/src/renderer/refresh.ts:48`, `apps/desktop/src/daemon/daemon-clients.ts:234-245`, `apps/desktop/src/daemon/daemon-clients.ts:282-300`, `apps/desktop/test/release-dialog.test.ts:207-227`
regression: round-1#1
```

Why it matters: the unit is the case "keeps the plan of the version typed when a read of the open release's milestone fails, and when one reads another issue, since a read moves no release (round 1's finding 1)", which the fix pass of round 1's finding 1 added. The frame's phase 3 row of `frame/plan.md` *Phases* gives the dialog's behaviour to `test/release-dialog.test.ts`, and the fix pass, finding no logic unit the frame names, wrote its case there. The case sends both presses of the sidebar's refresh as the page's own `click()` (`:221`, `:224`). `docs/testing.md:118` states that a built-app case presses that button through `apps/desktop/test/refresh-press.ts`, which presses only once the window's earlier request has ended. The window keeps one refresh request at a time and drops a press made while one is under way (`refresh.ts:48`). The daemon answers a `readLists` with `done` only after its read of git and its watch of the pull requests (`daemon-clients.ts:282-300`). It starts the read of the milestones with `void` and does not wait for it (`daemon-clients.ts:244`), and that read sends its own `inbox` when it changes what a window shows. So the row's failure sentence, which the case waits for after its first press, can be drawn before that press's request ends. The case then presses at once, the window drops that press, no read reaches the stand-in's new `milestone-issues.json`, and the wait for `#11` runs out after `STATE_MS`, since the timed read comes only every five minutes. This is the sequence issue #1516 met and that the clause was written for. It likely shows under load and not on a calm run, which matches the build's passing run. The case is not one whose fact is the press as it stands, which the clause excepts. Its fact is the plan kept at a read.

The case can fail on the defect it was written for: the fix pass's `agentic mutate` claim (three mutants, three red) is read as a claim, and the case reads the plan in the same evaluation that sees the row change, while `showRelease` drops the plan and draws "Asking what the release takes…" in the same draw. A fix that presses through `pressRefresh` alone would weaken that: `pressRefresh` returns once the request ends, and a plan dropped and asked again in that time can come back before the next read. So the fix below reads the drop from the stand-in's calls of the plan's read, which a drop adds whenever it lands.

```ts
// apps/desktop/test/release-dialog.test.ts, at the top with the other imports
import { pressRefresh } from "./refresh-press";

// in the case at :207, in place of its body after `const lines = …;`
    // The plan's read of the milestones by title, `milestones.ts#milestoneTitled`, lists every state; a plan the dialog drops and asks again adds one such call, whenever it lands.
    const planReads = (): number => gh.calls().filter((call) => call.startsWith("api repos/{owner}/{repo}/milestones?state=all")).length;
    await openDialog();
    await put("release-version", "0.9.0", "input");
    await app.until(`${plan} !== "" && !${plan}.startsWith("Asking")`, "the plan of the version typed");
    const planned = await text("release-plan");
    const asked = planReads();
    gh.fail("milestone-issues", 1, "HTTP 502: Bad Gateway");
    await pressRefresh(app, "page");
    await app.until(`${says}.some((sentence) => sentence.startsWith("The latest read of the milestone failed") && sentence.includes("HTTP 502"))`, "the row with the failed read");
    gh.write("milestone-issues.json", [...[7, 8, 9, 10, 11].map((number) => ({ number, title: `Issue ${String(number)}`, html_url: `https://github.com/owner/project/issues/${String(number)}`, state: "open" })), { number: 5, title: "Issue 5", html_url: "https://github.com/owner/project/issues/5", state: "closed" }]);
    await pressRefresh(app, "page");
    await app.until(`${lines}.some((line) => line.startsWith("#11 ")) && !${says}.some((sentence) => sentence.startsWith("The latest read"))`, "the row with #11 read");
    // A plan dropped at either read has come back by the time the plan reads as typed again, and its read stands among the calls by then.
    await app.until(`${plan} === ${JSON.stringify(planned)}`, "the plan of the version typed after the two reads");
    expect(planReads()).toBe(asked);
    await app.click("#release-cancel");
```

The snippet drops the helper `after` and the comment above it, which the reads of the plan at the draw needed. The prefix `api repos/{owner}/{repo}/milestones?state=all` is read from `milestones.ts:76` and `:87-93` and from the stand-in's `list` key (`release-gh.ts`). The round did not run the snippet, so the fix pass shows it red against the comparison before 1ceb6df02 as contract rule 15 asks.

```aicd
verdict: fixed 2b37fecb7
answer: The case "keeps the plan of the version typed when a read of the open release's milestone fails, and when one reads another issue, since a read moves no release (round 1's finding 1)" of `apps/desktop/test/release-dialog.test.ts` now presses the sidebar's refresh with `pressRefresh(app, "page")` of `apps/desktop/test/refresh-press.ts` at both reads, as `docs/testing.md` asks of a built-app case, and reads a dropped plan from the stand-in's calls of the plan's read: it counts the calls opening `api repos/{owner}/{repo}/milestones?state=all`, which only `milestones.ts#milestoneTitled` makes in the case, after the plan of 0.9.0 is drawn, waits after the second read until the plan reads as drawn, and expects the count unchanged. The paste-ready fix was taken with its comments in the pass's own words; the helper `after` and its comment are gone. What the replaced lines decided: a drop at the draw of the failed read and a drop at the draw of the read of #11, each read as "Asking what the release takes…" in the evaluation that saw the row change; both kept, since a drop at either draw sets the plan to null and asks again, and the stand-in notes that call before it answers, so the count holds a drop wherever it lands. The press by the page's own `click()` is dropped, which is the defect. Seen red with `agentic mutate` over the comparison of `apps/desktop/src/renderer/release-dialog.ts#showRelease` at 2b37fecb7, its test command `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop`: baseline passed, 3 mutants, 3 red, 0 survived. The comparison before 1ceb6df02, `JSON.stringify(held.releases)`, the one that keeps `milestoneFailure` and the one that keeps `milestoneIssues` each failed at the case's line 228, `expect(planReads()).toBe(asked)`, with `expected 19 to be 18`, and the file's four other cases passed. Under the first two mutants both reads change the compared text and the count rose by one, which reads as two drops less than `PLAN_WAIT_MS` apart that `askPlan`'s `clearTimeout` folded into one call; read, not probed. The file passed once at full speed (the mutation run's baseline) and once slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts`, 5 cases in 17.0 s. No other case of the work item's test files presses the refresh: `git grep -n -E 'refresh-lists' -- apps/desktop/test` prints only files the work item does not change.
```

### 2. The narrowing of an archived work item reaches neither the policy paragraph nor the tracker, so the documents still say "Hand over" is offered only where no work item was made from the issue, and the shipped defect has no issue once #1238 closes

```aicd
severity: should
kind: acted-on record
location: `docs/architecture.md:546`, `docs/architecture.ko.md:546`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/design.md:116`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/design.md:121`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/plan.md:77`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/gaps.md:14`
evidence: executed `git grep -n -F 'no work item of the release was made from' 10c4659fe -- docs agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone`, `git grep -n -F '릴리스의 작업이 만들어지지 않은' 10c4659fe -- docs agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone`, `gh issue view 1238`, `gh issue list --state all --search "archive in:title,body 1238"`; read `apps/desktop/src/daemon/daemon-releases.ts#workItemsOf`, `apps/desktop/src/daemon/daemon-record.ts:186-205`, `apps/desktop/src/daemon/worktrees.ts:323-338`, the plugin's `skills/implement/orchestration.md:116-126`, `docs/roadmap.md` *Releases and the tracker*, tests 5 to 7
```

Why it matters: the caller asked whether the narrowing leaves issue #1238 a gap that must be filed. It does. The correction row of `frame/plan.md:77` narrows "a work item of the release" to an archived one whose folder the archive kept, and says that one whose folder was removed "is not read, and its issue can be handed over again". The code does that: `workItemsOf` and `readRecord` read the issue from `issue.md` in the folder. For such a work item the row then says "#9 Issue 9, with no work item of the release" and offers "Hand over". A press makes a second work item of the issue on a branch numbered `-2` (`worktrees.ts:323-338`), beside the one the archive keeps and can restore. The issue's third *Done when* item names "an issue … that has no work item of the release", and does not name an archive, so the narrowing is the frame's to make. What it leaves is a defect the release ships, by `docs/roadmap.md` test 5's definition: built doing otherwise than a person expects, and showing the person something false.

Two readers act on the records as they stand. First, the paragraph this work adds to `docs/architecture.md` *Code runs the order, the orchestrator judges*, and its Korean edition, say the row "offers 'Hand over' for each open issue that no work item of the release was made from". The archived work item was made from the issue, so the sentence is false for it. A person or an agent that reads the policy document believes no second work item can come from that press, and a later change held to the paragraph would treat the narrowing as a defect. The correction row pins the two `to` lines of `frame/design.md` *Rule changes* to the paragraphs "the documents hold at the fix pass", so the settle and the inspector read the same sentence. Second, the row's grounds say "it stays a gap in `gaps.md` *Not done*", and `gaps.md:14` names no issue. The pull request's body carries `Closes #1238` (the plugin's `skills/implement/orchestration.md:119`), and its other parts stand in #1690 and #1672. Once the release closes #1238, the defect stands only in the body of a merged pull request and in the records the settle removes. No open issue holds it: the search printed only #68, which is unrelated. The searches on the paragraph's words printed the two documents, the two `to` lines, and `changelog.md:7`, whose next sentences already state the narrowing and owe no change. A search on words is a sample (contract rules 12 and 19). No other statement in other words was found in `docs/` or in the work item's records, which the round read whole.

```text
1. File an issue for the defect, after searching the open issues for one that holds it, sorted by docs/roadmap.md
   *Releases and the tracker* tests 5 to 7 (the label `bug` wherever it stands). Its body: an open release's row in the
   dialog "Open a release" names an issue "with no work item of the release" and offers "Hand over" where the work item made
   from it was archived with its folder removed, and a press makes a second work item beside the one the archive keeps.
   The issue stands at the archived work item's branch, which daemon-prerequisites.ts#issueOf reads through git.

2. docs/architecture.md, the paragraph opening "**While a window is connected the daemon reads the issues", after
   "so an issue a person adds to the milestone on GitHub is named there.":
   An archived work item counts where the archive kept its folder; one whose folder the archive removed holds no issue the daemon reads, so its issue is offered again, which issue #<n> holds.

   docs/architecture.ko.md, the same paragraph, after "그래서 사람이 GitHub에서 마일스톤에 넣은 이슈가 그 줄에 나옵니다.":
   보관한 작업은 보관이 그 폴더를 남겼을 때만 셉니다. 보관이 폴더를 지운 작업에서는 데몬이 이슈를 읽지 못하므로 그 이슈에 "Hand over"를 다시 두며, 이 일은 이슈 #<n>이 맡습니다.

3. frame/plan.md *Judgments of the run*: a correction row whose statement is that each `to` of *Rule changes* is the
   paragraph with the sentence of item 2, and whose grounds name issue #<n>.

4. gaps.md `## Not done`, the paragraph opening "A work item of the release whose folder an archive removed": end it with
   "Issue #<n> holds it."
```

```aicd
verdict: fixed 17435eaed
answer: The orchestrator filed issue #1706 for the defect (`bug`, `backlog: later`). The paragraph opening "**While a window is connected the daemon reads the issues" in `docs/architecture.md` gains, after "so an issue a person adds to the milestone on GitHub is named there.", the sentences "An archived work item counts where the archive kept its folder. One whose folder the archive removed holds no issue the daemon reads, so the row offers "Hand over" for its issue again, a defect issue #1706 holds.", and its Korean twin in `docs/architecture.ko.md` gains, after "그래서 사람이 GitHub에서 마일스톤에 넣은 이슈가 그 줄에 나옵니다.", "보관한 작업은 보관이 그 폴더를 남겼을 때만 셉니다. 보관이 폴더를 지운 작업에서는 데몬이 이슈를 읽지 못하므로 그 줄은 그 이슈에 "Hand over"를 다시 두며, 이 결함은 이슈 #1706이 맡습니다."; the paste-ready sentences were split in two and name the row as the one that offers. `gaps.md` `## Not done`'s paragraph opening "A work item of the release whose folder an archive removed" ends "Issue #1706 holds it.", and the sentence of `changelog.md` that states the narrowing ends "a defect issue #1706 holds". The frame's two `to` lines of `frame/design.md` *Rule changes* still carry the paragraphs without these sentences, and the orchestrator rewrites them, as the spawn gave it. The evidence's searches, run again at 17435eaed as `git grep -n -F 'no work item of the release was made from' HEAD -- docs agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone` and the same with `릴리스의 작업이 만들어지지 않은`, print the two documents, which now carry the narrowing beside the words, `frame/design.md:116` and `:121`, the orchestrator's, `changelog.md:7`, which states it, and this round record's own lines that quote them. `node scripts/documents-check.mjs` passed: 8 documents, each with its Korean twin; the test files `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths, `citations`, `file-sizes`, `tests-reading`, `usage-forecast` and `usage-hold`, passed under `node scripts/test-in-electron.mjs` in `apps/desktop`.
location: `docs/architecture.md:546`, `docs/architecture.ko.md:546`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/gaps.md:14`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/changelog.md:7`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `showRelease` compares `held.releases` without `milestoneIssues` and `milestoneFailure` (`apps/desktop/src/renderer/release-dialog.ts:86-87`), so a read of a milestone, one that succeeds or one that fails, drops no plan. The `answer:` lists what the replaced comparison handled. A release that appeared and a release whose kept fields moved still change the text, since the rest of each release is kept whole; a removed release and a change of `repo` are kept by the same text; only the two fields of H1 are dropped, which is the defect. The comment of `ReleaseDialog` (`apps/desktop/src/renderer/view/release.ts:45-52`) and the comment above the comparison say the same. No other place compares the releases' text: `git grep` on `held.releases` found the one comparison. The case can fail on the defect: it reads the plan in the evaluation that sees the row change, and `showRelease` sets the plan to null and draws "Asking…" in that same draw; the fix pass's mutation claim is read as a claim. The case's presses are finding 1, a regression in the unit this fix added; read.

```aicd
confirms: round-1#2
```
What holds: the fix pass took the second route of round 1's paste-ready fix. `changelog.md` and `gaps.md` `## Not done` now say that an archived work item whose folder the archive removed is not counted, and the correction row of `frame/plan.md:77` narrows the definition and T3, which S2 reads through. `worktree-archive.ts#Manifest` (`apps/desktop/src/daemon/worktree-archive.ts:60-73`) keeps no issue's number, as the `answer:` says. Finding 2 is what the narrowing leaves in the policy paragraph and in the tracker, which round 1's finding did not name; read.

```aicd
confirms: round-1#3
```
What holds: both documents' paragraphs and both `to` lines name issue #1690; `git grep -n -F 'later part of issue #1238' 10c4659fe -- .` and `git grep -n -F '#1238의 나중 부분' 10c4659fe -- .` print only round 1's record; executed.

What matched: whether the fixes do what the issue asks. The dialog keeps the plan of a typed version across the follow's reads, which the issue's second item puts on a timer, and the documents send the first item's pick to #1690, as the owner's comment on #1238 and the judgment rows of `frame/plan.md` record it; read, and `gh issue view 1238` executed. The archived work item is finding 2.

What matched: whether what worked before still works. The comparison still drops the plan where a release appeared or moved, which the case "lists the milestone and its issues, plans the version, and opens the release at the press…" holds at `apps/desktop/test/release-dialog.test.ts:116-122` through a release that moved; the other changes of the range are documents and records; read.

What matched: the seams the fix diff touches. The one seam is the comparison's call of `askPlan` in `showRelease`, and the fix pass's `agentic mutate` run over that line, named in its close block, is the claim that holds its break; its replaced text is the seam and its command runs the built-app file that reads it, so the round ran no break again; read.

What matched: the two commands of this repository's `CLAUDE.md` *Review* print at `10c4659fe` the same lines round 1 judged at `2eaad48a1`: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/src/renderer/index.html` (2063, 2059) and `apps/desktop/src/renderer/renderer.ts` (944, 942), and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the three `paired` lines and the one `unasserted` line of round 1. No line is new, so the round adds no line for either; the new case of `release-dialog.test.ts` is no candidate; executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' check over the target, which the build labels for the broad run; the round ran none of them (contract rule 2) | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/gaps.md` *Not verified* | the orchestrator, by its broad run `node scripts/gate.mjs` |
| The read and the press against GitHub itself from the built app (the issue's second and third items) | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/questions.md` Q2 | the owner, in the run of #1239 |
| Whether the second press of finding 1 is dropped on this machine; the round reasoned the race from the code and the clause, and ran no load | `apps/desktop/test/release-dialog.test.ts:224` | the fix pass, which shows its new case red as contract rule 15 asks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, in `<root>`, with `origin/release/next` at `981dbb11e` | named `apps/desktop/src/renderer/index.html` (2063 lines, 2059 at the merge base) and `apps/desktop/src/renderer/renderer.ts` (944, 942); exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, in `<root>` | the three `paired` lines and the one `unasserted` line round 1 judged; exit 0 |
| `git grep -n -F 'later part of issue #1238' 10c4659fe -- .` and `git grep -n -F '#1238의 나중 부분' 10c4659fe -- .`, in `<root>` | round 1's record alone |
| `git grep -n -F 'no work item of the release was made from' 10c4659fe -- docs agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone` and the Korean words `릴리스의 작업이 만들어지지 않은`, in `<root>` | `docs/architecture.md:546`, `docs/architecture.ko.md:546`, the work item's `frame/design.md:116` and `:121`, and, for the English words, its `changelog.md:7` |
| `gh issue list --state all --search "archive in:title,body 1238"` | #68 alone, which is unrelated |
