# Review round 1: 1798349686-a-roles-words-close-no-issue

```aicd
target: 3142d1e against release/next
```

A finding round of phases 1, 2 and 4. GitHub's renderer below is `gh api markdown` with `mode=gfm` and `context=octocat/Hello-World`, asked with invented text alone. A text is *live* where the answer holds a link to an issue or a mention. The three patches of findings 1, 2 and 4 were applied together to a clone of the target, in that order. There the type check passed and so did six test files, 180 cases, eleven of the twelve new ones red at the target; the footnote's case was written later and was not run there.

## Findings

### 1. In a formula between `$$` and `$$`, a role's reference and mention stay live

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/quiet-text.ts:37`, `apps/desktop/src/daemon/quiet-text.ts:68`, `apps/desktop/src/daemon/quiet-text.ts:451`, `apps/desktop/test/quiet-text.test.ts:15`, `docs/architecture.md:577`, `docs/architecture.ko.md:577`
evidence: executed `quietText` on 360 hostile texts and 49 texts with `$$`, each result sent to `gh api markdown`; executed `git grep -n -F '<span></span>'`
```

Why it matters: `quietText("$$closes #1 @octocat$$")` gives `$$closes #<span></span>1 @<span></span>octocat$$`. GitHub draws it as one `math-renderer` element that holds a link to issue 1 and a mention of `@octocat`. It takes the empty spans out of the formula and then links what is left. The issue's first *Done when* item, S1 and S4 say that no such link stands, and so do `docs/architecture.md:577`, its Korean twin and the changelog's title.

- Also live: a formula over several lines with no empty line in it, in a quote, after another paragraph, in bold or struck text, with a sign written as `&#36;`, and with `octocat/Hello-World#1`, `GH-1` or an address.
- Also live, with no mark written at all: `$$closes #<!-- -->1$$` and `$$closes #<i></i>1$$`, since `SIGN` wants the digit right after the sign.
- Not live: the text before or after the formula, a heading, `$…$`, and a formula with an empty line in it.
- A changelog reaches this most easily, since it stands in the body as whole paragraphs. A text with two shell `$$` in one paragraph is such a formula where nothing else stands around them.

That the renderer links it was run. Whether GitHub then closes the issue was not, and stands under *Not judged*.

The row F6 of `frame/grounding.md` holds in prose and not in a formula. An empty `<b></b>` is drawn as nothing in both, and the formula's text is linked no more. `<i>`, `<sub>`, `<kbd>` and `<wbr>` stay live there. With the patch, 295 hostile texts gave no live result, and 1 of the 49 texts with `$$` did: `$$closes G<i></i>H-1$$`, a tag inside `GH-`, which nobody writes by accident. The patch leaves that one.

The command printed the mark in the statements below. The patch covers the code, and the fix pass owes the others: the two lines of the header of `quiet-text.ts` (`:8`, and "the span" at `:10` and `:12`), `M` in `quiet-text.test.ts:15`, `pull-request-sections.test.ts:241` and `:250`, `release-close.test.ts:160`, line 577 of both editions of `docs/architecture.md`, `changelog.md:17` and `gaps.md:38`. H1 of `frame/design.md` and the `chosen` row at `frame/plan.md:7` name the mark too, and are the orchestrator's to correct. The search is on the mark's own characters, so a statement in other words escapes it.

```diff
--- a/apps/desktop/src/daemon/quiet-text.ts
+++ b/apps/desktop/src/daemon/quiet-text.ts
@@ -34,7 +34,7 @@
 import { containerOf } from "./markdown-walk";
 
 /** What parts a sign from what follows it. GitHub draws it as nothing. */
-const MARK = "<span></span>";
+const MARK = "<b></b>";
 /** The host GitHub names for an address that writes no link back and closes nothing. */
 const REDIRECT = "redirect.github.com";
 /** The longest run of list and quote marks and indentation in front of a line whose text is read for code: the parser's time grows with the depth of its lists times its lines. */
@@ -65,7 +65,7 @@
  * no `GH-` and no `@` after a letter or a digit of ASCII. After `_` it reads
  * one where the `_` is an emphasis, so it counts here.
  */
-const SIGN = /(?<scheme>(?:https?|ftp):)(?=\/\/)|(?<www>w)(?=ww\.)|\/\/(?<host>[^/@#]+)(?=\/)|(?<address>\/(?:issues|pull|discussions)\/)(?=[0-9])|#(?=[0-9])|(?<![a-z0-9])(?:GH-(?=[0-9])|@(?=[a-z0-9]))/giu;
+const SIGN = /(?<scheme>(?:https?|ftp):)(?=\/\/)|(?<www>w)(?=ww\.)|\/\/(?<host>[^/@#]+)(?=\/)|(?<address>\/(?:issues|pull|discussions)\/)(?=[0-9]|$)|#(?=[0-9]|$)|(?<![a-z0-9])(?:GH-(?=[0-9]|$)|@(?=[a-z0-9]|$))/giu;
 
 const REPOSITORY = "[\\p{L}\\p{N}_.-]+/[\\p{L}\\p{N}_.-]+";
 /** An issue's number. GitHub has none that begins with a zero. */
@@ -449,6 +449,8 @@
       const from = place(stretch.index + index);
       const after = stretch.index + index + sign.length;
       const stands = places[from];
+      // A tag or a comment behind the sign may be drawn as nothing, as in a formula between `$$`.
+      if (index + sign.length === stretch[0].length && (characters[after] !== "<" || characters.startsWith(MARK, after))) continue;
       if (groups.scheme !== undefined || groups.www !== undefined) {
         if (stands === AUTOLINK) held.push(place(after));
         else if (stands !== KEPT && stands !== TARGET) schemes.push(place(after));
```

The cases, as rows of `FORMS` in `quiet-text.test.ts`, whose idempotence case then reads them too:

```ts
  ["a formula between two pairs of signs", "$$closes #1 @octocat$$", `$$closes #${M}1 @${M}octocat$$`],
  ["a formula over lines", "$$\ncloses GH-1\n$$", `$$\ncloses GH-${M}1\n$$`],
  ["a sign a comment parts from its number", "$$closes #<!-- -->1$$", `$$closes #${M}<!-- -->1$$`],
```

```aicd
verdict: fixed bede3adcf
answer: The mark is an empty `<b></b>`. 24 marks were held against the renderer in prose and in a formula: `<span>`, `<strong>`, `<i>`, `<s>`, `<del>`, `<ins>`, `<sub>`, `<sup>`, `<kbd>`, `<tt>`, `<samp>`, `<a>`, `<q>`, `<wbr>` and a comment stay live in a formula, `<em>` shows `__` there, and a zero-width space (as itself and as an entity), a word joiner, a zero-width non-joiner and a soft hyphen part but stay in what a person copies. `<b>`, `<code>` and `<div>` part in both and add no character, and of these `<b>` alone is neither styled as code nor a block. A formula that holds it is no formula to GitHub and is drawn as its text, which H1, `gaps.md` and the changelog say. The round's patch was not taken for a sign that markup parts from its number, since it lists a tag alone: `$$closes #**1**$$`, `$$@**octocat**$$`, `#~~1~~`, `#![](x)1`, `G**H-1**` and `**$**$` stayed live with it. In its place each formula that holds a `#`, an `@`, `//`, `GH-`, an image or a tag opens with the mark (`openings`), and so the tag inside `GH-` is closed too. Executed: 617 texts, the round's 360 and its formulas among them, none live and each its own result; 110 random texts of the same signs, formulas, notes and links among them, none live and none of the 170 references they count left undrawn; the body and the release's body of phase 1's real path, 220 and 16 live before and 0 after, and they read the same. The slowest of 4,608 hostile runs of 65,536 characters took 70 ms, and one of 262,144 characters 475 ms. The cases are red at the round's target, and the four mutants that survived (`@` alone, `GH` with no number, the mark taken for markup between two `$`, the next `$$` as the end) are each red with a case added since. `git grep -n -F '<span></span>'` still prints F6 of `frame/grounding.md` and `trail/phases/phase-1.md:9`, which state what was measured then, the rejected row of `frame/plan.md`, the comment of `quiet-text.ts` that says why it is not the mark, and a part of the window's page that is no mark. The phase record's sentence on a formula's references holds of code alone at HEAD. Cases that drive another program: none in `apps/desktop/test/quiet-text.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/ledger-export.test.ts`, functions and texts, no program.
location: `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/test/quiet-text.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/release-close.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/changelog.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/frame/design.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/frame/plan.md`
```

### 2. The reader counts a closing word that stands in a link's words, in a mention or below a tag that never ends

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/closing-issues.ts:31`, `apps/desktop/src/daemon/quiet-text.ts:83`, `apps/desktop/src/daemon/quiet-text.ts:115`, `apps/desktop/src/daemon/quiet-text.ts:237`, `apps/desktop/src/daemon/quiet-text.ts:341`, `apps/desktop/test/closing-issues.test.ts:110`
evidence: executed `closingIssues` on each text below, with the same text sent to `gh api markdown`, and on 170 random Markdown texts with 361 references counted as closing
```

Why it matters: `docs/architecture.md:667` says "A keyword in code, in a comment or in a link's words closes nothing. One whose reading is not certain is left out", and S18 says the same. `closingIssues` gives the issue for each of these:

| Text | What GitHub draws |
|---|---|
| `The branch is https://github.com/octocat/Hello-World/tree/auto-fix #1 follows` | `fix` is the end of the address's link |
| `See https://example.com/docs/close #1`, `See www.example.com/fix #1` | the same |
| `Thanks @fix #1`, `Mail me@fix.fix #1` | `fix` is part of a mention or of a mail address |
| `[the note that says it` and, on the next line, `closes #1 here](https://example.com)` | a link's words over two lines, which hold no reference; the same for an image's words |
| `<div>`, `<img alt="a>`, `</div>`, an empty line, `Closes #1` | nothing at all: the open quote takes in the rest |
| `Closes https://github.com/octocat/Hello-World/issues/1.html` | the address of another page |

The person's cost is a release's pull request that writes `Closes #1` for an issue the description only mentions, which closes it at the merge, or a waiting build that starts early. The link's words over two lines are the likeliest, since agents wrap their lines. The base's reader did the same on the first two rows.

In 1,231 merged pull requests of public repositories no such text stood, and the reader closed no issue there that GitHub left open for a reason of its text. Of the random texts' 361 references, 22 were counted where the renderer draws none. The patch leaves 5 of them, in three texts of nested broken markup. It changes the reading of none of the 1,474 descriptions at hand. The enumeration above is a sample.

```diff
--- a/apps/desktop/src/daemon/closing-issues.ts
+++ b/apps/desktop/src/daemon/closing-issues.ts
@@ -27,8 +27,12 @@
   if (closings.length === 0) return [];
   const places = placesOf(description);
   const stands = (from: number, to: number, place: number): boolean => places.subarray(from, to).every((each) => each === place);
+  // A closing word at the end of a bare address or in a mention stands in a link's words.
+  const linked = new Uint8Array(description.length);
+  for (const { index, 0: run } of description.matchAll(/(?::\/\/|www\.|@)[^\s<]*/giu)) linked.fill(1, index, index + run.length);
   const found = new Set<number>();
   for (const { index, 0: closing, groups = {} } of closings) {
+    if (linked[index] === 1) continue;
     const end = index + closing.length;
     const { link, number, issue } = groups;
     // A link's words may be anything. What stands before them is the word and its blanks, and what stands behind them the target.
--- a/apps/desktop/src/daemon/quiet-text.ts
+++ b/apps/desktop/src/daemon/quiet-text.ts
@@ -80,7 +80,7 @@
  * line stands inside one.
  */
 export const CLOSING = new RegExp(
-  `${CLOSING_WORD}(?::[ \\t]*|[ \\t]+)(?:(?:(?<named>${REPOSITORY})?#|GH-)(?<number>${NUMBER})(?![\\p{L}\\p{N}_])|(?<link>\\[[^[\\]\\n]*\\]\\()?https://github\\.com/(?<of>${REPOSITORY})/issues/(?<issue>${NUMBER})(?![\\p{L}\\p{N}_/?#-]))`,
+  `${CLOSING_WORD}(?::[ \\t]*|[ \\t]+)(?:(?:(?<named>${REPOSITORY})?#|GH-)(?<number>${NUMBER})(?![\\p{L}\\p{N}_])|(?<link>\\[[^[\\]\\n]*\\]\\()?https://github\\.com/(?<of>${REPOSITORY})/issues/(?<issue>${NUMBER})(?!\\.?[\\p{L}\\p{N}_/?#-]))`,
   "giu",
 );
 
@@ -112,7 +112,7 @@
 const TAG = "<(?:[a-z][a-z0-9-]*(?:\\s+[a-z_:][\\w.:-]*(?:\\s*=\\s*(?:[^\\s\"'=<>`]+|'[^']*'|\"[^\"]*\"))?)*\\s*/?|/[a-z][a-z0-9-]*\\s*)>";
 const TAG_HERE = new RegExp(TAG, "iuy");
 /** What a block of HTML is read for: its tags, and what opens a comment. */
-const HTML = new RegExp(`<!--|${TAG}`, "giu");
+const HTML = new RegExp(`<!--|${TAG}|</?[a-z]|<[!?]`, "giu");
 /** A line that says what the words between brackets link to. One with a `^` is a footnote. */
 const DEFINITION = /^\[(?!\^)(?=[^\]]*[^\s\]])(?:[^[\]\\]|\\.)+\]:[ \t]*(?:<[^<>]*>|[^\s<]\S*)(?:[ \t]+(?:"[^"\\]*"|'[^'\\]*'|\([^()\\]*\)))?[ \t]*$/u;
 /** The line under a table's head. */
@@ -143,9 +143,10 @@
   return { characters: parts.join(""), at };
 }
 
-/** An open bracket of a line: where it stands, and whether it opens an image. */
+/** An open bracket: where it stands and on which line, and whether it opens an image. */
 interface Bracket {
   from: number;
+  line: number;
   image: boolean;
 }
 
@@ -212,6 +213,7 @@
     else same.push(index);
   }
   let brackets: Bracket[] = [];
+  let line = 0;
   // How many of the open brackets, from the first, hold a link already, so that none but an image's opens another.
   let holding = 0;
   // How far the bare addresses read so far reach.
@@ -234,7 +236,9 @@
       if (sure && own[start - 1] !== "$") paint(start, at, KEPT);
       else doubt(start, crossed && table ? own.length : at);
     } else if (stop === "\n" || stop === "|") {
-      if (stop === "|" && !table) continue;
+      if (stop === "\n") line += 1;
+      // A line's end parts the words of a link in a table alone.
+      if (!table) continue;
       brackets = [];
       holding = 0;
       // A row that opens HTML ends the table, and the backticks below it are text.
@@ -260,7 +264,7 @@
       if (crossed && table) doubt(start, own.length);
       if (angled === null) tags.push({ from: from + start, tag, to: from + at });
       paint(start, at, angled !== null && !crossed ? AUTOLINK : sure ? TARGET : UNSURE_TARGET);
-    } else if (stop.endsWith("[")) brackets.push({ from: start, image: stop.startsWith("!") });
+    } else if (stop.endsWith("[")) brackets.push({ from: start, line, image: stop.startsWith("!") });
     else if (stop === "]") {
       const bracket = brackets.pop();
       const open = bracket !== undefined && (bracket.image || brackets.length >= holding);
@@ -272,7 +276,7 @@
       if (bracket !== undefined && (defines || own[at] === "(")) doubt(bracket.from + 1, start);
       if (target === null) continue;
       at = start + target.length;
-      const links = open && sure && !crosses(start, at);
+      const links = open && sure && bracket.line === line && !crosses(start, at);
       paint(start + 1, at, links ? TARGET : UNSURE_TARGET);
       if (links && bracket.image) paint(bracket.from, start, KEPT);
     } else if (!stop.startsWith("\\") && start >= addressed) {
@@ -338,13 +342,19 @@
       else if (node.type === "html_block") {
         // What opens with `<?` or `<!`, but for a comment, which GitHub does not draw.
         if ([3, 4, 5].includes(node._htmlBlockType ?? 0)) doubts.push({ from, to });
+        let commented = from;
         for (const { index, 0: tag } of text.slice(from, to).matchAll(HTML)) {
           const start = from + index;
+          if (start < commented) continue;
           if (tag === "<!--") {
             // The HTML ends at an empty line, and the comment does not.
             const end = Math.min(commentEnd(start + 4) + 3, text.length);
             doubts.push({ from: start, to: end });
             tags.push({ from: start, tag, to: end });
+            commented = end;
+          } else if (!tag.endsWith(">")) {
+            // A tag whose end is not found may take in what stands below it.
+            doubts.push({ from: start, to: text.length });
           } else {
             places.fill(TARGET, start, start + tag.length);
             tags.push({ from: start, tag, to: start + tag.length });
```

The cases, as rows of the S18 list of `closing-issues.test.ts`:

```ts
    ["the text behind an address that ends in a closing word", "The branch is https://github.com/owner/project/tree/auto-fix #12 follows"],
    ["the text behind an address without its scheme", "See www.example.com/fix #12"],
    ["the text behind a mention that is a closing word", "Thanks @fix #12"],
    ["the text behind a mail address", "Mail me@fix.fix #12"],
    ["a link's words over two lines", "Read [the note that says it\ncloses #12 here](https://example.com) first."],
    ["an image's words over two lines", "![a picture\nthat fixes #12](https://example.com/a.png)"],
    ["the text below a tag whose quote never closes", '<div>\n<img alt="a>\n</div>\n\nCloses #12'],
    ["the address of another page", "Closes https://github.com/owner/project/issues/12.html"],
```

```aicd
verdict: fixed bede3adcf
answer: The rule stands in `placesOf`, the one place that says a character is certainly prose: a character of a bare address, of a mention or of a mail address is none, a link's words may run over a line's end, and what stands below a tag whose end is not found is in doubt to the text's end. It reads a block of HTML too, where the round's patch over the description and `scan` did not reach. An address counts where it ends with its number, as its place says, so the list of signs behind the number is gone from `CLOSING`: of what it handled, a letter, a digit, `_`, `/`, `#` and `-` still make another page's address, held by "a comment's address" and "the address of another page", and a `?` that ends the sentence no longer does, as the renderer has it. Two more came of asking the renderer about each of 132 elements of HTML: the words of an `<a>` and of a `<video>` hold no reference, and a footnote inside a list that nothing points to is not drawn. A reference in a `$$` formula is a doubt as one in the other formulas is. Executed: the answer is the same as at the target for each of 2,200 public descriptions and of this repository's 623 merged pull requests, whose 52 into `main` agree with GitHub's own answer. Of the round's 22 random references that the renderer does not draw, 3 are still counted, all of a number that a stray closing tag alone parts from the next word; leaving that out would cost a list parted by `<br>`. The class is open, so this list is a sample. 14 cases are red at the target. Of the mutants that survived, the end of a comment and HTML's own link are red with a case each, the two on a mention's and a doubted address's place were equivalent and their code is gone, and the bracket's own line is red with "an image's words that a footnote's note ends". `trail/phases/phase-2.md` says that a formula between two `$` is read as prose, which holds of `$` and no longer of `$$`. Cases that drive another program: none in `apps/desktop/test/closing-issues.test.ts`, functions and texts, no program.
location: `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/src/daemon/closing-issues.ts`, `apps/desktop/test/closing-issues.test.ts`, `agentory/threads/1798349686-a-roles-words-close-no-issue/changelog.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md`
```

### 3. The changelog's own examples act on GitHub in this pull request's body

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798349686-a-roles-words-close-no-issue/changelog.md:3`, `agentory/threads/1798349686-a-roles-words-close-no-issue/changelog.md:7`
evidence: executed `closingIssues` on the changelog's text for this repository, which gives `[12]`
```

Why it matters: this pull request's body carries the changelog as live Markdown, and the tool that writes this body does not quiet it. Line 3 holds "This also fixes #12" and line 7 "Crash after closes #12 for @name", both outside code. So the body writes a link back into #12 of this repository and notifies the GitHub account `name`. The release that takes this pull request in then writes `Closes #12`. #12 here is a merged pull request, so no issue closes, but the release's body names it.

```text
line 3: `This also fixes #12` in a decision closed issue 12 once the pull request merged into the default branch, finished or not.
line 7: In a title such as `Crash after closes #12 for @name`, Owlery now puts `#12` and `@name` in backticks when it opens the pull request.
```

```aicd
verdict: fixed 0dce153e2
answer: Both examples of the changelog stand in code, and so does the example `#12` of phase 4's row in `frame/plan.md`, which the body copies with the table of phases. `gaps.md` said that the second pull request ends #2063 with a closing word before the number, which `agentic pr-body` refused, and it says it in other words. Executed: `agentic pr-body` on a copy of the records with a first part and a prefix row added there alone exits 0, and the renderer draws no mention in that body and seven references: #2063 twice, #2006 twice, #2017, #2016 and #2044, each the issue the sentence speaks of. `closingIssues` counts none in it. The first part and the prefix row are the orchestrator's and are not written yet.
location: `agentory/threads/1798349686-a-roles-words-close-no-issue/changelog.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md`, `agentory/threads/1798349686-a-roles-words-close-no-issue/frame/plan.md`
```

### 4. A footnote whose label holds `#12` or `@name` loses its text

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/quiet-text.ts:440`, `apps/desktop/src/daemon/quiet-text.ts:451`, `apps/desktop/test/quiet-text.test.ts:29`
evidence: executed `quietText` on `a[^#1] b`, an empty line and `[^#1]: the note stands here`, with both texts sent to `gh api markdown`
```

Why it matters: the mark is written into the label at both places. GitHub draws the text as written with a footnote, and the quieted one as `a[^#] b`, with the note gone. S2 says a person sees the role's characters in their order. It needs a role to name a footnote by an issue or a person, so it is rare. The other mark of finding 1 does the same.

GitHub draws a footnote's label as a number of its own, so a sign in it can give way to another character. Where the text only looks like a footnote, the reference stays dead and a person sees `[^-1]`. The patch applies on top of finding 1's.

```diff
--- a/apps/desktop/src/daemon/quiet-text.ts
+++ b/apps/desktop/src/daemon/quiet-text.ts
@@ -437,6 +447,10 @@
   const { characters, at } = read(text);
   const places = placesOf(text);
   const edits = new Map<number, { to: number; by: string }>();
+  // A footnote's label is drawn as a number, so its sign gives way to a character that names nothing. A mark in it would cost the note its text.
+  const notes = new Set([...text.matchAll(/^[ \t>]*\[\^([^\]\s]+)\]:/gmu)].map((note) => note[1]));
+  const labels = new Uint8Array(text.length);
+  for (const { index, 0: whole, 1: label } of text.matchAll(/\[\^([^\]\s]+)\]/gu)) if (notes.has(label)) labels.fill(1, index, index + whole.length);
   const place = (index: number): number => at[index] ?? text.length;
   for (const stretch of characters.matchAll(/[^\s<>]+/gu)) {
     /** The places after each scheme that is not parted yet, and the host of the address read last. */
@@ -455,6 +469,7 @@
         if (stands === AUTOLINK) held.push(place(after));
         else if (stands !== KEPT && stands !== TARGET) schemes.push(place(after));
       } else if (groups.host !== undefined) host = { from: place(after - groups.host.length), to: place(after), name: groups.host.toLowerCase() };
+      else if (stands !== KEPT && labels[from] === 1 && /^[#@]$/u.test(sign)) edits.set(from, { to: place(after), by: "-" });
       else if (stands === KEPT || (groups.address !== undefined && host?.name === REDIRECT)) continue;
       else if (groups.address !== undefined && (stands === TARGET || stands === UNSURE_TARGET)) {
         if (host !== null && /^(?:www\.)?github\.com$/u.test(host.name)) edits.set(host.from, { to: host.to, by: REDIRECT });
```

The case, as a row of `FORMS`:

```ts
  ["a footnote's label", "a[^#1] b\n\n[^#1]: the note stands here", "a[^-1] b\n\n[^-1]: the note stands here"],
```

```aicd
verdict: fixed bede3adcf
answer: In the label of a footnote that has a note, the mark is a hyphen behind the sign, `[^#-1]`, at the note and wherever the text points to it. The round's patch put a hyphen in the sign's place for `#` and `@` alone, so `[^#1]` and `[^-1]` would have become one label, and a label with `GH-1` or an address would still have lost its note. Executed: the renderer draws the note for `#`, `@`, `GH-` and an address in the label, in a list and in a quote. A label with no note takes `<b></b>`, since a person reads it as it stands. The case is red at the target, and with the label's mark, the label's note and the list's marks each taken out. Cases that drive another program: none in `apps/desktop/test/quiet-text.test.ts`, functions and texts, no program.
location: `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/test/quiet-text.test.ts`, `agentory/threads/1798349686-a-roles-words-close-no-issue/frame/design.md`
```

## Confirmations

What matched: the change does what phases 1, 2 and 4 of the issue ask, but for the findings. Read from each call of `gh` and of git that sends a text: the heavy decisions, steps, findings, changelog and decisions of a work item's body are quieted where `github.ts` composes them, and the same functions serve the rewrite and the chain command. The settler's account and a carried issue's texts stand in a fence, paths and names in code spans, and the release's paragraph on its number is quieted.

What matched: the seams the diff touches hold. The body that is opened, the one that is rewritten and the one the hotfix press sends are composed by one path each and compared byte for byte with what was composed, read at `daemon-pull-request.ts` and `pull-request-send.ts`. `pr-check.mjs` and `records-check.mjs` read the body with the new part and without it, since neither reads a role's text there.

What matched: the time each reading takes grows with the length of the text. The longest of 4,116 runs on hostile shapes of 65,536 characters took 63 ms on a calm machine, and 349 ms while the machine was busy.

The three lines `case-candidates.mjs --new` prints stand. `quiet-text.test.ts:83`, `:100` and `routing-declaration.test.ts:111` share the shape of a table of cases and hold different functions. `closing-issues.test.ts:87` holds what GitHub reads nothing in (S16) and `:110` what the reader is not sure of (S18), with no text in common. `closing-issues.test.ts:34` and `view-lists.test.ts:409` hold unrelated subjects.

The choices left to the build are sound: the parser `commonmark` for blocks with a reading of the module's own inside a paragraph, the names of the exports, the place a scheme is parted at, and a list of 20 texts of 160 characters that says how many more there are.

Cases that drive another program:

- `apps/desktop/test/daemon-open-pull-request.test.ts` "opens a ready pull request on a hotfix branch": the commit whose message closes an issue stands on the daemon's end, shown reached by the awaited `close()` above it; the read of the branch as a hotfix branch, at `:168`, stands on the second daemon's read, shown reached by `c.until`; the body, read below `:170`, stands on the press's end, shown reached by the awaited answer
- `apps/desktop/test/daemon-open-pull-request.test.ts` "has the watch rewrite the body of a pull request": the push of the commit by hand stands on the lapsed inspection, shown reached by `until` at `:515`; the empty list of edits stands on two more reads, shown reached by `twoReads` at `:519`, `:524` and `:530`; the edited body stands on the commit sent, shown reached by `until` at `:537`
- `apps/desktop/test/daemon-release-close.test.ts` "waits with the sentence of the version": the push that moves the version stands on the wait's sentence, shown reached by `w.release` at `:320`; the tag and the body stand on the closed release, shown reached by `w.release` at `:332`
- `apps/desktop/test/pr-check-body.test.ts` "passes a ready pull request whose body is": the body stands on the chain's end, shown reached by `c.chain` at `:33`; the check's answer stands on its exit, shown reached by the awaited `run` at `:39`
- none in `apps/desktop/test/closing-commits.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts`, `apps/desktop/test/pull-request.test.ts`: git, a stand-in `gh` and the chain command, each awaited to its exit; `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/hotfix-body.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/quiet-text.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: functions and texts, no program

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the chain command's stages, and the diff adds the closing commits to the text its `body` stage writes.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the daemon's side of a work item's pull request, and the diff hands the base to the rewrite.

One subject: `apps/desktop/src/daemon/github.ts` holds what Owlery writes to GitHub for a work item, and the readings the diff needs stand in the new modules.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` holds what the role bundle's texts say, and the diff adds one case of the crafter's.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether GitHub closes an issue for a reference inside a formula, or for a closing word that ends an address or a mention. The renderer's answer was run; a close shows on a merged pull request alone. Neither fix waits for it, since S4 and S18 leave out what is not certain | `apps/desktop/src/daemon/quiet-text.ts:37`, `apps/desktop/src/daemon/closing-issues.ts:31` | a person, on a repository of their own |
| Whether the suite passes: it is labelled `unverified`, and this round ran no whole suite, no lint and no built app | the whole diff | the orchestrator's broad run |
| Phase 3, the message of a merge Owlery makes, which no line of this diff holds | `agentory/threads/1798349686-a-roles-words-close-no-issue/frame/plan.md` *Judgments of the run* | the round of the second pull request |

## Probes

| Command | Result |
|---|---|
| `quietText` on 360 hostile texts, each result to `gh api markdown` | live: `$$#1$$` and the same over three lines; each result quieted again is itself |
| `quietText` on 49 texts with `$$` | live in one paragraph with no empty line; the forms are listed in finding 1 |
| The same with the mark `<b></b>` on 295 texts, and with finding 1's patch on the 49 | 0 of 295 live; 1 of 49, the tag inside `GH-` |
| `closingIssues` on 1,231 merged pull requests of public repositories beside `closingIssuesReferences` | 1,216 equal; 8 where the reader counts more, 7 of them a pull request's number and 1 in a repository where GitHub lists none for such a line; 7 where GitHub closes and the reader does not, 6 of them an address under a repository's old name and 1 an address with a comment's anchor |
| `closingIssues` and `quietText` on 170 random Markdown texts beside the renderer | 22 of 361 counted references are drawn as no link; 0 live |
| `quietText`, `closingIssues`, `quietTitle` and `closingsOf` on hostile shapes of 65,536 characters, 4,116 runs | the longest 63 ms |
| `closingCommits` on this branch from `origin/release/next` | none of its commits closes an issue |
| The new cases of findings 1 and 2 in the clone, `node scripts/test-in-electron.mjs` | at the target 11 of 11 fail; with the patches they pass |
| `quiet-text`, `closing-issues`, `closing-commits`, `pull-request-sections` and `release-close` with the new cases and all three patches, and `tsc --noEmit` | 180 passed; exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, four files, each a line `One subject:` above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, three `paired` lines, judged above |
