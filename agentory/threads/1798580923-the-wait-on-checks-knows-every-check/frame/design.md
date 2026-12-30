# Design: the wait on a pull request's checks knows every check, and a phase runs the built-app files it owes

The tree as read at `42d690a27`.

## Scope

1. **The wait of a run on a pull request's checks passes only once the list holds each check the caller names, passed, and GitHub has no workflow run of the commit still to end that counts.** `scripts/checks-wait.mjs` reads the workflow runs GitHub lists for the commit beside the checks it lists, and decides as H1 says. The names stand in the command `CLAUDE.md` gives, `check` and `inspection`, as the second *Done when* item of #2128 asks: a workflow that GitHub never started on the commit has no run that could say its check is missing. A run that has not ended says that a check nobody named may still come. Its cases stand in `apps/desktop/test/checks-wait.test.ts`.
2. **What tells the orchestrator of that command says the same.** The bullet of `CLAUDE.md` *Work items across sessions and machines* that opens "A run on the real path has a bound written before it starts" names the ends of the command as H1 has them.
3. **The rule on a phase's run of the built-app files is narrowed, in both editions of `docs/testing.md`, with the count that says why.** A phase and a fix pass run the built-app files they added or changed and those whose cases open a view they changed. Neither runs all of them: the first broad gate does. The count is in `frame/grounding.md` *Facts*, F9 to F13. The comment at the top of `apps/desktop/scripts/tests-reading.mjs` that names the run follows the rule.
4. **The daemon calls no pull request's checks passed while a workflow run of its head has not ended, or ended without passing.** Where the list of an open pull request's head would read `passed` or `none`, the daemon also reads the head's workflow runs, and each run that has not ended or did not pass stands in the pull request's list as H2 says. The line, the notification, the turn of a base, the daemon's stay and the events of the failed checks follow from that list as they do now. The judgment stands in `apps/desktop/src/daemon/head-runs.ts`, whose rule on the runs a merge waits for says which run passed, so the two differ only as item 5 says.
5. **A merge a person gave Owlery waits for every workflow run that can still judge it.** Its merge of a work item's pull request and its two merges of a release take the newest run of a workflow for an event alone. They also wait for an older run that still runs, for an older one that did not pass where another open pull request stands on the same commit, and for the workflows a changed base may owe (H3).
6. **What Owlery says a merge waits for is what it waits for.** This is #2180. The commit of a finding's step holds no merge, so a refused commit of its mark is named by no sentence and ends no wait of the daemon. The step beside a decision whose reversal was not carried out is ended by the person's reversing that decision again, and the sentence then names the reversal alone. One rule counts the marks a merge waits for, and both what the merge reads and what the lists say read it.
7. **The rule on the listing of the test files says what it names for `role-bundle/`.** Both editions of `docs/testing.md` count that folder among the paths that get no built-app file from the listing, and it gets those that `scripts/suite-reads.mjs` names for it.

Out of scope:

- **What the merges of the daemon read of the list.** They go on judging from the checks GitHub lists and from their own read of the runs (item 5), and H2's entries are not theirs to read: such an entry would hold the merge of the base into the branch of a pull request in conflict, which the base makes (`frame/grounding.md` F19).
- **A person's press of "Merge".** It merges on the person's word, and reads neither a failed check nor a running one as a reason to refuse. Handed back as a finding.
- **What `scripts/checks-wait.mjs` knows of two pull requests on one commit and of a changed base.** `gaps.md` *Not done* holds both. The command's caller names its checks, reads its lines and merges by its own hand.
- **The entries `test:app` of `agentory/config.json`.** The later broad gates read the one in `Check inputs`, so it stands.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| #2025: "the rule is kept, narrowed or dropped on that count" | A crafter that the Owl Chain runs in a person's pane on this repository. Its prompt names each heavy command whose input the change touched, and `test:app` is one | The prompt names `test:app`. `docs/architecture.md` *Code runs the order, the orchestrator judges*: "A building stage runs at its end each heavy command whose input its own change touched". A crafter that the daemon runs as a role session runs no built-app file, since its sandbox refuses it (`docs/testing.md` *The runs of a work item*, "leaves to the broad gate each file whose run the sandbox refuses") | The same prompt. The crafter in a pane reads two rules that differ, and may run every built-app file at the phase's end, which costs the minutes of F13 | The sentence of `docs/architecture.md` is the product's rule for every repository, and the count of #2025 is of this repository's files alone. This repository's work items run under the AgenticSeal plugin, whose crafter gets no such prompt | A way for a repository to say that a heavy command is owed at the gate and by no building stage: a value in `config.json`, its reader in the records place, the prompt's lines, the rule in both editions, and their cases | deferred 2026-12-30, #2006: worked at the base and stops: nothing; the prompt names the run at the base too, and costs a stage the minutes the count of F13 gives |
| #2128: "Where it does not, the wait passes only once the list holds `check` and `inspection`, or the names a repository gives it", read here for the word the daemon shows, which the issue does not name. `scripts/checks-wait.mjs` does what the item says (A23) | The daemon reads the list first and the runs second. Every job GitHub had not listed at the first call starts and ends before the second | The word "Checks passed" from the first call. `apps/desktop/src/daemon/watch-waits.ts` has the watch read once more after half a minute | The same word, until that later read | The two calls follow each other at once, so only jobs that end within about a second fall between them, such as skipped ones, and the merges read the runs themselves. To read the runs first would take a call more for every read of a pull request whose checks run or failed, every half minute | The runs read before the list at every read, one call of `gh` more each | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; the next read corrects the word, about 30 s later. The harm the issue names, a merge that stands on checks that never ran, does not come in it: the merges read the runs themselves |
| #2128: "Where it does not, the wait passes only once the list holds `check` and `inspection`, or the names a repository gives it", read here for the word the daemon shows, which the issue does not name. `scripts/checks-wait.mjs` does what the item says (A23) | A workflow run that GitHub starts only once a person approved it (`action_required`), beside a list that is green or empty, in the word the daemon shows. The script waits there (A3) | "Checks passed", or that the pull request is open. `apps/desktop/src/daemon/github.ts` gives the word from the list alone, and GitHub lists no check of such a run. A merge the person gave Owlery is held, and the line says that the workflow waits for an approval (`apps/desktop/src/daemon/head-runs.ts`, "Give that approval on GitHub") | The same word, and the same hold of the merge | Neither entry of H2 fits. As a check that runs it would keep the turn of the base and the daemon for up to six hours, for what only a person ends. As a failed check it would call for a fix where an approval is owed. No run of this repository stands so (`frame/grounding.md` F18) | A state of a check that waits for a person, in the list, the line, the notification, the turn and the stay, with the window's words for it and what an older window draws | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; the word is the base's. The harm the issue names, a merge that stands on checks that never ran, does not come in it: the merge is held and says that an approval is needed, and the script waits |
| #2128: "Where it does not, the wait passes only once the list holds `check` and `inspection`, or the names a repository gives it", read here for the word the daemon shows, which the issue does not name | Two open pull requests on one commit, where the older run of a workflow, of the one, failed and the newer, of the other, passed, in the word the daemon shows | "Checks passed" for both. `apps/desktop/src/daemon/pull-request-checks.ts` leaves out a run of a check that a later one of the same workflow and event replaced | The same word. A merge the person gave Owlery is held and its line says why (A25) | GitHub does not say whose the failed run is, so a word of failure would stand beside the pull request that passed, too, call for a fix there and be one more notification. The merge asks, since it acts without the person | The call of H3 at each read whose word is "Checks passed" and that finds such a run, and a word for a check that failed for one of the two | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; the word is the base's. The harm the issue names, a merge that stands on checks that never ran, does not come in it: the merge the person gave Owlery is held and its line names both pull requests |
| #2128: "a merge that stands on the wait would go in on checks that never ran", read here for the daemon's own merge, which the issue does not name | A pull request whose older run failed, beside another one of the same commit that was closed without a merge before Owlery judged | The merge goes in. The newest run alone counts (`frame/grounding.md` F20) | The same | GitHub names the open and the merged pull requests of a commit and none that was closed (`frame/grounding.md` F21), so nothing tells this failed run from one that was run again, as after an edit of the pull request's body. The checks did run | A second question to GitHub, for the pull requests of the branch in every state, and a hold that only a new commit ends, since a closed one stays | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; the merge goes in at the base too. The harm the issue names, a merge that stands on checks that never ran, does not come in it: the checks ran, and the newest run of the workflow passed on the same commit |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1, the list is green and a check is still to come | Given a head whose listed checks all passed while its workflow run `check` has not ended, when the wait reads it, then it goes on. When a later read finds every run ended and every check passed, it ends at 0, and its lines name every check of that read | a case of `apps/desktop/test/checks-wait.test.ts`, which is the third *Done when* item of #2128. At the base the same answers end the wait at 0 (F3) |
| A2, the run comes before the bound | Given the head of A1 whose run never ends, when the bound comes, then the wait ends at 3, and its first line names the workflow that had not ended | a case |
| A3, a run that waits for an approval | Given a run whose status or conclusion is `action_required` and every listed check passed, then the wait goes on, and at the bound its first line says that the workflow waits for an approval | a case |
| A4, a run ended without passing and no listed check failed | Given the newest run of a workflow for an event concluded as none of `success`, `neutral` and `skipped`, such as a workflow file GitHub could not start, then the wait ends at 1 and names the workflow, its conclusion and its address | a case |
| A5, a failed check comes first | Given a check in `fail` or `cancel`, then the wait ends at 1 naming that check as today, whatever the runs read | the standing cases |
| A6, a rerun and an older run | Given two runs of one workflow for one event, the older failed and the newer passed, then only the newer counts. Given either still running, then the wait goes on, since the two can be two pull requests' of one commit | a case for each |
| A7, a repository without GitHub's Actions | Given a head with no workflow run and at least one check listed, all passed, each named one among them, then the wait ends at 0. Given no check listed, then it goes on as today, unless a listed run ended without passing, which ends it at 1 as H1 has it (A4) | a case for the first; the standing case for the second, with the runs answered |
| A8, runs that do not read | Given that the call of the runs fails, prints what does not read, or does not give every run of the commit, then the wait ends at 2 and says which, and never at 0 | a case for each |
| A9, a pull request of another repository | Given a pull request named by its address and no `--repo`, then the runs read are those of the repository in the address, whatever folder the command runs in | a case that reads the calls the stand-in noted |
| A10, the head moves or the bound comes during the call of the runs | Then the wait ends at 4 or at 3 as it does for its other calls, and the call that is out is ended with it | the standing cases, with the runs among the calls |
| A11, a phase's end | Given a phase that changed a file under `apps/desktop/src/`, when it hands back, then it has run the built-app files it added or changed and those whose cases open a view it changed, or none where there are none, and no run of all of them | a reading of both editions of the rule; the run `frame/plan.md` *Phases* names |
| A12, the daemon in the gap | Given an open pull request whose listed checks all passed or were skipped, and a workflow run of its head that has not ended, when a read of the daemon stores it, then its line reads "Checks running", no notification says that the work item finished, the base's turn is not freed, the daemon stays, and the next read comes after the short wait | a case over the daemon with the stand-in for `gh`. At the base the same answer reads "Checks passed" (F4) |
| A13, no check listed yet | Given an open pull request with no check listed and a run of its head queued, then its line reads "Checks running" and not that its pull request is open and finished | a case |
| A14, the gap ends | Given the pull request of A12, when a later read finds every run ended and passed, then the list holds the checks GitHub lists alone, and the line, the notification and the turn follow as today | a case |
| A15, runs the daemon could not read | Given that the call of the runs fails or does not read, then what GitHub last gave of that head's runs stands, or the list's word alone where the daemon got none since it started, the read counts as answered, and the merges are held by their own read | a case. At the base: the daemon reads no run for the word, `apps/desktop/src/daemon/github.ts` gives `checks` from the list alone |
| A16, no read is owed | Given a pull request that merged or closed, or one of which GitHub lists a check that runs or failed, but for one whose last answer holds a run that failed at that head, then the daemon makes no call of the runs for its word | a case that reads the calls |
| A17, a daemon that starts again, and an older window | A pull request stored with a run in its list is read again at the daemon's start as every followed one is. A window of an older build draws the entry as any check that runs | the shape is the one that stands (H2) |
| A18, a workflow that could not start | Given an open pull request whose listed checks all passed, or that lists none, and whose newest run of a workflow ended with a conclusion H2 counts as not passing, then its line reads "Check failed:" with the workflow's name and waits for the person, one notification says so, and the entry's link opens the run on GitHub. It is an event as any failed check is, which the person can hand to the crafter. The event stands, with its hand-over, while a listed check runs or failed or a call for the runs fails, until the workflow is run again, so it is told once. One that fails again while a listed check still runs or failed is told once every listed check has passed | a case over the daemon for a green list and one for an empty list, and a case of `apps/desktop/test/head-runs.test.ts` over the conclusions. At the base the same answer reads "Checks passed" (F18) |
| A19, the text of such a failure | Given the event of A18, then Owlery makes no call for its text and says that GitHub gave none, also where a check that passed bears the workflow's name, as `check` and `inspection` do here | a case with a passed status `inspection` and a failed run of the workflow `inspection`: the status's title does not stand as the failure's text |
| A20, a rerun is asked | Given the entry of A18, when a person has GitHub run the workflow again, then the line keeps "Check failed:" until the watch's next read, up to five minutes later as for any failed check, and then reads "Checks running". When the run has passed, the entry is gone and A14 holds. When it ended again without passing, the check stands failed again, as a new event with a notification of its own, also where no read fell between the two ends | a case over the three reads, and one with no read between |
| A21, an older run that did not pass | Given a run of a workflow that GitHub cancelled before it listed a job and a newer one of the same workflow for the same event that passed, then no entry stands. Given an older run of it that still runs, then that run's entry stands as one that runs | a case for each. F18 names a head of this repository that holds two runs of the first kind |
| A22, the merges beside an entry | Given an entry of H2, then the merge of the pull request is held or made, and says why, as it would be without the entry, a pull request in conflict with its base among them | the standing cases of the merges. At the base: `apps/desktop/src/daemon/chain/pull-request.ts`, "a named check or an `INSPECTION_CHECK` that GitHub does not list holds the merge only after the base's tip was judged" |
| A23, a check the caller names | Given a list whose every check passed and no run still to end, but without a check that `--check` names, then the wait goes on, and at the bound it ends at 3 and names it. Given that check listed and skipped, with nothing left to run, then the wait ends at 1 and names it, since a skipped check judged nothing. Given no `--check`, then the command ends at 2, says what to give and calls no `gh` | a case for each. At the base #1505 at a5930cc3881d76fa3521df43e0e6de42ecc31a22 ends at 0 with no `check` listed (`trail/rounds/round-1.md` 1) |
| A24, an older run that still runs | Given a merge owed on every other condition, and two runs of one workflow for one event on the head, the older still running and the newer passed, then the merge waits, its sentence names the workflow, nobody is called, and a later read that finds the older ended and passed makes the merge | cases over the answer in `apps/desktop/test/head-runs.test.ts`, and one over the daemon. At the base the runs read as ended and passed (`frame/grounding.md` F20) |
| A25, an older run that failed, beside another pull request | Given the runs of A24 with the older ended without passing, and another open pull request whose head is the same commit, then the merge is held for the person. The sentence names the workflow and the other pull request, and says that Owlery cannot tell which of the two the failed run judged, and the two ways on: to have GitHub run that workflow run again, or to close the other. Given the failed run passed when it was run again, or the other closed, the next read makes the merge. Given no other open pull request on the commit, the merge is made as at the base, with no hold between | a case for each of the four. At the base: F20 |
| A26, that question is not answered | Given the runs of A25 and a call for the pull requests of the commit that fails or does not read, then the merge is not made, the read counts as one that failed, and the next one asks again. A daemon stays for that merge as for any whose read failed | a case |
| A27, a base that was changed | Given a merge owed on every other condition, and a pull request whose base was last changed, by a person or by GitHub when the base's branch merged, after a run of its head for a pull request's event was created, then the merge is held for the person: the sentence says that GitHub may not have started for the new base each workflow it runs there, and that a new commit on the branch, or closing the pull request and opening it again, starts them, and that Owlery then judges the merge again. Given it was opened again after the change and GitHub lists a run created since, or a minute has passed, or every run of the head was created after it, or the head has no run, then nothing of this holds the merge | cases over the two answers, and one over the daemon. At the base `apps/desktop/src/daemon/chain/pull-request.ts` asks of the runs only that each ended and passed, so the merge goes in |
| A28, the merges of a release | Given the settle's pull request or the release's own in the place of A24 to A27, then its merge is held by the same rule, and the release's row says the sentence | a case of each of the two merges over one of the four; the rule itself is held by the cases above |
| A29, a finding's step alone | Given a merge the person gave Owlery that waited for their read of a heavy decision, GitHub not answering, and a step that files an issue for a finding or keeps one in the list, when they read the decision and mark that step taken, and git refuses the commit of the mark, then the lists show no hold of the person's, the daemon with no client stays, and once GitHub answers it makes the merge | a case of `apps/desktop/test/daemon-stay-answered.test.ts`, which is a *Done when* item of #2180. At the base the lists say that the merge waits for that mark and the daemon ends (`frame/grounding.md` F23) |
| A30, a finding's step beside one that holds | Given both marked taken and git refusing the commit, then the sentence reads "your mark of 1 step as taken", the hold is the person's and the daemon ends as it does today | a case, the other half of that item |
| A31, a reversal said again | Given a decision whose reversal was not carried out, which the person reverses again, and git refusing the commit, then the sentence names their reversal alone, "your reversal of 1 decision", whether or not GitHub answers. Given another step they did mark taken beside it, that one is named too | a case with GitHub answering and one without. At the base it adds "and your mark of 1 step as taken" (`frame/grounding.md` F24) |
| A32, the same before the commit is tried | Given the reversal of A31 at a read that judges the merge before Owlery's commit of it, then the stored sentence names the reversal alone too, and the merge waits for it as at the base | a case over the counts and one over the sentence |
| A33, the listing's rule | Given both editions of `docs/testing.md`, then `role-bundle/` stands among the paths that get built-app files, those `scripts/suite-reads.mjs` names for it and not every one, and `src/renderer/index.html`, `src/renderer/themes.css` and `assets/` among those that get none | the listing run on a file of each, as `frame/grounding.md` F25 has it |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The ends of `scripts/checks-wait.mjs`.** Its first line's opening `checks-wait:`, its lines for the checks and the exits 2, 3 and 4 stand. Beside the arguments that stand it takes `--check <name>`, one or more, each the name of a check the wait stands on, and ends at 2 without one. Each read takes the head, the workflow runs GitHub lists for that head, the checks, and the head again, the runs before the checks. Of the runs of one workflow for one event the newest counts, and so does each older one that still runs. After exit 4, the ends of one read come in this order. Exit 1: a check is in `fail` or `cancel`; otherwise a newest run has ended with a conclusion other than `success`, `neutral` or `skipped`, and does not wait for an approval; otherwise, with every named check listed and nothing left to run or to approve, a named check has no `pass`. Exit 0: each named check is listed in `pass`, every other listed check is in `pass` or `skipping`, and no run that counts is left that has not ended or waits for an approval. Otherwise the next read follows. At exit 3 the first line says which named check GitHub did not list, and which workflow had not ended or waits for an approval, where that is what the wait stood on | the orchestrator that runs the command, through `CLAUDE.md` *Work items across sessions and machines* |
| H2 | **A workflow run in a pull request's list.** Where the checks GitHub lists of an open pull request's head would read `passed` or `none`, the pull request the daemon stores and sends holds one more entry of `list` for each run, the newest of a workflow for an event or an older one, that (a) has not ended, its status being other than `completed`, with the `state` `pending`; and for each newest run that (b) ended with a conclusion other than `success`, `neutral` and `skipped`, such as `failure`, `cancelled`, `timed_out`, `startup_failure`, `stale` or none, with the `state` `failed`. A run whose status or conclusion is `action_required` is neither. A run counts only where GitHub counts its jobs among a pull request's checks: not one started by hand, by a schedule or by a call of GitHub's API, nor one GitHub makes itself but for code scanning. The same judgment holds for the merges. The entry has the shape that stands: `name` the workflow's name as GitHub gives it, `link` the run's address on GitHub or null, and `startedAt` when the run's newest attempt began, absent where GitHub gives none. `listCount` counts it, and `checks` reads as the list with it does, `failed` before `pending`. Each read makes the entries anew | the window, `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/shared/notices.ts`, the events of the failed checks, the turn of a base, and a window of an older build |
| H3 | **The runs a merge of Owlery's waits for, and the hold.** For each of its three merges, of the workflow runs GitHub lists for the head: the newest of a workflow for an event has ended and passed, as at the base; no older one, but one that waits for an approval, still runs; and an older one that ended without passing holds the merge where GitHub names, among the pull requests of the commit, another that is open and whose head is the commit, which is asked only where such a run stands and nothing else of the runs holds the merge. Beside the runs: the last of the pull request's changes of base and its reopenings is no change of base later than the creation of a run of the head for a pull request's event. A reopening less than a minute from the Mac's clock holds the merge too, as a wait that ends by itself, until GitHub lists such a run created since. A head with no run for a pull request's event waits for none. An older run that still runs leaves the hold to end by itself. So does a failed run behind a newer one of a fork's, since GitHub names no fork's pull request by its commit. Those three are stored in the shape that stands, `personHold` `check` with `heldForPerson` and the sentence of A25 or A27 in `held`, and for a release as a wait on the check. An answer that does not read is a read that failed | the window and a window of an older build, which draw that hold already, the daemon's stay, and the release's row |

## What the daemon could do beyond the issue

Each part is outside this frame, with its cost.

- **The daemon answers a session's wait on a pull request's checks.** It follows the pull requests of its work items already, so a command in a pane could wait on the daemon's word and spend no call of its own. Cost: a command of the pane's `owlery`, a message of the protocol and their cases, about two phases.
- **The line says which workflow is still to come.** H2 brings the name into the list, and the line reads "Checks running" without it. Cost: a change of the words of `apps/desktop/src/renderer/view/line.ts`, one phase with shots.
- **The daemon counts what each run of a heavy command found that the gate would have found later.** It sees each stage, its commands and the gate, so the count of #2025, which took a reading of 394 work items' records here, would stand by itself. Cost: a record of each run's result, a reader and a place that shows it, two phases or more.
- **A repository says that a heavy command is owed at the gate alone.** The first row of *Cases left out*. Cost: one phase.

## Rule changes

| Rule | Document |
|---|---|
| A phase and a fix pass run, of the built-app files, those they added or changed and those whose cases open a view they changed, and never all of them: the first broad gate runs every one. The rule says how a phase finds the second kind, and the reason stands with the count of F10 to F13 and its date, in one sentence | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |
| The run of every built-app file in one batch is the heavy command `test:app`, which the broad gate's own run, `check` and a person take and no phase or fix pass owes | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |
| A workflow run of an open pull request's head that has not ended counts as a check that runs, and one that ended without passing as a check that failed, wherever Owlery says how the checks stand, since GitHub lists a job that needs another only once that one has ended, and lists none of a run it could not start, but for a run GitHub leaves out of a pull request's checks. Where GitHub gives no runs, its last answer at that head stands | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges* |
| Owlery's merge waits, of the runs that count for a pull request and beside the newest run of each workflow, for an older run of it that still runs, for an older one that did not pass while another open pull request stands on the same commit, and for a new commit or a reopening where the pull request's base was changed after GitHub created a run of its head for a pull request's event, and up to a minute after a reopening for the first run GitHub starts | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *What holds for every workflow*, item 7 |
| The two merges of a release read the runs as that item says, by a link in place of their own words on the newest run of every workflow; and the daemon's calls of `gh` name the open pull requests of a commit and the last change of a pull request's base | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges* |
| The listing names, for a path under `role-bundle/`, the built-app files `scripts/suite-reads.mjs` names for it, and none for the other paths the build copies or runs and no entry's graph reaches | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |

## Statements of a rewritten fact

### R1 when the wait on a pull request's checks passes

*Scope* items 1 and 2.

```
git grep -nE "checks-wait|every check passed|makes three calls" -- CLAUDE.md docs scripts apps/desktop/test/checks-wait.test.ts apps/desktop/test/fixtures/checks-wait
```

| Statement | The build |
|---|---|
| `scripts/checks-wait.mjs`, "Each read takes the pull request's head, its checks in gh's buckets" | rewritten |
| `scripts/checks-wait.mjs`, "It keeps no table of states and no rule for a rerun check of its own" | rewritten, since the newest run of a workflow is now the command's own rule |
| `scripts/checks-wait.mjs`, "The milliseconds between two reads" | rewritten, for the calls a read makes |
| `CLAUDE.md` *Work items across sessions and machines*, "A run on the real path has a bound written before it starts" | rewritten, the ends 0, 1 and 3 alone |
| `apps/desktop/test/checks-wait.test.ts`, "The command `scripts/checks-wait.mjs`, which waits on one pull request's" | rewritten |
| `apps/desktop/test/fixtures/checks-wait/gh`, "The stand-in for `gh` in checks-wait.test.ts" | stands, since it says how the stand-in is reached |
| `scripts/suite-reads.mjs`, the entry of `scripts/checks-wait.mjs` | stands, since the same test file reads the script |

### R2 which built-app files a phase runs at its end

The first two rows of *Rule changes*, and *Scope* item 3.

```
git grep -nE "test:app|in one batch|한 번에 돌" -- CLAUDE.md agentory/config.json docs/testing.md docs/testing.ko.md docs/architecture.md docs/product.md scripts apps/desktop/scripts
```

| Statement | The build |
|---|---|
| `docs/testing.md` *The runs of a work item*, "A phase or a fix pass runs the built-app files in one batch at its end only where", and its Korean edition | rewritten |
| `docs/testing.md` *The runs of a work item*, "Their run in one batch is the heavy command `test:app`, owed where", and its Korean edition | rewritten. The sentence of the paragraph on the paths the build copies is R6's |
| `apps/desktop/scripts/tests-reading.mjs`, "the listing names every file of the layer `app`" | rewritten, the part that says whose run it is |
| `docs/testing.md` *The runs of a work item*, "The broad gate runs the documents' leg first", and its Korean edition | stands, since it says what the gate runs |
| `docs/testing.md` *The runs of a work item*, "A run of the launcher whose words name no test file runs nothing", the row of the job `app` and their Korean edition, and `docs/testing.ko.md` there, "`reading` 작업의 제한 시간은 150분입니다." | stands, since each says what a command or a job runs |
| `docs/product.md` *What we promise*, "Under the routing answer `agentic`, no question holds the run" | stands, since its batch is a batch of questions |
| `agentory/config.json`, the two entries `test:app` | stands, since the command and what the later gates read stay |
| `scripts/gate-course.mjs` and `scripts/suite-reads.mjs`, their comments on the entry `test:app` | stands, since the gate reads the entry as it did |

### R3 what a pull request's checks are read from

The third row of *Rule changes*, and *Scope* item 4.

```
git grep -nE "where GitHub lists no check, .failed|One check of a pull request, as GitHub|none. where the list is empty|listed so far|How many checks GitHub listed|no check is listed, a workflow run|needs another only once|pull request's checks run,|a workflow run of its last commit going on|the most of a row|Every open pull request the daemon follows is read" -- docs/architecture.md docs/product.md apps/desktop/src apps/desktop/measurements
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/protocol-github.ts`, "One check of a pull request, as GitHub last listed it" | rewritten |
| `apps/desktop/src/shared/protocol-github.ts`, "The result of its checks, the newest run of each check read alone" | rewritten |
| `apps/desktop/src/shared/protocol-github.ts`, "How many checks GitHub listed in all" | rewritten |
| `apps/desktop/src/daemon/head-runs.ts`, the comment at its top, "so a run that has listed none of its jobs yet is in no list of checks" | rewritten, for the reader it gains |
| `apps/desktop/measurements/daemon-stay.md` *The calls to GitHub*, the row "the same, its checks passed and a workflow run of its last commit going on" | rewritten: that pull request reads as one whose check runs, so it is read at the short time, with the added call (`frame/grounding.md` F22). A row for a pull request that waits for a workflow run alone comes beside it |
| the same page, "A merge given to Owlery whose check runs is the most of a row", with its share of the limit | rewritten |
| the same page, the row of `build` and "Every open pull request the daemon follows is read too" | rewritten, for the added call of a pull request whose checks passed |
| `apps/desktop/src/daemon/pull-request-checks.ts`, "`none` where the list is empty" | stands, since that part still reads GitHub's list alone |
| `docs/architecture.md` *Overall layout*, "a job that needs another only once that one has ended" | stands, since the later read it tells of still catches a run GitHub starts late |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Where no check is listed, a workflow run that has not ended counts there as a check that runs" | stands, since the turn still counts an answer of the runs that did not read, which the list does not |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "it is in progress while its pull request's checks run" | stands, since what counts as a check that runs is the new rule's to say |

### R4 which workflow runs a merge of Owlery's waits for

*Scope* item 5, H3, the fourth and fifth rows of *Rule changes*.

```
git grep -nE "newest run of each workflow|and of every workflow|whether the newest run|only the one whose last attempt|워크플로마다 가장 새 실행|모든 워크플로의 가장 새 실행|the workflow runs of a commit|커밋의 워크플로 실행과|the runs of GitHub's Actions on the head|whether every run of GitHub's Actions" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, "the newest run of each workflow of GitHub's Actions on that head has ended and passed", and its Korean edition | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, in the rule that opens "Once every work item of a release that is not archived has merged" and in the one that opens "Where a repository's setting", "the newest run of every check and of every workflow", and their Korean edition | rewritten, the part on the workflows |
| the same heading, "the workflow runs of a commit" among what the daemon calls `gh` for, and its Korean edition | rewritten, for the two reads that come |
| `apps/desktop/src/daemon/head-runs.ts`, "whether the newest run of each workflow has ended and passed" and "only the one whose last attempt began last is read" | rewritten |
| `apps/desktop/src/daemon/chain/pull-request.ts`, "whether every run of GitHub's Actions" and "the newest run of each workflow of GitHub's Actions on" | rewritten |
| `apps/desktop/src/daemon/release-close.ts`, "newest run of each workflow of GitHub's Actions at the head ended and passed" | rewritten |
| `apps/desktop/src/daemon/merge-reads.ts`, "the runs of GitHub's Actions on the head" | rewritten, for the added question |

### R5 which marks a merge of Owlery's waits for

*Scope* item 6.

```
git grep -nE "every mark and reversal|.marked. counts|counted neither left nor marked|person's words a merge waits for|how many of the steps counted are marked" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-word.ts`, "the merge waits for every mark and reversal that waits for a commit now" | rewritten |
| `apps/desktop/src/daemon/pull-request-watch.ts`, "and `marked` counts those among them" and "A finding's step is counted neither left nor marked" | rewritten, for the step a reversal said again ends |
| `apps/desktop/src/shared/protocol-github.ts`, "how many of the steps counted are marked taken with no commit of the mark yet" | rewritten, for that step |
| `apps/desktop/src/daemon/chain/says.ts`, "The person's words a merge waits for the commit of" | stands, since it words the counts it is given |

### R6 what the listing names for a path the build copies

*Scope* item 7.

```
git grep -nE "gets no built-app file|빌드한 앱 파일을 꼽지" -- docs scripts apps/desktop/scripts
```

| Statement | The build |
|---|---|
| `docs/testing.md` *The runs of a work item*, "gets no built-app file from the listing", and its Korean edition | rewritten |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that a phase or a fix pass runs every built-app file in one batch at its end | `docs/testing.md` *The runs of a work item*, "A phase or a fix pass runs the built-app files in one batch at its end only where", and its Korean edition | The first broad gate runs every one, and the first row of *Rule changes* says which a phase runs |

Framed 2026-12-30 by framer, before the build.
