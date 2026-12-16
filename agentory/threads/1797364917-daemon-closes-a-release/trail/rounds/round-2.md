# Review round 2: 1797364917-daemon-closes-a-release

```iadd
target: 29848cbf3, fixes fe415c7fd..29848cbf3
```

This round reads everything after round 1's target `fe415c7fd`. That is phase 3 (`817ea5299` to `0bdb6986d`), the fix pass over round 1's findings 2, 3, 4, 6 and 7 (`a686f2e94` to `58b161f5a`), the orchestrator's records commit `36923d674`, and the merge of the release branch `29848cbf3`, which brought in #71 (`7c697dc82`). The merge resolved no conflict (`git show --cc 29848cbf3` prints no hunk). By `skills/code-review/merge-round.md`, the round reviews no text of #71. It holds this work's units against the merged tree, and it read the files both sides touch: `daemon.ts`, `daemon-handlers.ts`, `daemon-pull-request.ts`, `protocol.ts`, `index.html` and `docs/iadd.md`. The wiring of the close's subject still reaches `PullRequestSubject.commandEnvironment`, `githubCli` and `mergeTurns` as #71 left them.

Stage 1 read issue #1107 through `gh issue view`, then `routing.md`, the diff of the range and the code it calls. Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-3.md` and round 1's record. `agentory/parity.json` is not declared.

Carried from round 1 and not re-established: the records `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, which no commit of the range changed. Also carried are round 1's breaks of the calls `ClientsSubject.broadcastInbox` to `ReleaseCloseSubject.storeChanged` and `Daemon.close` to `ReleaseCloseSubject.close`, since no commit of the range changed either call. Round 1's rows of `## Not judged` on the settle and on `frame/questions.md` Q1 are carried too.

In the commands below, `<clone>` is a clone of the branch at the target in the round's scratch directory, with the worktree's two `node_modules` folders copied in. `<root>` is the branch's worktree.

## Findings

### 1. A stray backtick in a list item or a heading still hides a closing keyword in the next block, so the release's pull request leaves that issue open

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/release-close.ts:97-112`, `apps/desktop/src/daemon/release-close.ts:86-96`, `apps/desktop/test/release-close.test.ts:75-80`, `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:34`, `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:91`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `<clone>/apps/desktop`, and `node scripts/test-in-electron.mjs test/release-close.test.ts test/test_tmp_round2.test.ts` there with the snippet below applied; executed `git grep -n -F "paragraph" -- apps/desktop/src/daemon/release-close.ts agentory/threads/1797364917-daemon-closes-a-release/frame`; read `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:102`
reopens: round-1#2
recurs: round-1#2
```

Why it matters: round 1's finding 2 is closed `fixed c029af1e4`, and the close does not hold for its whole class. The defect was a backtick that opens no code span on GitHub, which `outsideCode` paired with a backtick in a later block. The fix scopes a span to a paragraph that ends only at a blank line or at a line a fence left. GitHub reads a code span inside one block, and a list item, a heading, a block quote and a thematic break each open a block of their own with no blank line before them. A list item and a block quote can interrupt a paragraph too.

The probe ran `closingIssues` at the target over three descriptions. A bullet list `- Press the ` key`, `- Closes #5`, `- The `config` file.` gave `[]`. A heading `## The ` key` with the next line `Closes #6 and the `x` path.` gave `[]`. A paragraph line `A ` mark in a paragraph` with the next line `- Fixes #7 and the `x` path.` gave `[]`. GitHub reads the lone backtick of each as a literal mark and closes #5, #6 and #7. Each such issue stays open after the release merges into the default branch. H3 (`frame/design.md:102`) has the body carry `Closes #<number>` for each issue a merged description names after a closing keyword as GitHub's documentation gives them. A pull request's description often holds a list, so this likely reaches more descriptions than the paragraphs of round 1's finding did. Row 13 of `frame/plan.md` accepts a failure toward closing too much, and nothing accepts this one.

The class is listed from CommonMark's block structure, the starts of a block that end the paragraph before them: a thematic break, an ATX heading, a fenced code block, an HTML block, a block quote, a list item and a setext heading's underline, with the tables of GitHub's flavour. The fence is already handled. The snippet covers the list item, the heading, the thematic break, the setext underline and the first line of a block quote. It leaves an HTML block and a table row. It errs toward closing more in two places, which row 13 accepts: a list number other than 1, which CommonMark does not let interrupt a paragraph, and a quote that a lazy line splits. The snippet only adds blank lines to what the current lines keep. With it applied in the clone, the 18 cases of `release-close.test.ts` passed, and so did the probe's three descriptions.

```ts
// apps/desktop/src/daemon/release-close.ts, above the doc comment of outsideCode:
/** A line that opens a block of its own, so a code span opened before it closes in none of its text (CommonMark): a list item, an ATX heading, and a thematic break or a setext heading's underline. A block quote opens at its first `>` line, `QUOTE`. */
const BLOCK_OPENS = /^ {0,3}(?:[-+*](?:[ \t]|$)|[0-9]{1,9}[.)](?:[ \t]|$)|#{1,6}(?:[ \t]|$)|(?:[-*_=][ \t]*){3,}$)/u;
/** An ATX heading, one line long, so the line after it opens another block. */
const HEADING = /^ {0,3}#{1,6}(?:[ \t]|$)/u;
/** A line of a block quote. */
const QUOTE = /^ {0,3}>/u;

// In outsideCode's loop, the branch where no fence is open:
    if (fence === null) {
      // A line that opens a block ends the block before it, so a blank line stands before it here, and after a heading.
      if (run === undefined && (BLOCK_OPENS.test(line) || (QUOTE.test(line) && !QUOTE.test(kept.at(-1) ?? "")))) kept.push("");
      kept.push(run === undefined ? line : " ");
      if (run === undefined && HEADING.test(line)) kept.push("");
      if (run !== undefined) fence = run;
    } else if (run !== undefined && run[0] === fence[0] && run.length >= fence.length && line.trim() === run) fence = null;

// The doc comment's span sentence, release-close.ts:90-94, becomes:
//  a span runs from a run of backticks that no backslash precedes to the next
//  run of the same length in the same block, as GitHub reads a span inside one
//  block: a block ends at a blank line, at a line a fence left, before a line
//  that opens a list item, a heading, a thematic break or a block quote, and
//  after a heading.

// apps/desktop/test/release-close.test.ts, in "reads a keyword after a backtick that opens no code span ...":
expect(closingIssues("- Press the ` key\n- Closes #5\n- The `config` file.", "owner/project")).toEqual([5]);
expect(closingIssues("## The ` key\nCloses #6 and the `x` path.", "owner/project")).toEqual([6]);
expect(closingIssues("A ` mark in a paragraph\n- Fixes #7 and the `x` path.", "owner/project")).toEqual([7]);
```

The `git grep` above found the fact stated in three places: the doc comment at `release-close.ts:92`, row 13's failure cell at `frame/plan.md:34`, and the correction row at `frame/plan.md:91`. Each says spans "pair within one paragraph". The snippet covers the doc comment. The two rows of `frame/plan.md` are the orchestrator's to correct, from "within one paragraph" to "within one block". A search on one word is a sample, and a statement of this fact in other words escapes it.

### 2. The dialog "Open a release" draws each close's sentence with its backticks as text, and its branch, tag and commit in the sans

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/release-dialog.ts:87`, `apps/desktop/src/renderer/view/release.ts:90`, `apps/desktop/test/view-release.test.ts:152`, `apps/desktop/test/view-release.test.ts:166`, `apps/desktop/test/screenshots-release.ts:24`, `apps/desktop/test/release-dialog.test.ts`, `agentory/threads/1797364917-daemon-closes-a-release/screenshots/night-watch-light-release.png`, `agentory/threads/1797364917-daemon-closes-a-release/screenshots/night-watch-dark-release.png`
evidence: read `agentory/threads/1797364917-daemon-closes-a-release/screenshots/night-watch-light-release.png`, `apps/desktop/src/renderer/release-dialog.ts:87`, `apps/desktop/src/renderer/shared.ts:158-174`, `apps/desktop/src/renderer/view/inspection.ts:146-159`, `apps/desktop/src/daemon/release-close.ts:212-220`, `docs/design.md:28`
```

Why it matters: phase 3 puts the close's sentence (`close.says`) into each release's row, and almost every one of those sentences holds code between backticks. Examples are "waits for your merge into \`main\`, then for the tag \`v0.2.0\`" and "open into \`release/v0.8.0\`" (`release-close.ts:212-220`). `release-dialog.ts:87` draws the row as the `textContent` of a `span`, so the person reads the backticks as marks of the text. The committed shot `night-watch-light-release.png` shows this in the row of release 0.2.0: "\`main\`" and "\`v0.2.0\`". The closed row's tag and merge commit, which `view/release.ts:90` writes, stand in the sans. `docs/design.md:28` *What every theme shares* sets "the fixed-width face for a branch, a commit's hash, a path". The window already draws the daemon's sentences that way through `shared.ts#withCode`: each run between backticks becomes a `code` element and no backtick shows. Its line comments, the finding view, the Files tab and the inspection sheet all draw through it. The release dialog is the place this work makes that draws such a sentence without it.

```ts
// apps/desktop/src/renderer/release-dialog.ts:14
import { byId, held, request, send, withCode } from "./shared";
// release-dialog.ts:87: the row's sentence draws each run between backticks in the fixed-width face, with no backtick shown, as the window draws the daemon's other sentences (shared.ts#withCode).
      item.append(withCode("says", row.planned === "" ? row.says : `${row.says} ${row.planned}`));

// apps/desktop/src/renderer/view/release.ts:90, closeSays: the tag and the merge commit in the fixed-width face.
  return `closed, tagged \`${releaseTag(release.version)}\`${merge === null ? "" : ` on the merge commit \`${merge.slice(0, 7)}\``}.`;
```

The fix reaches these places too. In `test/view-release.test.ts:152` and `:166` the expected sentences become `closed, tagged \`v0.3.0\` on the merge commit \`4b825dc\`.` and `closed, tagged \`v0.4.0\`.`. In `test/screenshots-release.ts:24` the row of release 0.2.0 in `RELEASE_ROWS` reads `waits for your merge into main`, since `textContent` then holds no backtick. A case of `test/release-dialog.test.ts` pins the drawing, by contract rule 14: after the answer again, the row of a release whose sentence holds a backtick has a `code` element and a `textContent` with no backtick. The shots of the view `release` are taken again. The row's head, `on release/v0.8.0`, is #919's sentence and holds no backticks, so the snippet leaves it in the sans.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `view/release.ts#releaseRows` gives `open`, `closing` and `closed` sentences of this build, and the case of `paused` alone keeps the later build's sentence (`view/release.ts:115-120`, `test/view-release.test.ts:130-169`). The option `owlery` reads `releaseMergeWords("owlery", <branch>)`, and the comment above the answers no longer says Owlery closes no release (`view/release.ts:216-225`). The phase record's red and mutation runs (10 of 10 and 4 of 4) were read as claims, and the cases they name assert each sentence. How the row draws the sentence is finding 2. Read.

```iadd
confirms: round-1#3
```
What holds: the paragraph of `docs/architecture.md:492` and of `docs/architecture.ko.md:492` names the check `inspection` concluded `SUCCESS`, and says that a repository with no such check gets no merge. The evidence's two `git grep` commands, run again at the target, print only `docs/architecture.md:492` and `docs/architecture.ko.md:492` in `docs`, plus the frame's rewritten `to` lines, the changelog and round 1's record. Executed.

```iadd
confirms: round-1#4
```
What holds: `daemon-release-close.ts#merge` calls `openClose` before its first `closeMergeOwed` (`:295`). `openClose` fetches the tip, lists the pull requests into the branch and reads the work items from the store, and hands a `closing` release back unchanged where the close is owed (`:214-232`). The defect is a race. The case *reads the release's work and the pull requests open into its branch again before its merge ...* (`test/daemon-release-close.test.ts:281-293`) opens its window: the release's own pull request is open and its check is pending when the late pull request opens. The fix's two mutants were red, read as claims. A work item that merges into the release branch after the read moves the head, and `--match-head-commit` then refuses the merge. A pull request opened into the branch between the read and `gh pr merge` is not seen: the read stands before the merge's turn and its three reads. The policy paragraph calls this "a read just before the merge". GitHub offers no merge that is conditional on the branch's open pull requests, so some window always remains. Read.

```iadd
confirms: round-1#5
```
What holds: `frame/design.md` now names finding 5's units in *Scope* item 10, H5, H6 and A17, and plan rows 29 to 34 choose them. The build matches the frame word for word: H5's two wordings (`protocol-release.ts:249-251`); `releaseMergeOf`'s three readings (`:262-266`); H6's message and refusals, in H6's order (`daemon-releases.ts:257-266`); and the store's write of the answer (`releases.ts:252-263`). Of A17, the new daemon case of the close (`test/daemon-release-close.test.ts:244-253`), held red by the phase's mutant of `followClose` holds the person's merge under phase 1's words, with no `pr merge` and no tag. The built-app case presses the answer and reads it kept with its words. Read.

```iadd
confirms: round-1#6
```
What holds: the case *titles the pull request Release <version>* and `pullRequestTitle` in its import are gone from `test/release-close.test.ts`. `case-candidates.mjs --new` no longer prints it. Executed.

```iadd
confirms: round-1#7
```
What holds: item 7 of `docs/iadd.md` and of `docs/iadd.ko.md` names the release's merge and links to the paragraph of `docs/architecture.md`, so the conditions stand there alone in each language. The chain check prints no notice of a repeated passage on `frame/design.md` at this target. Executed.

What matched: whether the change does what issue #1107 asks. Apart from the settle (round 1's row of `## Not judged`, carried) and the keywords of finding 1, the dialog now says where each release's close stands. An answer given under an earlier build's words no longer lets the daemon merge into the default branch. Read.

What matched: whether what worked before still works. `releaseTag` moved unchanged, and `git grep -n "releaseTag\b" -- apps/desktop/src` prints only imports from `protocol-release.ts`. `mergerOptions` keeps its signature and its fallback `the default branch`. A release kept under the person's answer reads `person` whatever its words. A `closed` release offers no answer. The merge of #71 changed no line of this work's units. Read and executed.

What matched: whether the tests protect the seams the range touches. The seams are four: the dispatch of `answerReleaseMerge` in `daemon-handlers.ts`, the close's read of `releaseMergeOf` in `followClose`, the window's send in `release-dialog.ts`, and `merge`'s call of `openClose`. Each break is claimed red in `trail/phases/phase-3.md` or in round 1's close of finding 4. Each replaced text is the seam, and each test command runs both sides, so reading settles them and the round ran none again. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the root's one subject, building and wiring the daemon's subjects. No commit of this range's own changed it. It stands at 1,000 lines, the limit, after the merge of #71, so round 1's line on it holds.

One subject: `apps/desktop/src/renderer/index.html` is the window's markup and style with no logic, listed in `EXCEPTIONS` of `scripts/file-sizes.mjs`. The six lines phase 3 added style the dialog's list of releases.

The one line `case-candidates.mjs --new origin/release/v0.9.0` printed pairs *reads a keyword after a backtick that opens no code span ...* (`test/release-close.test.ts:75`) with *leaves the work items of the one state chosen ...* (`test/view-lists.test.ts:409`) in a `paired` group of 70 tokens. The two share only the shape `expect(f(...)).toEqual([...])` over different functions. The first holds round 1's finding 2 and fails under the backslash's guard of `outsideCode`, which no other case holds, so it stands.

The suite stands labelled for the orchestrator in `gaps.md` `## Not verified`, and the phase record names the runs it took, so the label is honest.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Carried from round 1: the issue's first *Done when* line has the daemon run the settle, and the change runs none. Whether the issue is cut, and so whether the pull request's body may close #1107, is the orchestrator's decision. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:27` | the orchestrator |
| Carried from round 1: whether GitHub reads a closing keyword inside an HTML comment, and the merge into `main`, the tag push and the package run on GitHub. Each leaves the machine. | `agentory/threads/1797364917-daemon-closes-a-release/frame/questions.md` | a person, at `frame/questions.md` Q1 |
| How GitHub reads a code span across a table's rows and across an HTML block, which finding 1's snippet leaves. No run put either to GitHub. | `apps/desktop/src/daemon/release-close.ts:97-112` | a person, at `frame/questions.md` Q1 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `<clone>/apps/desktop`, a probe of `closingIssues` over a list, a heading, a block quote, a list that interrupts a paragraph, and a list with blank lines | exit 1: `{"list":[],"heading":[],"quote":[9],"interrupts":[],"blank":[5]}`. GitHub closes 5, 6, 9, 7 and 5. |
| Finding 1's snippet applied to `release-close.ts` in the clone through the `Edit` tool, then `node scripts/test-in-electron.mjs test/release-close.test.ts test/test_tmp_round2.test.ts` | exit 0: 19 passed, the 18 cases of `release-close.test.ts` among them; the probe printed `{"list":[5],"heading":[6],"quote":[9],"interrupts":[7],"blank":[5]}`. The file was restored from the clone's HEAD. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | `apps/desktop/src/daemon/daemon.ts: 1000 lines, past the guide of 800, and 995 at the merge base with origin/release/v0.9.0.` and `apps/desktop/src/renderer/index.html: 1914 lines, past the guide of 800, and 1908 at the merge base with origin/release/v0.9.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | one line: a `paired` group of 70 tokens, `test/release-close.test.ts:75` with `test/view-lists.test.ts:409` |
