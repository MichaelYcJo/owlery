# Review round 3: 1797364917-daemon-closes-a-release

```iadd
target: 0162ddc0a, fixes 29848cbf3..0162ddc0a
```

This verifying round reads the range after round 2's target `29848cbf3`. The range holds the orchestrator's record of round 2 (`ba2708d59`), fix pass 2 (`98ed3e382` to `6cbfe2982`) and the close of round 2 (`0162ddc0a`). It holds no merge of the base. The round opened round 2's record first. Stage 1 then read issue #1107 through `gh issue view`, `routing.md`, the fix diff and the code it calls: `shared.ts#withCode`, `view/inspection.ts#codeParts`, `release-close.ts#closingIssues` and `daemon-release-close.ts`, where the body is composed. Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records and rounds 1 and 2. `agentory/parity.json` is not declared.

Carried and not re-established: the phase records, which no commit of the range changed; round 2's reading of the seams of phase 3 and of round 1's fixes, since the range changed none of those calls; and the rows of `## Not judged` that rounds 1 and 2 left.

In the commands below, `<clone>` is a `git clone --no-local` of the branch at the target in the round's scratch directory, with the worktree's two `node_modules` folders copied in. `<root>` is the branch's worktree.

## Findings

### 1. A line that cannot interrupt a paragraph now ends a block in `outsideCode`, so a keyword GitHub reads is hidden and the release's pull request leaves that issue open

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/release-close.ts:87-121`, `apps/desktop/src/daemon/release-close.ts:124-143`, `apps/desktop/src/daemon/release-close-github.ts`, `apps/desktop/src/daemon/daemon-release-close.ts:229`, `apps/desktop/test/release-close.test.ts:75-97`, `apps/desktop/test/release-close-github.test.ts`, `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:34`, `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:91`, `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:92`, `agentory/threads/1797364917-daemon-closes-a-release/gaps.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `<clone>/apps/desktop`, which reads each description with the target's `closingIssues` and with round 2's target's; executed `gh api markdown -f mode=markdown -f text=<description>` for each of the five descriptions below; executed `git grep -n -F "one block" -- apps/desktop/src/daemon/release-close.ts apps/desktop/test/release-close.test.ts agentory/threads/1797364917-daemon-closes-a-release/frame agentory/threads/1797364917-daemon-closes-a-release/gaps.md`; read `apps/desktop/src/daemon/release-close.ts:100-121`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `outsideCode`, which round 1's finding 2 and round 2's finding 1 also named, so this is the third finding of that chain. H3 (`frame/design.md:102`) has the body carry `Closes #<number>` for each issue that a merged description names after a closing keyword, as GitHub reads it. Row 13 of `frame/plan.md`, as round 2's correction row states it, has code spans pair within one block. Fix pass 2 (`98ed3e382`) adds a blank line before every line that matches a block start. In CommonMark, the Markdown standard GitHub's parser follows, some such lines cannot interrupt a paragraph and stay inside it. The defect comes from round 2's paste-ready snippet, which the pass applied unchanged in what it decides.

Those lines are an ordered item whose number is not 1, an empty list item, a thematic break of mixed marks, and a setext underline with spaces inside it. A lazy line inside a block quote is one more: the next `>` line gets a blank before it. The fake block end leaves the backtick before it with no partner. The backtick after it then pairs with a later one and hides the words between them. The probe read five descriptions. GitHub's renderer leaves `Closes #5` outside code in each, as `gh api markdown` printed, for example `<p>See the <code>foo 2. bar</code> Closes #5 and <code>baz</code>.</p>`. At the target, `closingIssues` gives `[]` for all five. With round 2's target's `release-close.ts`, it gave `[5]` for all five. So the release's pull request would carry no `Closes #5`, and #5 would stay open after the release merges into the default branch.

Claimed in the close's `answer:`: "It errs toward closing more in the two places the round names, which plan row 13 accepts". The probe's descriptions ``See the `foo\n2. bar` Closes #5 and `baz`.`` and ``> See the `foo\nbar\n> baz` Closes #5 and `qux`.`` are those two places, and `release-close.ts:111` closes less at both. Row 13 accepts closing more only for a keyword inside an indented code block or an HTML comment.

This mechanism has now drawn three findings in a row, each a Markdown construct the hand-written reader did not model. The block structure is an open domain: containers nest, and indentation decides membership. So the fix below replaces the mechanism. It does not add a sixth regular expression. GitHub's renderer, `POST /markdown`, is GitHub's own parser, and the close already calls the person's `gh`.

The replaced code handles these inputs:
- fenced code blocks of three or more backticks or tildes, indented three spaces at most, that close at a line of the same mark at least as long, or run to the end of the text;
- code spans, paired by run length, with none opening at a backslash;
- the block ends that bound a span: a blank line, a fence's line, and the block starts the doc comment names;
- a backtick that opens no span, which stays text;
- a space for each part taken out, so the words on either side stay apart.

GitHub's parser takes the first four as GitHub reads them. It also takes indented code blocks, HTML blocks, tables and nested containers, which row 13 and the row of `gaps.md:12` leave. The reader below keeps the fifth by putting a space where each `pre` and `code` element was. The render is one call for each merged description with a non-empty body, made once, when the close opens the pull request. G13's limit of 5,000 requests an hour bounds it. A failed render follows A13: the close does nothing further, says why in the call's own words, and tries again at the next read.

```ts
// apps/desktop/src/daemon/release-close-github.ts: GitHub's own rendering of a description, read through the person's gh.
// Precondition: the description goes as one argument. GitHub caps a description at 65,536 characters, which is under macOS's argument limit.
/** A merged pull request's description as GitHub renders it, in the mode `markdown`, which links no reference (H3). */
export async function renderDescription(cli: GitHubCli, body: string): Promise<string> {
  return body.trim() === "" ? "" : ghCall(cli, "api", "markdown", ["-f", "mode=markdown", "-f", `text=${body}`]);
}

// apps/desktop/src/daemon/daemon-release-close.ts:229: render each merged description before the body is composed, and only where no pull request is found.
const found = (await findReleasePullRequest(cli, release.branch, release.defaultBranch)) ?? (await openReleasePullRequest(cli, { branch: release.branch, base: release.defaultBranch, title: pullRequestTitle(release.version), body: pullRequestBody(release, pulls.repository ?? "", await Promise.all(pulls.merged.map(async (pull) => ({ ...pull, body: await renderDescription(cli, pull.body) })))) }));

// apps/desktop/src/daemon/release-close.ts: outsideCode reads GitHub's rendering and parses no Markdown.
/**
 * The text of a description GitHub rendered, with each `pre` and each `code`
 * element taken out, where GitHub reads no keyword, and each other tag
 * dropped. Each element taken out leaves a space, so the words on either side
 * stay apart. The five entities GitHub writes in text are read as their
 * characters. GitHub's parser decides every block and every span.
 */
export function outsideCode(rendered: string): string {
  return rendered
    .replace(/<pre\b[\s\S]*?<\/pre>/giu, " ")
    .replace(/<code\b[\s\S]*?<\/code>/giu, " ")
    .replace(/<[^>]*>/gu, "")
    .replace(/&(lt|gt|quot|#39|amp);/gu, (_, name: string) => ({ lt: "<", gt: ">", quot: '"', "#39": "'", amp: "&" })[name] ?? "");
}
// closingIssues keeps its keyword expression and takes the rendering in place of the description. Its doc comment names GitHub's rendering in place of the fenced blocks and spans it lists, and its last sentence becomes: "A keyword inside an HTML comment counts nowhere, since GitHub renders no comment."

// apps/desktop/test/release-close.test.ts: the cases of outsideCode take GitHub's output as `gh api markdown -f mode=markdown` printed it on 2026-12-16, in place of the Markdown they hold now.
expect(closingIssues("<p>See the <code>foo 2. bar</code> Closes #5 and <code>baz</code>.</p>", "owner/project")).toEqual([5]);
expect(closingIssues("<ul>\n<li>Press the ` key\n<ul>\n<li>Closes #5 and the <code>x</code> path.</li>\n</ul>\n</li>\n</ul>", "owner/project")).toEqual([5]);
expect(closingIssues("<pre><code>Closes #3\n</code></pre>\n<p>The <code>Closes #6</code> flag &amp; Fixes #4</p>", "owner/project")).toEqual([4]);
// apps/desktop/test/release-close-github.test.ts: a case with the stand-in gh holds that the close sends each merged description to `api markdown` with `mode=markdown`, sends none for an empty body, and stops with gh's words where the render fails.
```

The fix reaches these statements too, which the `git grep` above printed: the doc comment at `release-close.ts:87-99`; row 13's failure cell at `frame/plan.md:34`, which then says the read leaves to GitHub's renderer which text is code; the correction rows at `frame/plan.md:91` and `:92`, which the orchestrator corrects by a new row; and the case titles at `release-close.test.ts:75`, `:91` and `:95`, which go with their cases. The row of `gaps.md:12` is closed by the fix, as is the part of the row above it on indented code blocks and HTML comments. The changelog's sentence "by GitHub's keywords outside code" holds once the fix lands. The search on two words is a sample, and a statement of this fact in other words escapes it. Where the orchestrator keeps the hand-written reader, the cheaper repair is a block kind carried from line to line. A list item then interrupts a paragraph only where it is not empty and, if ordered, starts at 1. A thematic break takes one mark. A setext underline takes no inner space. A `>` line after a lazy line opens nothing. That repair leaves finding 2 standing.

```iadd
verdict: deferred #1352
answer: The third finding of the chain in `outsideCode` (round-1#2, round-2#1, round-3#1 and #2). By CLAUDE.md *Review*, from a chain's third finding the fix passes take the open `must` findings alone, so this `should` is filed as #1352 with round 3's fix, reading the closing keywords from GitHub's own render, and the work merges with it open.
location: `apps/desktop/src/daemon/release-close.ts`
```

### 2. `outsideCode` still ends no block where GitHub ends one before a nested list item, a list item inside a block quote and a setext underline of one or two marks, and the close calls these not verified

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/release-close.ts:100-121`, `agentory/threads/1797364917-daemon-closes-a-release/gaps.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `<clone>/apps/desktop`; executed `gh api markdown -f mode=markdown -f text=<description>` for each of the three descriptions below
reopens: round-2#1
recurs: round-2#1
```

Why it matters: round 2's finding 1 is closed `fixed 98ed3e382`, and the close does not hold for its class. Its `answer:` names the block starts the rule leaves: a table's row, an HTML block, a list item or a heading inside a block quote, a list item indented four spaces or more, and a setext underline of one or two marks. It gives them to a person as a new row of `gaps.md` `## Not verified`, and that row says "No run put such a description to GitHub". This round put three of them to GitHub's renderer. Each ends a block there. ``- Press the ` key\n    - Closes #5 and the `x` path.`` renders the second line as a nested list item, with `Closes #5` outside code. ``> A ` mark\n> - Fixes #7 and the `x` path.`` renders a list inside the quote, with `Fixes #7` outside code. ``A ` mark\n==\nFixes #10 and the `x` path.`` renders a heading and then a paragraph, with `Fixes #10` outside code. `closingIssues` gives `[]` for each of the three at the target. A nested list indented four spaces is likely common in pull request descriptions, since several editors indent by four. These are known defects, not open questions about GitHub. By `skills/code-review/SKILL.md` *A finding is not closed too early*, a part of a finding that the fix leaves takes `deferred <home>`, not `fixed`. A row for a person at a release's first real close finds the issue still open only after the release has merged.

```text
The change of finding 1 closes this finding too. GitHub's renderer decides each of these blocks, and the cases of finding 1 hold the nested list item.
The row of `gaps.md:12` is then marked `closed` with that commit.
Where the orchestrator keeps the hand-written reader, each start this finding names is added to that reader's block kind, each with a row of the `it.each` at `release-close.test.ts:82`.
The part no row reaches, a table's row and an HTML block, is then closed `deferred <home>`, with the home `docs/running/the-run.md` *The run* gives.
```

```iadd
verdict: deferred #1352
answer: The third finding of the chain in `outsideCode` (round-1#2, round-2#1, round-3#1 and #2). By CLAUDE.md *Review*, from a chain's third finding the fix passes take the open `must` findings alone, so this `should` is filed as #1352 with round 3's fix, reading the closing keywords from GitHub's own render, and the work merges with it open.
location: `apps/desktop/src/daemon/release-close.ts`
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: each release row's sentence draws through `shared.ts#withCode` (`release-dialog.ts:87-89`), so each pair of backticks becomes a `code` element and no backtick shows. A closed row puts its tag and its merge commit between backticks (`view/release.ts:90`). `#release-releases code` takes `--font-mono` (`index.html:944`). The span keeps the `> span` rule of `li.asks` (`index.html:943`), since `withCode` makes a `span` that holds only text and `code` elements. `row.planned` follows the sentence as text, so the setup command keeps its backticks, and the built-app case at `release-dialog.test.ts:108-112` holds that with a setup that contains a pair of backticks. The committed light shot shows `main`, `v0.2.0`, `v0.1.0` and `4b825dc` in the fixed-width face with no backtick. The pass's `seen red` and mutation runs were read as claims. Each mutant they name replaces the unit it claims, and each command runs the built-app file that draws the row. The class of the finding was taken from the row's sentence: the close's sentences of `release-close.ts`, the closed row of `closeSays`, and a stopped row's error. All three now draw through `withCode`, and the plan's place `#release-plan` draws `planSays` as text, as the pass says. Read.

What matched: whether the tests protect the seams the fix diff touches. The seams are the row's call into `shared.ts#withCode` and the style rule of `index.html`, and `closeSays`'s backticks that the dialog draws. The fix pass's close names a break of each, red under `node scripts/test-in-electron.mjs test/release-dialog.test.ts` or `test/view-release.test.ts`, which run both sides. Each replaced text is the seam, so reading settles them. The block logic of `outsideCode` is a unit the pass changed, and its mutation claim of 8 red out of 8 was read as a claim. No mutant can show findings 1 and 2, since each is a condition the code lacks. Read.

What matched: whether the dialog still works as before the range. `view-release.test.ts` changes only the two closed sentences, now written with backticks, and `screenshots-release.ts` changes only the 0.2.0 row's text, now written with no backtick. The row of a release that asks again keeps its two answers under the sentence. Read.

One subject: `apps/desktop/src/renderer/index.html` is still the window's markup and style and holds no logic. `scripts/file-sizes.mjs` lists it in `EXCEPTIONS`, and the range adds one style rule and one comment sentence for the dialog's list of releases.

`apps/desktop/src/daemon/daemon.ts` is the other file `file-sizes-notice.mjs --grew` names. No commit of this range changed it, so by `skills/code-review/file-length.md` this verifying round does not weigh it. Round 2's line on it stands as round 2 wrote it.

The one line `case-candidates.mjs --new origin/release/v0.9.0` printed pairs the case at `test/release-close.test.ts:75` with *leaves the work items of the one state chosen ...* (`test/view-lists.test.ts:409`), a `paired` group of 70 tokens. The two share only the shape `expect(f(...)).toEqual([...])`, over different functions. The case at `:75` holds a backtick after a backslash, which no other case holds, so it stands. Of the new `it.each` at `release-close.test.ts:82`, the rows of #5 and #7 take the same branch at the target: a bullet line ends the block before it. They differ in CommonMark, where a list item that interrupts a paragraph must not be empty, and finding 1's repair turns on that difference. Neither row is a finding.

A pull request title that holds one backtick, inside a close's sentence (`release-close.ts:66`), now pairs with the next backtick of the sentence. The words between them are then drawn in the fixed-width face, and that one backtick is not shown. Every sentence the window draws through `withCode` with a person's title in it does the same, `adoptions.ts:46` among them. No word is lost, so the round opens no finding for it.

The suite stands labelled for the orchestrator in `gaps.md` `## Not verified`, and the close of each finding names the runs the pass took, so the label is honest. The round leaves findings 1 and 2 open.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Carried from round 1: the issue's first *Done when* line has the daemon run the settle, and the change runs none. Whether the issue is cut, and so whether the pull request's body may close #1107, is the orchestrator's decision. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:27` | the orchestrator |
| Carried from round 1: whether GitHub reads a closing keyword inside an HTML comment, and the merge into `main`, the tag push and the package run on GitHub. Each leaves the machine. | `agentory/threads/1797364917-daemon-closes-a-release/frame/questions.md` | a person, at `frame/questions.md` Q1 |
| Whether GitHub's reader of closing keywords leaves out code by the same parse its renderer applies. Finding 1's fix rests on this, and G7 states only that no keyword inside code is read. | `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:28` | a person, at `frame/questions.md` Q1 |
| Whether the chain of `outsideCode`'s findings now stops the fixes at its third finding, as `CLAUDE.md` *Review* states from round 3, and so whether findings 1 and 2 close `deferred` to a follow-up issue. | `CLAUDE.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `<clone>/apps/desktop`, a probe of `closingIssues` at the target and of round 2's target's `release-close.ts`, written beside it in the clone, over eight descriptions | exit 0. At the target: `{"over":{"orderedTwo":[],"emptyBullet":[],"mixedBreak":[],"spacedSetext":[],"lazyQuote":[]},"under":{"setextTwo":[],"nestedFour":[],"quoteList":[]}}`. At round 2's target: `{"orderedTwo":[5],"emptyBullet":[5],"mixedBreak":[5],"spacedSetext":[5],"lazyQuote":[5]}`. |
| `gh api markdown -f mode=markdown -f text=<description>` for each of the eight descriptions, from the round's scratch directory | exit 0. Each rendering holds the keyword and its reference outside every `code` element: the five of finding 1 as one paragraph or one quote's paragraph, with the span across the line, and the three of finding 2 as a nested list item, a list inside the quote, and a heading followed by a paragraph. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | `apps/desktop/src/daemon/daemon.ts: 1000 lines, past the guide of 800, and 995 at the merge base with origin/release/v0.9.0.` and `apps/desktop/src/renderer/index.html: 1915 lines, past the guide of 800, and 1908 at the merge base with origin/release/v0.9.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | one line: a `paired` group of 70 tokens, `test/release-close.test.ts:75` with `test/view-lists.test.ts:409` |
