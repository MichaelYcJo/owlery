# Review round 3: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

```aicd
target: c2f463e56, fixes 10c4659fe..c2f463e56
```

The round is a verifying round. It read round 2's record first, then the fix diff `10c4659fe..c2f463e56`: the case of `apps/desktop/test/release-dialog.test.ts` that keeps the plan of a typed version (2b37fecb7), the paragraph of `docs/architecture.md` and `docs/architecture.ko.md` with `gaps.md` and `changelog.md` (17435eaed), the close blocks of round 2 (de462ad10), and the orchestrator's correction row of `frame/plan.md` with the frame's two `to` lines (c2f463e56). The range holds no merge of the base. The round carried from rounds 1 and 2 where the follow, the press, the dialog's plan and the release's subjects live, and the lines the two commands of this repository's `CLAUDE.md` *Review* printed at `10c4659fe`. It re-derived every verdict on the fix diff, and it followed the case's calls into `release-dialog.ts`, `daemon-releases.ts`, `milestones.ts`, `refresh-press.ts` and the stand-in `release-gh.ts`, which the diff does not change.

## Findings

### 1. The case counts the plan of the release's version, which the dialog asks at its opening for the setup a hand-over runs, as a dropped plan where that plan's call is noted after the count is taken, so the case can fail with no plan dropped

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/release-dialog.test.ts:212`, `apps/desktop/test/release-dialog.test.ts:214`, `apps/desktop/test/release-dialog.test.ts:218`
evidence: read `apps/desktop/test/release-dialog.test.ts:199`, `apps/desktop/test/release-dialog.test.ts:207-230`, `apps/desktop/src/renderer/release-dialog.ts:147-150`, `apps/desktop/src/renderer/release-dialog.ts:235-240`, `apps/desktop/src/renderer/release-dialog.ts:293-303`, `apps/desktop/src/renderer/view/release.ts:71`, `apps/desktop/src/renderer/view/release.ts:212-217`, `apps/desktop/src/daemon/daemon-releases.ts:178-188`, `apps/desktop/src/daemon/daemon-releases.ts:461-470`, `apps/desktop/src/daemon/milestones.ts:76-93`, `apps/desktop/test/release-gh.ts:46-63`, `docs/testing.md:115`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is the case "keeps the plan of the version typed when a read of the open release's milestone fails, and when one reads another issue, since a read moves no release (round 1's finding 1)", which the fix pass of round 2's finding 1 changed. The frame's W1 has the dialog ask, at an opening that draws a "Hand over", the plan of the release's version for the setup a hand-over runs, and phase 3 built that as a `planRelease` (A20). The fix counts each `planRelease`'s read of the milestones as a drop of the typed version's plan, and the defect comes from that count, which cannot tell the setup's plan from the typed one's.

The case's comment at `:212` says the plan's read of the milestones by title is "the one call of the case that lists the milestones in every state". That is not so. The case before it ends with "Hand over" still offered on #10 (`:199`). So when this case opens the dialog, its first draw finds a line that hands over and calls `askSetup` for version 0.8.0 (`release-dialog.ts:150`, with `setup: null` and no setup request at the opening, `view/release.ts:71`). That `planRelease` calls `milestoneTitled` (`daemon-releases.ts:187`), whose call opens with `api repos/{owner}/{repo}/milestones?state=all` (`milestones.ts:76-79`), the prefix `planReads` counts. The case does not wait for that plan's answer. It waits for the typed version's plan (`:216`) and takes the count (`:218`). The daemon runs both plans at once, with no turn between them (`daemon-releases.ts:461-470`), and each runs `git remote` and `git ls-remote` before its call of `gh`. The setup's plan starts first, by the typed plan's wait of `PLAN_WAIT_MS` (150 ms) and the case's typing. Where the setup's two git processes take that much longer than the typed plan's, which a loaded machine can make so, the typed plan answers first. The count then misses the setup's call, the call is noted later, and `expect(planReads()).toBe(asked)` fails by one with no plan dropped. A calm run shows the setup's call before the count, which matches the fix pass's passing runs. `docs/testing.md:115` has a case read after an act only once the sign that the daemon answered the act has come. That clause names the daemon's record, its store and git, not the stand-in's calls, so this finding stands on the false red and not on the clause. The row's sentence "A hand-over's work item copies no ignored file, then runs: …" (`view/release.ts:216`) is that sign for the setup's plan: the daemon answers only after `milestoneTitled` has returned, and the stand-in notes a call before it answers (`release-gh.ts:63`).

The count catches a drop otherwise, as *Confirmations* says. The fix below takes the count once both plans have answered and corrects the comment. A search on `state=all` in the case found no other caller: `openRelease` and the opening's step `milestone` also call `milestoneTitled` (`daemon-releases.ts:241`, `:404`), and the case presses neither.

```ts
// apps/desktop/test/release-dialog.test.ts, the case at :207, in place of the comment at :212 and the lines :214 to :218
    // A plan reads the milestone of its version by its title through `milestones.ts#milestoneTitled`, the one call of the case that lists the milestones in every state. Two plans read so before the count: the plan the dialog asks at its opening for the setup a hand-over runs, since the row offers "Hand over" on #10 (W1), and the plan of the version typed. A plan the dialog drops and asks again adds one such call, whenever the drop lands.
    const planReads = (): number => gh.calls().filter((call) => call.startsWith("api repos/{owner}/{repo}/milestones?state=all")).length;
    await openDialog();
    // The row says the setup once the daemon answered that plan, and the stand-in notes a call before it answers, so its call stands among the calls by then.
    await app.until(`${says}.some((sentence) => sentence.startsWith("A hand-over's work item"))`, "the setup a hand-over runs");
    await put("release-version", "0.9.0", "input");
    await app.until(`${plan} !== "" && !${plan}.startsWith("Asking")`, "the plan of the version typed");
    const planned = await text("release-plan");
    const asked = planReads();
```

The snippet keeps the rest of the case as it stands. The round ran no load and no snippet, so the fix pass shows the case red again as contract rule 15 asks, for instance with the same `agentic mutate` run over the comparison of `showRelease`.

```aicd
verdict: deferred #1707
answer: The finding is the third of the chain round-1#1, round-2#1 and round-3#1, so under `CLAUDE.md` *Review* the fix passes from this round take the open `must` findings alone; this `should` is filed as #1707 (`milestone 10: tests, measurements and cost`), with the round's proposed wait before the count. The case's count still fails at a dropped plan; the defect is a red without a defect under load.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the case presses the sidebar's refresh through `pressRefresh(app, "page")` at both reads (`apps/desktop/test/release-dialog.test.ts:221`, `:224`), which waits for the button at rest before it presses and for the press's own request to end (`apps/desktop/test/refresh-press.ts:26-31`), as `docs/testing.md:118` asks. Each wait after a press is a wait of `app.until` under its bound for a state, so the case waits for each row it reads. The count replaces the read of the plan at each draw. The `answer:` lists what the replaced lines decided, a drop at the draw of the failed read and one at the draw of the read of #11, and the count keeps both. A drop sets the plan to null and draws "Asking what the release takes…" in the same draw (`apps/desktop/src/renderer/release-dialog.ts:88-90`, `apps/desktop/src/renderer/view/release.ts:280`), and the case's waits for each row see that draw. The wait for the plan as typed (`:227`) then lasts until the re-asked plan answers, and the stand-in notes the call before it answers. So a drop's call stands among the calls before `:228` reads them. The fix pass's `agentic mutate` claim (3 mutants, 3 red) is read as a claim and not run again. Finding 1 is a regression in the count; read.

```aicd
confirms: round-2#2
```
What holds: issue #1706 stands open, labelled `bug`, in `backlog: later`. The paragraph of `docs/architecture.md:546` and its Korean twin at `docs/architecture.ko.md:546` say an archived work item counts where the archive kept its folder, and that the row offers "Hand over" again for the issue of one whose folder was removed, a defect #1706 holds. `gaps.md:14` and `changelog.md:7` name #1706. The correction row at `frame/plan.md:78` opens with the correction row's words and names the two `to`s, and each `to` at `frame/design.md:116` and `:121` is the line its document holds, compared whole. Round 2's searches, run again at `c2f463e56`, print the two documents, the two `to`s, `changelog.md:7` and round 2's own record; executed.

What matched: whether the fixes do what the issue asks. The fix diff changes a test case and the sentences that state the narrowing of an archived work item. The issue's second and third items stand as rounds 1 and 2 read them, and the narrowing now has an issue on the tracker; read, and `gh issue view 1238` and `gh issue view 1706` executed.

What matched: whether what worked before still works. The fix diff changes no file under `apps/desktop/src` and no case but the one of finding 1; read.

What matched: whether the count can miss a dropped plan where two drops fall inside the plan's wait of `PLAN_WAIT_MS`. It cannot. `askPlan` clears the timer of the drop before it and sends once (`apps/desktop/src/renderer/release-dialog.ts:293-303`), so two drops that close together add one call. The case expects the count unchanged (`apps/desktop/test/release-dialog.test.ts:228`), so one call fails it as two would. A drop adds no call only where the version field is empty or the window's lists no longer hold the repository, and neither holds in the case. The `answer:`'s reading of the first two mutants as two drops folded into one call is read as a claim, and its verdict does not stand on it; read.

What matched: the seams the fix diff touches. The diff changes no code under `apps/desktop/src`. The case calls into `apps/desktop/test/refresh-press.ts`, which the diff does not change, and the documents' paragraphs keep their check line, so no seam is broken; read.

What matched: the two commands of this repository's `CLAUDE.md` *Review* print at `c2f463e56` the lines rounds 1 and 2 judged, with `origin/release/next` at `981dbb11e` as in round 2. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/src/renderer/index.html` (2063 lines, 2059 at the merge base) and `apps/desktop/src/renderer/renderer.ts` (944, 942). `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the three `paired` lines and the one `unasserted` line of round 1. No line is new, so the round adds no line for either, and the changed case of `release-dialog.test.ts` is no candidate; executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' check over the target, which the build labels for the broad run; the round ran none of them (contract rule 2) | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/gaps.md` *Not verified* | the orchestrator, by its broad run `node scripts/gate.mjs` |
| The read and the press against GitHub itself from the built app (the issue's second and third items) | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/questions.md` Q2 | the owner, in the run of #1239 |
| How often the setup's call of finding 1 is noted after the count on a loaded machine; the round reasoned the order from the code and ran no load | `apps/desktop/test/release-dialog.test.ts:218` | the fix pass, which takes the count after the row says the setup |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, in `<root>`, with `origin/release/next` at `981dbb11e` | named `apps/desktop/src/renderer/index.html` (2063 lines, 2059 at the merge base) and `apps/desktop/src/renderer/renderer.ts` (944, 942); exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, in `<root>` | the three `paired` lines and the one `unasserted` line rounds 1 and 2 judged; exit 0 |
| `git grep -n -F 'no work item of the release was made from' c2f463e56 -- docs agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone` and the same with `릴리스의 작업이 만들어지지 않은`, in `<root>` | `docs/architecture.md:546`, `docs/architecture.ko.md:546`, the work item's `frame/design.md:116` and `:121`, its `changelog.md:7` for the English words, and round 2's record |
| `git grep -n -F '#1706' c2f463e56 -- .`, in `<root>` | the two documents' paragraphs, `frame/design.md:116` and `:121`, `frame/plan.md:78`, `gaps.md:14`, `changelog.md:7` and round 2's record |
| A Python comparison, in `<root>`, of each `to:` line of the work item's `frame/design.md` with each line of `docs/architecture.md` and `docs/architecture.ko.md` | the English `to` equals the line of `docs/architecture.md`, and the Korean one the line of `docs/architecture.ko.md` |
| `gh issue view 1706 --json number,title,state,labels,milestone` | open, `bug`, milestone `backlog: later` |
