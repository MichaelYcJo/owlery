# Review round 1: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

```aicd
target: 717a21670 against origin/release/v0.13.0
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `717a21670`, the branch's head after the merge of `origin/release/v0.13.0` that took #1656 and #1661. The round read issue #1107 with `gh issue view 1107`, its body and its comments, and `routing.md`, then the diff and the code it calls, before it opened any other record of the work item.

## Findings

### 1. A settle's pull request that GitHub already reads merged or closed at the view is judged as an open one, against A10

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/release-settle.ts:150-160`, `apps/desktop/src/daemon/daemon-release-settle.ts:95-121`, `apps/desktop/test/release-settle.test.ts:84`, `apps/desktop/test/daemon-release-settle.test.ts:488`
evidence: read `apps/desktop/src/daemon/daemon-release-settle.ts:112-120`, `apps/desktop/src/daemon/release-settle.ts:150-165`, `apps/desktop/src/daemon/base-tip.ts:20-24`, `apps/desktop/src/daemon/release-settle.ts:121-123`; executed the probe `apps/desktop/test/test_tmp_settle_state.test.ts` of `## Probes`, and `gh api "repos/{owner}/{repo}/compare/release%2Fv0.12.0...6ff036335bd0d95bed931e45b2ece576d18332f7" -q '{status,ahead_by,behind_by}'`
```

Why it matters: `frame/design.md` A10 promises that, where a second daemon merged the settle's pull request or a daemon ended after its merge call, "the pull request that reads merged is taken as merged, the daemon asks no second merge of it, and the close goes on". The step reads the pull request open from `gh pr list` alone (`release-settle.ts:121-123`). `mergeSettle` then views it again (`daemon-release-settle.ts:113`) and hands that view to `settleMergeOwed`, which reads its base, draft, checks, inspection and head, and never its `state` (`release-settle.ts:150-160`). The probe gave `{"owed":"read"}` for a view whose state is `merged` and for one whose state is `closed`. So a view that reads merged or closed goes on into the turn's five reads of GitHub and, where they hold, the base read again and `gh pr merge`.

What the person then reads is not what happened. A merged pull request's head lacks the merge commit its base gained, so the comparison holds it first. GitHub's compare of the merged settle #1647's head with its base printed `"behind_by":1`. The row then says "The pull request's head lacks 1 commit of release/v…, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them" (`base-tip.ts:24`) about a pull request that has merged. A closed one goes on to `gh pr merge`, and GitHub's refusal stands as A8's sentence. Each sentence lasts until the next read.

Claimed: `trail/phases/phase-2.md` says "GitHub refuses the merge of a pull request that has merged or closed, and that refusal is A8's sentence", and the docstring of `mergeSettle` says it gives GitHub's words "as it refuses a pull request another daemon merged since the list read it open" (`daemon-release-settle.ts:106-108`). In the code, the comparison holds a merged pull request in the turn, before any merge call. No case of the build gives a view that reads merged or closed under a list that reads it open. The case named A10 lists the pull request as merged, so the step never reaches `mergeSettle` there (`daemon-release-settle.test.ts:547-553`).

The fix reads the view's state before the judgment owes the reads. It does not reach a state that changes while the merge waits for its turn, since the view is read before the turn. In that window the comparison still holds a merged pull request with its own sentence, and GitHub refuses a closed one (A8), as A10's last sentence allows. The docstrings at `daemon-release-settle.ts:106-109` and `release-settle.ts:131-132`, which say the pull request "is open", change with it.

```ts
// apps/desktop/src/daemon/release-settle.ts, settleMergeOwed, its first two holds before the base's
  if (pullRequest.state === "merged") return held(settleSays.mergedSince(pullRequest.number, branch)); // NAME NOT IN TREE: settleSays.mergedSince, added below
  if (pullRequest.state === "closed") return held(settleSays.closed(pullRequest.number));

// apps/desktop/src/daemon/release-settle.ts, settleSays, beside `merged`
  /** GitHub reads the settle's pull request merged at the view that followed the list that read it open, as where another daemon merged it, so Owlery asks no merge of it and the next read fetches the tip that merge made (#1107's A10). */
  mergedSince: (number: number, branch: string): string => `The settle's pull request #${String(number)} merged into ${codeSpan(branch)}, and the close goes on at its next read.`,

// apps/desktop/test/release-settle.test.ts, in "whether Owlery merges the settle's pull request"
  it("holds with no read of GitHub where the view reads the settle's pull request merged or closed, which the list read open (#1107's A10)", () => {
    expect(settleMergeOwed({ ...given, pullRequest: { ...ready, state: "merged" }, reads: null })).toEqual({ owed: false, says: "The settle's pull request #91 merged into `release/v0.12.0`, and the close goes on at its next read." });
    expect(settleMergeOwed({ ...given, pullRequest: { ...ready, state: "closed" }, reads: null })).toEqual({ owed: false, says: settleSays.closed(91) });
  });
```

A daemon case of `apps/desktop/test/daemon-release-settle.test.ts` holds the same through the read: with `merged-91` set while `listed-<settle>` still reads `OPEN`, no `repo view`, comparison or `pr merge` of #91 is asked and the row keeps the sentence above.

```aicd
verdict: fixed 9eeb86fbb
answer: `settleMergeOwed` now holds first on the view's state, as the finding's paste-ready fix gives it, with one difference read against `frame/design.md` A10 and H2: the merged sentence ("The settle's pull request #<n> merged into `<branch>`, and the close goes on at its next read.") is written inline among the function's other holds and adds no `settleSays.mergedSince`, so the pass adds no unit the frame does not hold, and `mergeSettle` calls `readSettleHead` only where the view reads open (`viewed.state === "open" && …`), since GitHub may delete a merged settle's branch and the fetch then throws, which would give the close's sentence of a failed read in place of the merged one. The docstrings of `settleMergeOwed` and `mergeSettle` say the pull request is the one the list read open, and that a view read merged or closed fetches nothing and asks no merge. The fix adds a branch to each of two bodies and replaces no mechanism. The class: every caller of `release-merge.ts#delegatedMerge`, which `grep -rn "delegatedMerge(" apps/desktop/src/daemon` lists, is the close's merge of the release's pull request, which already reads `viewed.state` before it judges (`daemon-release-close.ts:282-283`), and this one. The window between the list that read the pull request open and the view is opened by the daemon case "asks no merge and fetches no settle's branch where the view reads the settle's pull request merged…" of `apps/desktop/test/daemon-release-settle.test.ts`: the stand-in's `listed-<settle>` still reads `OPEN` while `merged-91` makes the view read `MERGED`, and the settle's branch is deleted on the remote with its head kept under `kept-91`; it asserts the merged sentence and no `pr merge`, `repo view`, comparison or base read. Seen red at the code before this pass, the logic case "holds with no read of GitHub where the view reads the settle's pull request merged or closed…" of `apps/desktop/test/release-settle.test.ts` with `agentic red --from fda3de833 --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/release-settle.test.ts -t 'merged or closed'" apps/desktop/src/daemon/release-settle.ts apps/desktop/src/daemon/daemon-release-settle.ts`, which ended `agentic red: red (exit 1 with the paths as fda3de833 holds them, exit 0 at HEAD 98ae86e13; …)`, and the daemon case with the same command over `test/daemon-release-settle.test.ts -t 'GitHub deleted its branch'`, which ended `agentic red: red (exit 1 with the paths as fda3de833 holds them, exit 0 at HEAD 98ae86e13; …)`, its row reading "Owlery could not read the close of release 0.8.0, and reads it again: git fetch exited with code 128: fatal: couldn't find remote ref …" at the old code. Mutants, each red: in `release-settle.ts` the merged hold made `if (false)` and the closed hold removed, under `test/release-settle.test.ts` (`agentic mutate: 2 mutants, 2 red, 0 SURVIVED`); in `daemon-release-settle.ts` the guard made `true && (await readSettleHead(`, under `test/daemon-release-settle.test.ts test/daemon-release-close.test.ts`, red at the daemon case above (`agentic mutate: 2 mutants, 2 red, 0 SURVIVED`, with finding 2's break). No mutant survived. The sentence of `trail/phases/phase-2.md` "GitHub refuses the merge of a pull request that has merged or closed, and that refusal is A8's sentence" stays as it reads of its commit; at HEAD a view that reads merged or closed holds before any merge call, and GitHub's refusal is A8's only where the state changes after the view. The runs at `29c34b35f` in `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts` 21 passed; at `22a3bd124` the same command over `test/release-settle.test.ts test/view-settings.test.ts test/daemon-release-settle.test.ts` printed `Test Files  3 passed (3)`; `pnpm run typecheck` exited 0 over the pass's code.
```

### 2. No case holds what the row says when a read of the settle's merge fails

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-settle.ts:84`, `apps/desktop/src/daemon/daemon-release-settle.ts:112-121`, `apps/desktop/test/daemon-release-settle.test.ts:488`
evidence: executed the break of `daemon-release-settle.ts:84` in `## Probes` with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_settle_state.test.ts test/daemon-release-settle.test.ts test/daemon-release-close.test.ts` in `apps/desktop`; executed `grep -n '"fail-' apps/desktop/test/daemon-release-settle.test.ts`
```

Why it matters: the diff adds a failure path. A view of the settle's pull request, the fetch and the tree of `readSettleHead`, `gh repo view` in the turn, or the view after the merge can throw inside `mergeSettle`. The throw leaves `startSettle`, and the close's `read` keeps "Owlery could not read the close of release …, and reads it again: <gh's words>". `trail/phases/phase-2.md` chose that sentence on purpose, since the settle's own sentence of a failed call says the settle did not start, which is false once its pull request is open. That choice is sound. No case holds it, though. The round broke the seam so that `startSettle` swallows the throw of `mergeSettle` and gives no sentence (`.catch(() => null)` at `:84`). All 31 cases of `daemon-release-settle.test.ts` and `daemon-release-close.test.ts` passed. With that break, a read whose view fails keeps the close's own sentence, which names the settle's pull request as an open pull request the close waits for. The person never reads that a read failed. The only failures the file's stand-in is made to give are `fail-list` and `fail-create` (`:352-353`), both before the merge path.

The stand-in already fails any kind once where `fail-<kind>` stands, and notes the call before it fails, so the case needs no change to the stand-in. The sentence's words are to be confirmed by the case's first run, and the case is to be seen red against the break above.

```ts
// apps/desktop/test/daemon-release-settle.test.ts, in "Owlery's merge of the settle's pull request (#1107)"
  it("keeps the close's sentence of a read that failed, with gh's words, where the view of the settle's pull request fails in a read that judges its merge, asks no merge in that read, and merges at the next (#1107's A1)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start();
    await run.release((release) => release.close?.says?.startsWith("A check on the head of the settle's pull request #91") === true);
    w.set("fail-view", "HTTP 502: Bad Gateway\n");
    w.drop("pending-91");
    await run.release((release) => release.close?.says === "Owlery could not read the close of release 0.8.0, and reads it again: gh pr view exited with code 1: HTTP 502: Bad Gateway.");
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("repo view"))).toEqual([]);
    await run.release((release) => release.close?.says === MERGED);
  });
```

```aicd
verdict: fixed 9eeb86fbb
answer: The case "keeps the close's sentence of a read that failed, with gh's words, where the view of the settle's pull request fails in a read that judges its merge, and merges it once at a later read (A1)" of `apps/desktop/test/daemon-release-settle.test.ts` holds a release whose merge Owlery holds at a read held by a running check, then sets `fail-view` and lets the check pass, and waits for "Owlery could not read the close of release 0.8.0, and reads it again: gh pr view exited with code 1: HTTP 502: Bad Gateway.", then for the merged sentence, and asserts one `pr merge` of #91 in all, at the settle's commit. The paste-ready case's read of the calls at the moment the failed sentence came was replaced by that last assertion, since the next read starts 200 ms later and a read at that moment rests on timing (`docs/testing.md` *Waits*); the first `pr view` after `fail-view` is set is the one that fails, and the view is the first call of `mergeSettle`, so no merge can be asked in the read that failed. The case holds code that stood before the pass, so it was seen red against the break the round named: `agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --replace "return mergeSettle(…);" "return mergeSettle(…).catch(() => null);"` under `env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/daemon-release-close.test.ts --bail=1`, whose mutant's file under `<scratch>/mutants-daemon-release-settle` reads `FAIL … keeps the close's sentence of a read that failed…`, its one failed case. The stand-in's comment names `view` among the kinds `fail-<kind>` fails, which its code already did. The evidence command `grep -n '"fail-' apps/desktop/test/daemon-release-settle.test.ts` now prints `fail-list` and `fail-create` at `:352-353` and `fail-view` at `:578`, the new case's.
```

### 3. The settings dialog still says Owlery never merges into a branch "Branches you merge" matches, and Owlery now merges the settle's pull request into one

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/settings.ts:83-85`, `apps/desktop/test/view-settings.test.ts:67-68`, `apps/desktop/src/shared/protocol-repository.ts:111`, `docs/design.md:521`, `docs/design.ko.md`
evidence: read `apps/desktop/src/renderer/view/settings.ts:83-85`, `apps/desktop/src/shared/protocol-repository.ts:111`, `docs/design.md:521`, `docs/aicd.md:247`; executed `git grep -n -i -E "never merges a pull request" -- apps/desktop/src docs/design.md` and `git grep -n "mergesHint" -- apps/desktop`
```

Why it matters: under the field "Branches you merge", the settings dialog says "Owlery never merges a pull request into the default branch, main, nor into a branch these patterns match" (`settings.ts:84`). The view's case pins that sentence (`view-settings.test.ts:67-68`), and the row of `docs/design.md` *Components and their states* states it (`:521`). With this build, where a pattern matches a release branch and the person gave Owlery the release's merge, Owlery merges the settle's pull request into that branch. `mergeSettle` reads no pattern, as `frame/questions.md` Q2's default gives it. Item 7 of `docs/aicd.md` now says so: "Its only merges into a branch the person merges are a release's pull request into the default branch and, where the release branch is such a branch, the pull request of that release's settle into it". The dialog, on the same screen as the settle's box that phase 3 rewrote, still tells the person the opposite. A person who lists `release/**` to keep every merge into their release branches reads there that Owlery makes none. The docstring of `Repository.personMerges` says the same "into which Owlery never merges a pull request" (`protocol-repository.ts:111`).

`frame/plan.md` *Alternatives considered* row 12 left each further place that states who merges the settle's pull request to the build. The searches of the three phase records looked for "merges no settle", "person merges it", "settle's pull request" and "which you merge", and none of them reaches a sentence that states the rule as "never merges … into a branch these patterns match". The first half of the hint, the default branch, has been false for a release's pull request since release 0.9.0. That part is not this diff's, and the wording below covers it too. The row of `docs/design.md` and its Korean edition are policy text, so the orchestrator adds their operation by a correction row before the fix pass writes them. Where the person's answer to Q2 takes "the pattern holds it", the hint stands as it is and this finding closes with the code that answer asks for.

```ts
// apps/desktop/src/renderer/view/settings.ts:83-85
export function mergesHint(defaultBranch: string | null): string {
  return `Owlery merges no work item's pull request into the default branch${defaultBranch === null ? "," : `, ${defaultBranch},`} nor into a branch these patterns match. Into them it merges only a release's pull request and the pull request of its settle, where you gave Owlery the release's merge in "Open a release…". Write them as a GitHub ruleset does, with commas between them: * matches within one part of a name, ** across /, and ${DEFAULT_BRANCH_PATTERN} names the default branch. Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL.`;
}
```

The two `toBe` texts of `view-settings.test.ts:67-68` take the same words. The docstring at `protocol-repository.ts:111` becomes "into which Owlery merges no work item's pull request, … and only a release's pull request and its settle's where the person gave Owlery the release's merge". The row of `docs/design.md:521` becomes "a sentence says that Owlery merges no work item's pull request into the default branch, named where the daemon read it, nor into a branch the patterns match, and only a release's pull request and its settle's where the person gave Owlery the release's merge, how a pattern is written, …", with its Korean edition. The screenshot run of the view `settings` is owed with it.

```aicd
verdict: fixed 98ae86e13
answer: `mergesHint` now says "Owlery merges no work item's pull request into the default branch[, <name>,] nor into a branch these patterns match. Into them it merges only a release's pull request and the pull request of its settle, where you gave Owlery the release's merge in "Open a release…". …", as the paste-ready fix gives it, with its docstring; the two `toBe` texts and the title of the case in `apps/desktop/test/view-settings.test.ts`, the docstring of `Repository.personMerges` in `apps/desktop/src/shared/protocol-repository.ts`, and the row "The branches you merge of a repository's settings" of `docs/design.md` *Components and their states* with its Korean edition take the same fact. No operation of `frame/design.md` `## Rule changes` and no correction row of `frame/plan.md` *Judgments of the run* holds the two rows of `docs/design.md` and `docs/design.ko.md`, which the finding said the orchestrator would add before the pass; the pass wrote them in the finding's words, since the code they describe changed and the rows would otherwise state the old sentence, and the orchestrator reads that the operations are owed as a correction row. The case was seen red at the old hint with `agentic red --from fda3de833 --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/view-settings.test.ts -t 'hint'" apps/desktop/src/renderer/view/settings.ts`, which ended `agentic red: red (exit 1 with the paths as fda3de833 holds them, exit 0 at HEAD 98ae86e13; …)`. The change is the words of one function's text and adds no branch, and `apps/desktop/src/renderer/repository-dialogs.ts` writes the hint into the dialog as it did, so no mutation run is owed. The evidence command `git grep -n -i -E "never merges a pull request" -- apps/desktop/src docs/design.md` prints nothing now, and `git grep -n "mergesHint" -- apps/desktop` prints its definition, its two calls in `repository-dialogs.ts` and its case. A sample by the words "never merges" and "merges no" across `apps/desktop/src`, `docs`, `README.md` and `README.ko.md` printed the watch's held sentences (`chain/pull-request.ts:138-140`), `merge-into-base.ts:43-44`, `release-opening.ts:57-58`, the route's hint (`renderer/view/route.ts:48`) and `docs/roadmap.md:134`, each about a work item's pull request and true of it, so each stands; the sample reaches no sentence that words the rule otherwise. The screenshot run of finding 4 draws the new hint.
```

### 4. The plan says phase 3's shots were taken after the base that holds #1259 was merged in, and they were taken before it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/frame/plan.md:58`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md`
evidence: read `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/frame/plan.md:58`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/trail/phases/phase-3.md`, `agentory/config.json`; executed `git diff --stat 661f6e6e3 717a21670` and `git log --oneline -3`
```

Why it matters: the row of #1259 in *Overlap with the release* says "Phase 3 takes its screenshot run after the base that holds #1259 is merged in, so the shots are taken once." Phase 3 took the shots of the view `settings` at `20ed748ee`, on a branch that did not hold #1259, and the base was merged in after it, at `717a21670`. That merge's diff changes `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, `index.html` among them, which the `screenshots` entry of `Check inputs` selects. By `CLAUDE.md` *Work items across sessions and machines*, the screenshot run then runs again for the views whose shots the work item commits, here `settings`. The orchestrator reads the plan's row as the run already taken after #1259 and takes none. `trail/phases/phase-3.md` hands the question to the orchestrator, but no later step reads that record for it, and `gaps.md` holds no row for the run. Finding 3, where it is fixed, owes the same run, and #683's merge of the base comes after it, so one run after that merge covers both.

```markdown
| 2026-12-20 | Which frame statement this corrects: *Overlap with the release*, the row of #1259: phase 3 took the shots of the view `settings` at `20ed748ee`, before the base that holds #1259 was merged in at `717a21670`. That merge's diff touches paths the `screenshots` entry of `Check inputs` selects, so the screenshot run of the view `settings` is owed again after the last merge of the base, and the orchestrator takes it and commits its shots in place of phase 3's. | Round 1's finding 4; `trail/phases/phase-3.md`. | `CLAUDE.md` *Work items across sessions and machines* |
```

```aicd
verdict: fixed 22a3bd124
answer: The orchestrator's correction row of 2026-12-20 on *Overlap with the release* gives the run to this pass after the merge of the base at `466832fbd`. `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots`, from the repository's top at `98ae86e13`, which holds that merge and finding 3's fix, printed `182 screenshots in <scratch>/shots` and `Test Files  1 passed (1)`, and exited 0; no suite ran beside it in the worktree. The two shots of the view `settings`, Night watch dark and light, were read: the hint under "Branches you merge" reads in eight lines in a field's hint place, the sentence under "Settle a release once its work has merged" reads as phase 3 wrote it, and "Sessions run under", "Cancel" and "Save" stand inside the dialog. They are committed in place of phase 3's under `screenshots/`, at the paths of this block's `location:` line, which the finding's location does not name. The sentence of `trail/phases/phase-3.md` "The two shots of this phase are committed under `screenshots/`" stays as it reads of its commit; at HEAD the shots under `screenshots/` are this pass's. `changelog.md` takes finding 1's and finding 3's changes in the same commit. No row of `gaps.md` stood for the run, and none is owed after it.
location: `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/screenshots/night-watch-dark-settings.png`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/screenshots/night-watch-light-settings.png`
```

### 5. Item 7 of `docs/aicd.md` states what the settle's commit is a second time, beside the settle's rule of `docs/architecture.md`

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/frame/design.md:124`, `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/frame/design.md:129`, `docs/aicd.md:247`, `docs/aicd.ko.md:247`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.13.0 --root <root> --worktree` from the plugin's root, and `grep -n -o "a commit whose one parent is the release branch's tip[^.]*\." docs/aicd.md docs/architecture.md` with its Korean twin in `docs/aicd.ko.md` and `docs/architecture.ko.md`
```

Why it matters: the chain check printed at `frame/design.md:124`: "this `to` repeats a passage of `docs/architecture.md`: 7 of its runs of 15 words stand there, one of them "a commit whose one parent is the release branch's tip and whose tree is that"". It printed the same notice at `:164` for the `to` of `docs/architecture.md`, which repeats `docs/aicd.md`. Both operations are written, so the definition of the settle's commit now stands in item 7 of `docs/aicd.md` (`:247`, "a commit whose one parent is the release branch's tip and whose tree is that tip's tree without the directories the settle removes") and in the settle's rule of `docs/architecture.md` (`:528`, "… without the directories the removal takes out"). The two already word it apart: "the settle removes" in one, "the removal takes out" in the other. The settle's rule of `docs/architecture.md` states every condition of the merge and is the home of the fact, and item 7 already sends the reader there for "the other conditions". A later change of what the settle's commit is, such as a settle that writes a second commit, edits one and leaves the other. The fix keeps in item 7 the policy point, that a reading of the head by code stands in the place of an inspection, and cites the rule for what that head is. The search above is a sample. It found the two English statements and their Korean editions, and no other.

```markdown
<!-- docs/aicd.md item 7, in place of the two sentences that open "Owlery merges it only where its head" and "That reading stands" -->
Owlery merges it only where its head is the settle's commit as Owlery's code reads it again, under the conditions [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges) states, what that commit is among them. That reading stands in the place of an inspection, since the check `inspection` passes a pull request that declares no work item without judging it.

<!-- docs/aicd.ko.md item 7, in place of the sentences from "Owlery는 그 PR의 head가" to "말하는 것입니다." -->
Owlery는 그 PR의 head가 Owlery의 코드가 다시 읽은 settle의 커밋일 때에만, [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)가 말하는 조건에서 머지하며, 그 커밋이 무엇인지도 거기서 말합니다. 검사 `inspection`은 작업을 선언하지 않는 PR을 판정하지 않고 통과시키므로 이 읽기가 검수의 자리에 섭니다.
```

The `to` of the two operations at `frame/design.md:124` and `:129` takes the same words, by a correction row the orchestrator writes before the fix pass.

```aicd
verdict: fixed 38bde7776
answer: The two sentences of item 7 in `docs/aicd.md` and their Korean edition in `docs/aicd.ko.md` now read as the `to` of the two operations at `frame/design.md:124` and `:129`, which the orchestrator's correction row of 2026-12-20 wrote in place: item 7 cites the settle's rule of `docs/architecture.md` *Code runs the order, the orchestrator judges* for the conditions, what the settle's commit is among them, and keeps that a reading of the head stands in the place of an inspection. `grep -c -F` of each `to` in its file printed 1, and the evidence's search, `grep -n -o "a commit whose one parent is the release branch's tip[^.]*\." docs/aicd.md docs/architecture.md` with its Korean twin, now prints the settle's rule of `docs/architecture.md:528` and its Korean edition at `docs/architecture.ko.md:528` alone, the definition's one home. `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.13.0 --root <root> --worktree`, run from the plugin's root at `29c34b35f`, printed no notice that a `to` repeats a passage, at `frame/design.md:124`, `:129` or `:164`.
```

## Confirmations

What matched: the change does what the issue asks of its remaining parts. Issue #1107's comment of 2026-12-20 hands it Owlery's merge of the settle's pull request where the person delegated the release's merges, with the change of item 7 of `docs/aicd.md`. #918's comment asks for the base read again before the release's merge and the settle's. `startSettle` gives the step `merge` where `releaseMergeOf` reads Owlery's (`daemon-release-settle.ts:70`, `release-settle.ts:123`). `delegatedMerge` reads the base again as its last call before `gh pr merge` for both merges (`release-merge.ts:62-65`). Item 7 now states both, read at `docs/aicd.md:247`. The other *Done when* items stood before this work, `DaemonOptions.runDir` names `releases.json` (`daemon.ts:46`), and #1259's note in the release's body stays out, as the frame's *Scope* names it for a follow-up.

What matched: what worked before still works. The close's merge moved into `release-merge.ts#delegatedMerge` with the same reads, judgment, refusal sentence, turn and view after, read side by side with the removed lines of `daemon-release-close.ts`. Two things changed: `gh repo view` now runs inside the turn and not before it, and the base is read again. The 17 cases of `daemon-release-close.test.ts` passed in this round's run. A release whose merge the person keeps asks nothing of the settle's merge, and the first case of `daemon-release-settle.test.ts` asserts it.

What matched: the tests protect the change except at finding 2 and at the view of finding 1. The round broke the seam `startSettle` to `mergeSettle` in its throw (finding 2). It read the build's breaks of the other seams the diff touches as claims and found each replaced text to be the seam: the close's call of `delegatedMerge` (four mutants, `trail/phases/phase-1.md`), the step `merge`, the calls of `readSettleHead` and `delegatedMerge` in `mergeSettle`, and the close's hand-over of its turns to `startSettle` (`trail/phases/phase-2.md`). `SETTLES_SAYS` reaches the dialog through `repository-dialogs.ts` as it did, so no seam stands there.

What matched: `frame/plan.md` *Alternatives considered* row 10, left to the build. The read that merged the settle's pull request keeps `settleSays.merged` and leaves the close to the next read (`daemon-release-settle.ts:120`, `daemon-release-close.ts:241-245`). Going on in the same read would judge the release's pull request with a tip fetched before the settle's merge moved it. The next read fetches the new tip and reads it settled. The case of A1 and the case of A12 show the close going on to the tag at a later read.

What matched: `settleSays.opened`, the sentence the frame did not give (`release-settle.ts:173`), says that Owlery opened the settle's pull request and merges it once its checks have passed. It stands for the one read that opened the pull request. At that read the head is the settle's commit Owlery just pushed, and no check has run yet. The next read replaces it with the hold that then stands, among them the sentence that names a missing check `inspection`, as a repository whose workflows post none gets. The words hold to that, and A9's case pins them (`daemon-release-settle.test.ts:511`).

What matched: `frame/plan.md` *Alternatives considered* row 12, left to the build, at the places the three phase records name: `base-again.ts`, `merge-reviews.ts`, the comments of `daemon-release-close.ts`, `release-settle.ts` and `daemon-release-settle.ts`, and `SETTLES_SAYS`. Each reads true at the target. The one place the round found the searches missed is finding 3.

What matched: the correction rows of `frame/plan.md` *Judgments of the run*. Each opens with the words of a correction row. The build reads the other open pull requests before the answer on the release's merge (`release-settle.ts:122-123`), as the second row corrects H3. The `check:` line of item 7 and its Korean edition name `release-merge.test.ts` and `daemon-release-settle.test.ts`, as the first row moves to phase 1. Each of the 18 operations of `## Rule changes` reads with its `from` gone and its `to` present in its file, executed with a script over the section in the round's scratch folder.

What matched: H1, H2 and H3 against the code, word for word. `delegatedMerge` takes the turn, asks nothing before it is ready, reads the four reads with `gh repo view` in the turn, reads the base again with no call between it and `gh pr merge`, ends the turn in `finally`, and reads the pull request again only after a merge that went through (`release-merge.ts:51-73`). `readSettleHead` fetches the settle's branch, refuses a head that is no full commit id, and reads parent and tree against `settleTree` of this read's removal (`release-settle-github.ts:75-85`). `settleMergeOwed` holds in H3's order as the correction row gives it. The subjects stand where *Scope* item 4 places them.

One line for each line that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed:

- `paired bodies 12 tokens` at `view-settings.test.ts:87` and four others. Each case pins its own constant with one `toBe`, so the shared shape holds no shared fact. The case stands.
- `paired bodies 52 tokens`, `release-close.test.ts:154` and `release-settle.test.ts:91`. The first holds `closeMergeOwed`, the second `settleMergeOwed`, two functions whose conditions differ by the settle's head. The case stands.
- `paired titles 18/24`, `release-close.test.ts:159` and `release-settle.test.ts:96`. They hold the order of holds of the same two separate functions, with different sentences. The case stands.
- `paired titles 19/27`, `release-close.test.ts:154` and `release-settle.test.ts:91`. This is the same pair as the second line, and it stands for the same reason.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged for its subject.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What `gh pr merge --match-head-commit` does with a pull request GitHub already reads merged or closed. The round asked no merge on GitHub, so finding 1 rests on the comparison that holds a merged pull request before the call. | `apps/desktop/src/daemon/release-merge.ts:65` | a person, in the run of `frame/questions.md` Q1 |
| Owlery's merge of a settle's pull request and of a release's pull request on GitHub (A1, A13), which no party of the run can take. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | a person, as `frame/questions.md` Q1 gives it |
| The suite as a whole with the typecheck, which the round did not run, so its label stays `unverified`. | `agentory/threads/1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release/gaps.md` | the orchestrator, by the broad run |
| The merge of the base that will take #683, which changes item 7 of `docs/aicd.md` beside this work's operations. | `docs/aicd.md:247` | the verifying round that reads that merge |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_settle_state.test.ts test/daemon-release-settle.test.ts test/daemon-release-close.test.ts` in `apps/desktop`, with the probe `test_tmp_settle_state.test.ts` calling `settleMergeOwed` with views whose state is `merged` and `closed`, and with `daemon-release-settle.ts:84` broken to `mergeSettle(…).catch(() => null)` through the `Edit` tool | The probe printed `PROBE merged {"owed":"read"} closed {"owed":"read"}`. Under the break, `Test Files  3 passed (3)` and `Tests  32 passed (32)`: no case failed. The break was restored and the probe file removed after the run, and `git status --porcelain` printed nothing. |
| `gh api "repos/{owner}/{repo}/compare/release%2Fv0.12.0...6ff036335bd0d95bed931e45b2ece576d18332f7" -q '{status,ahead_by,behind_by}'`, the head of the merged settle #1647 against its base, read-only | `{"ahead_by":3,"behind_by":1,"status":"diverged"}` |
