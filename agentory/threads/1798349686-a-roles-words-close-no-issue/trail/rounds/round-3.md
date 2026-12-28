# Review round 3: 1798349686-a-roles-words-close-no-issue

```aicd
target: eb05979, fixes 76f5491..3c5174b
```

A verifying round of the four findings of round 2. The range also holds the merge of the base with #2150. GitHub's renderer below is `gh api markdown` with `mode=gfm` and `context=octocat/Hello-World`, asked with invented text alone.

## Findings

None. No third finding of the root that rounds 1 and 2 share was found, a doubt mended for one shape that breaks another.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the seven descriptions of round 2 are counted again, and `placesOf` ends a tag, a comment and a declaration where HTML does (`apps/desktop/src/daemon/quiet-text.ts`, `HTML`). On round 2's 4,936 descriptions two answers differ from round 2's target with its patches or from round 1's: getsolus/packages#5606, now counted, and a2aproject/a2a-java#350, now not. GitHub closed issue 3050 by the first and none by the second. On 3,910 descriptions no round had read, most written with coding agents, bots or HTML, no answer differs from round 1's target. On both sets, no issue that GitHub closes is left out by a doubt. Of 100 texts a person or an agent may write, none is counted that the renderer draws as no reference. The departure from round 2's patch is sound: reading each end by the rule of its own language is what keeps the next shape from needing a mend.

```aicd
confirms: round-2#2
```
What holds: each of round 2's eleven texts is drawn as written, with nothing live. The mark before the `^` stands in the texts that have no note, and a label with a note takes the hyphen in any case of its letters.

```aicd
confirms: round-2#3
```
What holds: a line of blanks and a list mark before 101 blanks put nothing in doubt. The bound on where the last mark stands keeps the time: the longest of the hostile runs took 335 ms while other runs were under way, and the time of one text grew with its length up to 262,144 characters.

```aicd
confirms: round-2#4
```
What holds: the search of round 2 prints `apps/desktop/src/daemon/git-past-settings.ts` alone.

What matched: `Fixes:#303` with no blank behind the colon closes nothing. GitHub's own page of a2aproject/a2a-java#350 draws a link there and marks no closing word, issue 303 is an issue, and the pull request lists none as closed. That is one description. A search of 2,252 more found no other of that form, so the rule rests on it and on the drawing.

What matched: the merge of the base. The paragraph of `docs/architecture.md` that opens "A work item's build waits" differs from this branch's side by #2150's sentence on an archived work item alone, and from the base's side by `closing-issues.test.ts` on its `check:` line alone. The Korean edition differs from each side by the same two.

What matched: the changelog's two changed sentences and the lines `gaps.md` gained say what the reader does, but for the nits below. H1 names the mark before the `^`.

The three lines `case-candidates.mjs --new` prints stand for round 1's reasons: `quiet-text.test.ts:113`, `:156` and `routing-declaration.test.ts:111` share a table's shape and hold different functions, `closing-issues.test.ts:103` and `:147` hold S16 and S18, and `closing-issues.test.ts:34` and `view-lists.test.ts:409` hold unrelated subjects.

Cases that drive another program: none in `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/quiet-text.test.ts`: functions and texts, no program

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the daemon's close of a release, and the work adds the commit the release's body names to one of its cases.

## Nits

| What differs | Location |
|---|---|
| A `<pre>` whose raw text holds a `<` right before a letter, such as `if (a <b) {`, is left out of the list: that tag ends at the `>` of `</pre>`, so the `<pre>` reads as never closed, and a closing line below the block is not counted though GitHub draws it. No description of the 8,846 holds it | `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md` *Not done* |
| "though GitHub closes by them" is known of the blank before the colon, the comment's address and the former name alone. For `&nbsp;`, `@name;` and a word between two `$$` the renderer draws the reference, and no pull request shows a close | `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes: it is labelled `unverified`, and this round ran no test file, no lint and no built app | the whole diff | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `closingIssues` on the 4,936 descriptions of rounds 1 and 2, at round 1's target, at round 2's with its patches and at this one | 2 differ, both as GitHub has it |
| `closingIssues` on 3,910 more descriptions, at the same three | 0 differ |
| `closingIssues` beside `closingIssuesReferences`, on the 7,643 of both that merged into a default branch, in three sets | 1,216 of 1,231, 3,002 of 3,028 and 3,342 of 3,384 equal. Where GitHub closes more, the causes are a repository's other name, a comment's anchor, a blank before the colon, and issues of a list behind its first. Where the reader counts more, each is a plain closing line, many with a number that names no issue |
| `closingIssues` on 100 texts of logs, templates, JSX, tables, comments and addresses, beside the renderer | 0 counted that are not drawn; 9 drawn and not counted: the two of `Fixes:` with no blank, the `<pre>` of *Nits*, a tag with no `>`, a no-break space, bold around the word or the number, an address with `/` behind it, and one between `<` and `>` |
| `**Closes:** #<n>` and the other forms drawn and not counted, on those of the 8,846 descriptions that merged into a default branch | 3 references: 2 with bold around the word and `Fixes:#303`; GitHub closed none by them |
| `quietText` on the hostile texts and formulas of round 1, each result to `gh api markdown` | 309 texts it changes: 0 live, and each result quieted again is itself |
| `closingIssues` and `quietText` on 60 random Markdown texts beside the renderer | 0 live; 1 of 127 counted references is drawn as no link, `#1</pre>` with a word behind it, a limit `gaps.md` names |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the four files of round 1, whose lines hold, and `daemon-release-close.test.ts` |
