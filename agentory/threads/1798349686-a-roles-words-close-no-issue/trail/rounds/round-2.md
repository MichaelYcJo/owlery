# Review round 2: 1798349686-a-roles-words-close-no-issue

```aicd
target: 76f5491, fixes 3142d1e..81b0d73
```

A verifying round of the four findings of round 1. The range also holds the merge of the base with #583, whose resolution changed nothing, and one row of `frame/plan.md`. GitHub's renderer below is `gh api markdown` with `mode=gfm` and `context=octocat/Hello-World`, asked with invented text alone. The four patches were applied together to a clone of the target, where the type check passed and so did seven test files, 245 cases.

## Findings

### 1. A tag spelt in a way the reader does not know hides each closing line below it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/quiet-text.ts:127`, `apps/desktop/src/daemon/quiet-text.ts:365`, `apps/desktop/src/daemon/quiet-text.ts:374`, `apps/desktop/test/closing-issues.test.ts:87`
evidence: executed `closingIssues` at round 1's target and at this one on 4,936 merged pull requests of public repositories beside `closingIssuesReferences`, and on the texts below beside `gh api markdown`
regression: round-1#2
recurs: round-1#2
```

Why it matters: `placesOf` now puts the text's whole rest in doubt behind any `<` and a letter of a block of HTML that its pattern of a tag does not match. That pattern knows no name with an underscore, no two attributes without a blank between them and no `<String, Integer>`. HTML ends each of these at its `>`, and GitHub draws the reference below. S18 leaves out a word the reader cannot tell of, and S17 has the others read as closing. The fix took "its end is not found" to mean "it does not match the pattern", as round 1's own patch did, so the defect comes from both.

Seven of the 4,936 descriptions lose their issue so, and GitHub closed the issue of six. Examples are dotnet/AspNetCore.Docs#36222, newrelic/newrelic-dotnet-agent#3279 and microsoft/semantic-kernel#13256. All seven are of one kind: a coding agent on GitHub writes `<issue_title>` and `<issue_description>` in a `<details>` block and its `Fixes owner/name#12` below them. So the loss is one of a whole kind of pull request and not of a rare text. A release leaves the issue out of its `Closes` lines, and a build that waits for it goes on waiting. The reader before the fix counted all seven.

| Text, with `Closes #1` below its block | Drawn | Before the fix | Now |
|---|---|---|---|
| `<details>` with `<issue_title>a</issue_title>` | live | counted | not |
| `<pre>` with `Map<String, Integer> m` | live | counted | not |
| `<div>` with `<img src="a.png" width="5"height="4">` | live | counted | not |
| `<table>` with `<a@b.c>` or `<https://a.b/c>` in a cell | live | counted | not |

The patch reads such a tag to the first `>` outside a quoted value, as HTML does, and puts that stretch alone in doubt. A quote that never closes still hides the rest, and so does a tag with no `>`. With it the seven are counted again and no other description of the 4,936 changes. The longest of 4,116 hostile runs of 65,536 characters took 64 ms.

```diff
--- a/apps/desktop/src/daemon/quiet-text.ts
+++ b/apps/desktop/src/daemon/quiet-text.ts
@@ -124,6 +124,6 @@
 const TAG = "<(?:[a-z][a-z0-9-]*(?:\\s+[a-z_:][\\w.:-]*(?:\\s*=\\s*(?:[^\\s\"'=<>`]+|'[^']*'|\"[^\"]*\"))?)*\\s*/?|/[a-z][a-z0-9-]*\\s*)>";
 const TAG_HERE = new RegExp(TAG, "iuy");
-/** What a block of HTML is read for: its tags and declarations, what opens a comment, and what opens a tag whose end is not found. */
-const HTML = new RegExp(`<!--|${TAG}|<[!?][^<>]*>|<[a-z/!?]`, "giu");
+/** What a block of HTML is read for: its tags and declarations, what opens a comment, and a tag spelt in another way, which HTML ends at the first `>` outside a quoted value: such as `<String, Integer>`, or one with no blank between two attributes. Where that end is not found, it runs up to the value whose quote never closes. */
+const HTML = new RegExp(`<!--|${TAG}|<[!?][^<>]*>|<[a-z/!?](?:[^=>]|=(?!\\s*["'])|=\\s*(?:"[^"]*"|'[^']*'))*(?<ended>>)?`, "giu");
 /** What the renderer may link in a formula once it took the markup out: a `#`, an `@`, `//` or `GH-`, with the signs of bold and struck text in it, a tag, an image or a comment, any of which may part a sign from its number. A `MARK` is none. */
 const IN_FORMULA = new RegExp(`${MARK}|(?<named>[#@]|/(?:\\*\\*|__|~)*/|g(?:\\*\\*|__|~)*h(?:\\*\\*|__|~)*-(?:\\*\\*|__|~)*[0-9]|!\\[|<!|${TAG})`, "giu");
@@ -363,5 +363,5 @@
         if ([3, 4, 5].includes(node._htmlBlockType ?? 0)) doubts.push({ from, to });
         let commented = from;
-        for (const { index, 0: tag } of text.slice(from, to).matchAll(HTML)) {
+        for (const { index, 0: tag, groups = {} } of text.slice(from, to).matchAll(HTML)) {
           const start = from + index;
           if (start < commented) continue;
@@ -374,4 +374,8 @@
             // A tag whose end is not found takes in what stands below it, whatever block that is.
             doubts.push({ from: start, to: text.length });
+            break;
+          } else if (groups.ended !== undefined) {
+            doubts.push({ from: start, to: start + tag.length });
+            tags.push({ from: start, tag, to: start + tag.length });
           } else {
             places.fill(TARGET, start, start + tag.length);
```

The cases, the first three as rows of the S17 list of `closing-issues.test.ts`, each red at the target, and the last of its S16 list:

```ts
    ["below a tag whose name holds an underscore", "<details>\n> <issue_title>a</issue_title>\n</details>\n\n<details>\n<issue_title>a</issue_title>\n</details>\n\nCloses #8"],
    ["below a type's name in a block of HTML", "<pre>\nMap<String, Integer> found\n</pre>\n\nCloses #8"],
    ["below a tag with no blank between two attributes", '<div>\n<img src="a.png" width="5"height="4">\n</div>\n\nCloses #8'],

    ["the text of a tag spelt in another way", '<div>\n<a_b x="1"y="Closes #12">\n</div>'],
```

```aicd
verdict: fixed bd524b800
answer: A doubt now ends where the thing it is about ends, and each end is read by the rule of the thing's own language and from no list of shapes. A block of HTML is read as HTML's tokenizer reads it: a comment ends at `-->`, `--!>` or right where it opens, a declaration at its first `>`, a tag at the first `>` outside a quoted value, whatever its name and attributes. The round's patch was not taken: it takes the quote of `<img a=b="c>` for a value's, where the renderer ends the tag at that `>`. The same read of ends showed the other direction too, which the round did not name: a comment whose block ends before it does (`<details>`, `<!--`, an empty line, `-->`) hides everything below it on GitHub, and the reader counted it; and a quote's own `>` ended a tag that runs over two lines, so an attribute's words counted. Both are left out now, the second since the marks of quotes and lists are blanks to `scan` and to the read of HTML. Replaced lines handled: a tag of `TAG`, a declaration, a comment with and without an end, a tag with no end; each is kept, by the cases "in a block of HTML", "below a declaration that ends", "below a comment of a block of HTML that holds an open tag", "a comment in a block of HTML that ends above it" and "the text below a tag whose quote never closes". Dropped: a comment's end in a later block, which GitHub does not read as one. The paths of `placesOf`, each with its case in `closing-issues.test.ts` unless named. In: a mark too far into its line ("a line behind many marks"); a paragraph or heading ("a heading"); HTML with each end found (the S17 rows from "below a tag whose name holds an underscore" to "below a comment that ends where it opens"); HTML with an end not found, for a quote ("the text below a tag whose quote never closes"), a comment ("the text below a comment whose block ends before it does", "whose list ends before it does") and a bare tag ("the text below a tag with no end in its block"), and there a tag below is certain of nothing either (`quiet-text.test.ts` "a tag below one whose quote never closes"); a block of `<?` or `<!` ("a block that opens with <?"); a fence that closes, one that does not and one of `math` ("a fence that holds a formula", `quiet-text.test.ts` "a fence that never closes"); indented code with and without a footnote ("lines indented as code", `quiet-text.test.ts` "what a footnote holds indented"). In `scan`: a footnote, a formula, a definition, a span over a line's end, a cell that cuts a span, a comment or a tag, a row that opens HTML, a comment and a declaration, a tag over two lines of a quote, a link's words, an address with a backtick, each a row of the S16, S17 or S18 list or of `quiet-text.test.ts`. Out: `ADDRESS` ("the end of a bare address", "a mention", "a mail address"), and `<code>`, `<pre>`, `<a>`, `<video>` to their end or the text's ("HTML's own code over an empty line", "a <pre> inside a block of HTML", "HTML's own link", "the words of a video of HTML"). Every one of these errs to an issue left open. Executed on the 1,811 public descriptions that hold a closing word before a reference, beside GitHub's own drawing of each (`bodyHTML`, whose `issue-keyword` marks what it closes): 8 references won, none lost that GitHub draws as closed. Of 2,202 closing words of the own repository the reader leaves out 410, and GitHub draws none of those issues as closed. Drawn and not counted are 15, each under the repository's former name. This repository's 623 merged pull requests: no answer changed, the 52 into `main` agree with GitHub, 140 closing words of 1,276 left out, all in code. One more came of it: `Fixes:#303` with no blank behind the colon is no closing word in GitHub's drawing and closed nothing in a2aproject/a2a-java#350, so the colon needs a blank now ("the words behind a colon with no blank"). 1,150 random texts of HTML, quotes, lists and code beside the renderer: 3,664 references counted, none of them drawn as no link, and none live once quieted; 779 of the 4,443 that are drawn are left out. Both files red at the target in 30 cases. 34 breaks of the change: 32 red, one of them by the cases of `bd524b800`, and the two that let a tag be read in two ways end at the time limit of 120 s in "reads a tag with no end in one pass", since they change the time alone. Hostile runs of 65,536 characters take no longer than at the target, the longest 0.2 s run alone. Cases that drive another program: none in `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/quiet-text.test.ts`, functions and texts, no program.
location: `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/quiet-text.test.ts`, `agentory/threads/1798349686-a-roles-words-close-no-issue/changelog.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md`
```

### 2. Words in brackets behind a `^`, with no footnote, lose what follows the mark

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/quiet-text.ts:138`, `apps/desktop/src/daemon/quiet-text.ts:486`, `apps/desktop/src/daemon/quiet-text.ts:490`, `apps/desktop/test/quiet-text.test.ts:117`
evidence: executed `quietText` on eleven texts such as `see [^#13], c`, with both texts sent to `gh api markdown`
reopens: round-1#4
recurs: round-1#1
```

Why it matters: the close of round 1's finding 4 holds for a label that has a note and not for one that has none. Its answer says such a label "takes `<b></b>`, since a person reads it as it stands", and the case pins `[^#<b></b>13]`. GitHub's renderer reads a label there too and drops what stands behind the mark: `see [^#13], c` is drawn as `see [^#], c`, and `regex [^@name] matches` as `regex [^@] matches`. Ten of the eleven texts lost their words so, and the eleventh holds no `^`. S2 says that a person sees the role's characters. A role writes this where it names a pattern outside code, or a footnote it forgot.

With a second mark between the `[` and the `^`, the renderer reads no label. All eleven were then drawn as written, with nothing live, and a link such as `[^#1](https://a.b)` stays one. The findings share `quietText`.

```diff
--- a/apps/desktop/src/daemon/quiet-text.ts
+++ b/apps/desktop/src/daemon/quiet-text.ts
@@ -136,5 +136,5 @@
 /** What opens a footnote's note, behind the marks of a quote and a list, with its label. */
 const FOOTNOTE = /^[ \t>*+\d.)-]*\[\^([^[\]\n]+)\]:/gmu;
-const LABEL = /\[\^([^[\]\s]+)\]/gu;
+const LABEL = /\[\^([^[\]\n]+)\]/gu;
 
 /** The text as a reader of Markdown reads its characters outside code, an escape or an entity as what it stands for, with the place in the text of each. */
@@ -484,9 +484,13 @@
   const edits = new Map<number, { to: number; by: string }>();
   const place = (index: number): number => at[index] ?? text.length;
-  // A label with no note is drawn as it stands, so it takes the mark of prose.
-  const labels = new Uint8Array(text.length);
+  // -1 in a label that has a note. In one that has none, which is drawn as it stands, the place of its `^`: with a mark there too the renderer reads no label, and without it drops what stands behind the first mark.
+  const labels = new Int32Array(text.length);
   const notes = new Set([...text.matchAll(FOOTNOTE)].map(([, label]) => label));
-  for (const { index, 0: whole, 1: label } of text.matchAll(LABEL)) if (notes.has(label)) labels.fill(1, index, index + whole.length);
-  const mark = (index: number): void => void edits.set(index, { to: index, by: labels[index] === 1 ? LABEL_MARK : MARK });
+  for (const { index, 0: whole, 1: label } of text.matchAll(LABEL)) labels.fill(notes.has(label) ? -1 : index + 1, index, index + whole.length);
+  const mark = (index: number): void => {
+    const label = labels[index] ?? 0;
+    edits.set(index, { to: index, by: label < 0 ? LABEL_MARK : MARK });
+    if (label > 0) edits.set(label, { to: label, by: MARK });
+  };
   openings(characters).forEach((opening) => {
     const stands = places[place(opening - 1)];
```

In the case at `quiet-text.test.ts:117`, `not c[^#<b></b>13]` becomes the text below, which is red at the target:

```text
not c[<b></b>^#<b></b>13]
```

```aicd
verdict: fixed f14cbde35
answer: The round's second mark, before the `^`, is taken, and its reach is widened, since what decides is the bracket and not its words. The renderer also reads a label over a line's end and around other brackets, so `[^#1 [b] c]` and `[^@octocat` with `#1]` on the next line lost their words with the patch as well. A label that holds a blank has no note to GitHub, a note in code is none, and a label finds its note in any case of its letters: the patch gives `[^#1]` beside a note in a fence a hyphen, and `[^Fix#1]` beside `[^fix#1]:` a tag in its label. H1 says so. The paths of `mark` in `quietText`: prose and each sign (FORMS), a label with a note ("parts a sign in a footnote's label with a hyphen", red without the letters' case), brackets with none, the four rows of "parts the `^` too in brackets that open with one", a bracket that closes in another paragraph (FORMS), a formula's opening (FORMULAS), an address between `<` and `>` (FORMS). Executed: of 40 texts beside the renderer, 34 are drawn as the role's own text is, and in six the renderer itself drops words or draws markup raw where ours is drawn whole; a hyphen still shows where the note stands in a comment, which `gaps.md` names; 647 hostile texts, the round's own among them, 0 live and each its own result. Found on the way and closed: behind `ſ`, which a pattern with the flags `iu` takes for `s`, a mention and a tag's attribute stayed live, and so did a tag parted by a no-break space, `<!` before a small letter, and a tag below one whose quote never closes. The three formulas of *Not judged* stay as they are, in `gaps.md`. Cases that drive another program: none in `apps/desktop/test/quiet-text.test.ts`, functions and texts, no program.
location: `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/test/quiet-text.test.ts`, `agentory/threads/1798349686-a-roles-words-close-no-issue/frame/design.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md`
```

### 3. One line behind more than 100 blanks puts the whole text in doubt

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/quiet-text.ts:348`, `apps/desktop/test/closing-issues.test.ts:87`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md:38`
evidence: executed `closingIssues` and `quietText` on a text whose second line is 101 blanks, and on 4,936 descriptions
recurs: round-1#2
```

Why it matters: `placesOf` gives up on a text where a line stands behind more than 100 list or quote marks, since the parser's time grows with the depth of its lists. `containerOf` counts blanks too, so one line of blanks alone, or a line of a wide table or a log in a fence, does the same. Then no closing word of the description is counted, and `quietText` writes the mark into every code span and fence of the text that names something: `` `#2` `` is drawn as `` `#<b></b>2` ``. The description of getsolus/packages#5606 has such a line. GitHub closed its issue 3050, and the reader counts none. `gaps.md` names list and quote marks alone. Round 1 did not meet it, and the fix pass did not make it.

Blanks alone open no list and no quote, so the patch wants a mark among them. The time stayed within the spread of the runs: 65,536 characters of such lines, below 50 nested lists, took 30 ms.

```diff
--- a/apps/desktop/src/daemon/quiet-text.ts
+++ b/apps/desktop/src/daemon/quiet-text.ts
@@ -346,5 +346,10 @@
   const { places, doubts, tags } = reading;
   const starts = [0, ...[...text.matchAll(/\r\n|\r|\n/gu)].map((end) => end.index + end[0].length)];
-  if (starts.some((start) => containerOf(text.slice(start, start + MARKS + 1)).length > MARKS)) scan(text, 0, text.length, reading, false);
+  // Blanks alone open no list and no quote.
+  const marked = (start: number, line: number): boolean => {
+    const marks = containerOf(text.slice(start, starts[line + 1]));
+    return marks.length > MARKS && /\S/u.test(marks);
+  };
+  if (starts.some(marked)) scan(text, 0, text.length, reading, false);
   else {
     const commentEnd = ahead(text, "-->");
```

The cases, as rows of the S17 list of `closing-issues.test.ts`:

```ts
    ["below a line of many blanks", `a\n${" ".repeat(101)}\nCloses #8`],
    ["below a fence that holds a line behind many blanks", `\`\`\`\n${" ".repeat(101)}x\n\`\`\`\n\nCloses #8`],
```

```aicd
verdict: fixed d63b69a03
answer: What costs the parser time is a mark that opens a level, so the bound is on how far into its line the last mark stands, and what is blank behind it counts for nothing. The round's patch wants a mark somewhere in the run, and so still gives up on `- ` before 101 blanks, as a list in a log has it. The bound itself stays: 50 levels and then empty lines take 0.2 s at 65,536 characters, here and at the target. Where a mark does stand more than 100 characters into a line, the whole text is still in doubt, and `gaps.md` says it. The paths of `placesOf` stand in the answer to finding 1. The two of this bound are "a line behind many marks" and "below a line of many blanks" with "below a fence that holds a line behind many blanks" and `quiet-text.test.ts` "code below a line of many blanks". Executed: getsolus/packages#5606 is counted again. Cases that drive another program: none in `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/quiet-text.test.ts`, functions and texts, no program.
location: `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/quiet-text.test.ts`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md`
```

### 4. The read of the commits' messages repeats options that the merged base states at one place

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/closing-commits.ts:41`
evidence: executed `git grep -n -e '--no-show-signature' -e '--encoding=UTF-8' -- apps/desktop/src`
```

Why it matters: the merge brought the rule of `docs/aicd.md` that opens "No setting of how the person's git shows commits", by which the daemon gives git these options "at the one place `apps/desktop/src/daemon/git-past-settings.ts` states them", and that file says "The rule stands here alone in the daemon". Its change took the options out of every other caller. The search prints `closing-commits.ts:41` as the one caller left. Both ways this read starts git, `worktree-git.ts#git` and `release-close-github.ts`, pass through that place, so the two options are given twice. What git prints is the same, and a person sees no difference. An option a caller writes stands later and wins, so a later change of the rule would not reach this read.

```ts
    printed = await run(["log", "-z", "--reverse", "--regexp-ignore-case", "--extended-regexp", `--grep=${ANY_WORD}`, "--format=%H%x00%B", `${from}..${to}`, "--"]);
```

```aicd
verdict: fixed 38a84a59a
answer: The two options are gone from the call, as the round has it. Read: both ways the call starts git pass through `git-past-settings.ts`. Executed: the finding's search prints `git-past-settings.ts` alone, its two lines that state the options, which is their one place; `closing-commits.test.ts`, `pull-request-send-head.test.ts` and `git-past-settings.test.ts` pass.
location: `apps/desktop/src/daemon/closing-commits.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `quietText` leaves no reference live in a formula that a person would write. The texts of round 1's evidence line were run again, and the counts stand under *Probes*. The mark at the formula's opening is sounder than round 1's patch: it reaches a sign that bold text or an image parts from its number, and a paragraph's other formulas are still drawn as formulas. The changelog, `gaps.md` and H1 say that a formula that names an issue or a person is drawn as its text. Three made-up texts stay live, listed under *Not judged*.

```aicd
confirms: round-1#2
```
What holds: `closingIssues` gives none for each text of round 1's table and for the texts with `.html`, and the doubt stands in `placesOf` alone, as `closing-issues.ts:33` reads it. The same function makes finding 1.

```aicd
confirms: round-1#3
```
What holds: `closingIssues` gives none for the changelog, `gaps.md` and `frame/plan.md`, and each example of the changelog stands in code.

What matched: the ledger's document keeps the mark, as `ledger-export.ts` composes a finding's line with the function of the body. The changelog, H1 and both editions of `docs/architecture.md` say it, and a case holds it.

What matched: both editions of `docs/architecture.md` say the same of the mark and of the ledger's document, and each sentence holds at the target. The changelog's sentences hold too, but for "as GitHub reads their descriptions", which finding 1 breaks.

What matched: the time grows with the text's length. The longest of 4,116 hostile runs of 65,536 characters took 93 ms.

The three lines `case-candidates.mjs --new` prints stand for round 1's reasons: `quiet-text.test.ts:103`, `:131` and `routing-declaration.test.ts:111` share a table's shape and hold different functions, `closing-issues.test.ts:92` and `:128` hold S16 and S18, and `closing-issues.test.ts:34` and `view-lists.test.ts:409` hold unrelated subjects.

Cases that drive another program: none in `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/ledger-export.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/quiet-text.test.ts`, `apps/desktop/test/release-close.test.ts`: functions and texts, no program

## Nits

| What differs | Location |
|---|---|
| The limit of an `<a>` that never closes, whose text below is read as a link's words, stands in no record. GitHub draws the reference in a paragraph below one | `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a formula whose markup splits a word of an address is worth a line of code. Three made-up texts stay live: `$$github.com/octocat/Hello-World/iss**ues/1**$$`, the same with `www.`, and `$&dollar;#**1**&dollar;$`. `IN_FORMULA` names `//` and no address without a scheme. No text a role writes by accident looks so, and this round writes no finding for it | `apps/desktop/src/daemon/quiet-text.ts:129` | the orchestrator |
| Whether the suite passes: it is labelled `unverified`, and this round ran no whole suite, no lint and no built app | the whole diff | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `quietText` on the hostile texts and the formulas of round 1, each result to `gh api markdown` | 311 texts it changes: 0 live, and each result quieted again is itself |
| `quietText` on 66 more texts with formulas and footnotes | 3 live, those of *Not judged* |
| `closingIssues` and `quietText` on 90 random Markdown texts beside the renderer | 0 live; 4 of 152 counted references are drawn as no link, each a number with a tag right behind it, such as `#1</code>`, the limit the close of round 1's finding 2 names |
| `closingIssues` at round 1's target and at this one on 1,474 descriptions of round 1 and 3,462 more | 0 and 7 differ, all seven counted before and not now |
| The same at this target beside GitHub's own answer, on the 3,028 of the second set that merged into a default branch | 2,994 equal; 18 where the reader counts more, each a plain closing line in what the listing shows; 16 where GitHub closes and the reader does not: 6 by finding 1, 7 under a repository's other name, 1 by finding 3, 1 with a comment's anchor, 1 with a blank before the colon |
| `closingIssues` on 51 texts near what the fix changed, beside the renderer | finding 1's forms; and left out though drawn: a word right behind `@name;`, a word between two `$$` of prose, an address with `&nbsp;` behind it |
| The new cases of findings 1 and 2 in the clone, `node scripts/test-in-electron.mjs` | at the target 4 fail; with the patches all pass |
| `closing-commits` and `pull-request-send-head` with finding 4's line | pass |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the four files of round 1, none grown by this range |
