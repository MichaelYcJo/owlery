# Review round 23: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 3884524d9e371ae49a1379fb178570b0b81f884b, fixes b6d7edeb5..3884524d9
```

Both findings of round 22 hold as closed. But for the two limits `gaps.md` names, no text found reads as cleared where a comment hides the run on the page, and no section Owlery wrote stops a later one. One `should` is left: the wider rule takes any line that opens with `<` for HTML, so the writer adds ` -->` to prose, to quoted code and to a verdict's reason. Nothing here withholds the pull request.

## Findings

### 1. Owlery writes ` -->` into a verdict's reason, a quoted sample and a sentence that hold `<!--` below or behind a tag

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-lines.ts`, `pr-check/lib/record_lines.py`, `apps/desktop/test/inspection-runs.test.ts`
evidence: executed `sectionOf` and `readInspection` on 32 shapes of an inspector's prose, above the verdict, right above it and below it, at 7a373eef2 and at the target
regression: round-22#1
```

Why it matters: an inspector's words change as they are recorded, and the person reads the changed ones.

| The section holds | Owlery writes |
|---|---|
| `</details>` right above the block, and `Verdict: withheld reason: the` `<!--` `is open` | the reason ends with ` -->` |
| `<name> is read as it stands:` and right below it a fence that quotes `<!-- a` | the quoted line reads `<!-- a -->` |
| `<name>`, `<kbd>A</kbd>` or a link in angle brackets at the line's start, and `<!--` in backticks behind it | the sentence ends with ` -->` |

The page shows the second and the third as they were written: a placeholder or an inline tag with words behind it opens no HTML in Markdown, but a paragraph. The same line in a file a person keeps by hand refuses every later run, with a sentence that tells them to add the ` -->`. Nothing reads as cleared for it, the verdict's word stays, and v0.23.0 refused such a section above its verdict outright. So it harms no decision, and it can go to an issue.

The fix takes a line for HTML where Markdown does, and no line of a record's own block for a comment's:

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ -56,4 +56,4 @@
 const RAW_CLOSER = /<\/(?:pre|script|style|textarea)>/i;
-/** A tag behind nothing but a line's marks, or other HTML there that is no comment: Markdown hands the lines below on as they are written, up to a blank one. */
-const TAG_OPENER = /^<(?!!--)/u;
+/** What opens HTML behind nothing but a line's marks, a comment apart, as Markdown has it: a tag of a block, a tag alone on its line, or other HTML. Markdown hands the lines below on as they are written, up to a blank one. Another tag, a placeholder or a link there stands in a paragraph. */
+const TAG_OPENER = new RegExp(`^<(?:[?!](?!--)|/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|pre|script|search|section|source|style|summary|table|tbody|td|textarea|tfoot|th|thead|title|tr|track|ul)(?:[ \\t>]|/>|$)|/?[a-z][a-z0-9-]*(?:[ \\t][^<>]*)?/?>[ \\t]*$)`, "i");
 /** Such HTML that goes on past a blank line, and a line that may end it. */
@@ -393,3 +393,3 @@
   }
-  return { blocks, refusals, notices, quotations, closed, comments: comments.sort((a, b) => a.first - b.first), opened, shown };
+  return { blocks, refusals, notices, quotations, closed, comments: comments.filter(({ first }) => !blocks.some((block) => first > block.first && first <= block.last)).sort((a, b) => a.first - b.first), opened, shown };
 }
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ -89,5 +89,13 @@
 RAW_CLOSER = re.compile(r"</(?:pre|script|style|textarea)>", re.I | re.A)
-# A tag behind nothing but a line's marks, or other HTML there that is no comment:
-# Markdown hands the lines below on as they are written, up to a blank one.
-TAG_OPENER = re.compile(r"<(?!!--)")
+# What opens HTML behind nothing but a line's marks, a comment apart, as Markdown
+# has it: a tag of a block, a tag alone on its line, or other HTML. Markdown hands
+# the lines below on as they are written, up to a blank one. Another tag, a
+# placeholder or a link there stands in a paragraph.
+TAG_OPENER = re.compile(
+    r"<(?:[?!](?!--)|/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset"
+    r"|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu"
+    r"|menuitem|nav|noframes|ol|optgroup|option|p|param|pre|script|search|section|source|style|summary|table|tbody|td|textarea|tfoot|th|thead|title|tr|track|ul)"
+    r"(?:[ \t>]|/>|\Z)|/?[a-z][a-z0-9-]*(?:[ \t][^<>]*)?/?>[ \t]*\Z)",
+    re.I | re.A,
+)
 # Such HTML that goes on past a blank line, and a line that may end it.
@@ -522,3 +530,6 @@
             refusals.append((html, HTML_NEVER_ENDS))
-    comments = sorted(seen.comments, key=lambda comment: comment[0])
+    comments = sorted(
+        (c for c in seen.comments if not any(first < c[0] <= last for first, last in placed)),
+        key=lambda comment: comment[0],
+    )
     return RecordLines(placed, refusals, notices, quotations, shown, closed, comments)
```

With it only comments the page holds open, and those in indented code as before the range, are ended. The 16 cases of `inspection-runs.test.ts` hold. Of 60,000 random texts none that the page hides reads as cleared, 320,242 pairs of sections are written, and 120,000 texts read alike in both languages. It owes a row for each line of the table.

```aicd
verdict: deferred #2250
answer: It changes no decision: the verdict keeps its word and nothing reads cleared for it. #2250 holds it, with the two limits this round measured, and this record holds the tested fix. `gaps.md` names it.
```

## Confirmations

```aicd
confirms: round-22#1
```

```aicd
confirms: round-22#2
```

What holds: the list, the quote and the second opener on a line are refused at the run's heading by the daemon's reader, and the list by the check's arm too. Round 22's 580,608 texts run again: the 134,134 that the page hid and 7a373eef2 cleared are all refused. 120,000 random texts of this round, with other tags, marks, indents and fences above the run, cleared 19,686, and the page shows the run in each. The two texts that quote a run in a bare fence get the one sentence at the quoted heading, and run 3's `withheld` reads.

What matched: the wider rule against what an inspector writes. A table with `<br>`, a `<details>` whole or with a template's comment in it, a template's comment over blank lines or in a list, HTML quoted in a fence, in a list's fence or in backticks are taken, left as they were but for the table above, and refuse no later run. Of the 32 shapes in three places, none that 5e2897eab read is refused. The 474 inspections of the history read as before.

What matched: the writer on its own sections, place 4. 2,938 sections, two shapes around each verdict, each with 109 later ones below it, `-->`, `?>`, `]]>` and `</pre>` among them: 320,242 pairs, all written and read, and no section changes at a second write.

What matched: the two limits `gaps.md` names, run.

- HTML opened by `<?`, `<!DOCTYPE` or `<![CDATA[` in one run and closed in another. A cleared run between them reads as `cleared`, and a browser shows nothing of it. v0.23.0 and 5e2897eab refused it. So a run withdrawn that way would count, which is the harm of round 22's first finding, and I hold it no finding: nobody takes a text back with these, which are no comments. A comment within one is refused.
- A `<pre>` on the line below another tag, with a blank line in it. Of 87,846 texts built for it, 230 read as `cleared` while the page hides the run. In the shortest, `</pre>` stands alone on a line and words with a `<!--` behind them stand on the next. v0.23.0 and 5e2897eab refused it. The harm is the same, and so is my judgment: five lines must fall so, and the comment must open behind words.

The same holds of a run in a `<div hidden>` or a `<template>`: read since #2104, refused before, and no way a person takes a run back.

What matched: the whole of both issues, as this branch holds them. For #2104, the blocks, the refusals and the quotations of every other record read as they did at 7a373eef2, over the 10,561 texts of the history and 240,000 generated ones, so rounds 1 to 5 stand. For #2237, place 1 and place 2 are not touched by the range, place 3 refuses a newer section with no verdict that reads, and place 4 is the pairs above. I would withhold the pull request for none of it. The merge of the base below the target is the one git makes alone.

`node scripts/file-sizes-notice.mjs --grew b6d7edeb5` named files the merge of the base changed, and none of the range.

`node apps/desktop/scripts/case-candidates.mjs --new b6d7edeb5` printed, beside lines of cases the merge brought, four of the range, all `unasserted`: `inspection-runs.test.ts:107`, `:146`, `:156` and `:165`. Each stands, since the assertions stand in `bothRead`.

Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`: the check's reader, run to its end before the case reads

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| Round 22's generated texts and 120,000 random ones through `readInspection`, each rendered by the repository's `commonmark` with its comments taken out as a browser does | 0 hidden and cleared |
| 32 shapes of prose and 18 of other HTML through the readers of v0.23.0, 5e2897eab, a4c6f201b, 7a373eef2 and the target | finding 1, *Confirmations* |
| 87,846 texts with a `<pre>` on the line below another tag | 230 hidden and cleared, the limit `gaps.md` names |
| 120,000 generated texts through `readRuns` and `inspection_runs.read` | 0 differ |
| The cases of `inspection-runs.test.ts` through a small runner in the clone and not through the suite | 16 hold |
