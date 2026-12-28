# Inspection: 1798349686-a-roles-words-close-no-issue

## Claims re-run

"The renderer" is `gh api markdown` with `mode=gfm` and `context=octocat/Hello-World`, asked with invented text alone. The runs of code stood in clones at `39c57837f`, which the work item's records alone follow.

| Claim | Source | Command | Result |
|---|---|---|---|
| A role's text is quieted in each part of the body, and the sheet's section names the closing commits | `trail/phases/phase-1.md`, `trail/phases/phase-4.md`, the breaks of `github.ts` | `agentic mutate apps/desktop/src/daemon/github.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request-sections.test.ts"`, 6 breaks | holds: 6 red |
| The release's paragraph is quieted, and a commit whose issue a `Closes` line names is left out | the same two records, the breaks of `release-close.ts` | the same with `test/release-close.test.ts`, 2 breaks | holds: 2 red |
| The repairs of rounds 1 and 2: the mark before the `^`, the hyphen of a label, a label's letters, the bound on marks before blanks, a footnote's doubt | `trail/rounds/round-1.md` finding 4, `trail/rounds/round-2.md` findings 2 and 3 | the same on `quiet-text.ts` with `test/quiet-text.test.ts test/closing-issues.test.ts`, 5 breaks | holds: 5 red |
| Both files are red at round 2's target | `trail/rounds/round-2.md`, the `answer:` of finding 1 | the two files with `quiet-text.ts` of `76f549165` | holds: 31 cases fail |
| The base's reader counts a comment and indented code, and no address, no `GH-` and no link | `trail/phases/phase-2.md` *The cases shown able to fail* | `closingIssues` of the base and of HEAD on nine texts | holds: seven differ, as the changelog and the renderer have it |
| Git's search finds a message in capitals, and a branch with no known base reads as not read | `trail/phases/phase-4.md`, the breaks of `closing-commits.ts` | `closingCommits` over a scratch repository, as built and with each of the two parts taken out, bundled with esbuild, in place of the test file | holds: each break changes the answer |
| Nothing a role writes is live, and a quieted text is its own result | `trail/rounds/round-3.md` *Probes* | `quietText` on 76 texts of the inspector's own, each result to the renderer | holds: 0 live; the mark shows in a formula written in code and in a span a table's cell cuts, as `gaps.md` says |
| The mark shows in some code | `changelog.md`, "In some code you can see the mark" | `quietText` over the repository's 464 Markdown files | holds: it shows in this work item's own records alone, which write it themselves |
| `gaps.md` as changed after round 3 says what the reader leaves out | `trail/rounds/round-3.md` *Nits* | the renderer on each form | holds at HEAD: the sentence on a `<pre>`, which did not hold, is gone |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A pull request Owlery opens or whose body it writes anew closes the issues its own first part names, and no other; a role's text closes nothing and notifies nobody | each call that sends a text to GitHub; `github.ts`, `pull-request-send.ts`, `release-close.ts` of `apps/desktop/src/daemon` | holds for the body and the title. The message of a merge is phase 3's, in the second pull request, which finishes the issue (`frame/plan.md` *Judgments of the run*) |
| The text still reads as the role wrote it, a code span or a place in it among them | `apps/desktop/src/daemon/quiet-text.ts`; the 76 texts | holds |
| A case holds each part of the body that carries a role's text, with a keyword, a reference by address and a mention | `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/release-close.test.ts` | holds |
| The comments: a comment and indented code close nothing, an address closes, of a list the first alone, and a quoted line closes | `apps/desktop/src/daemon/closing-issues.ts` | holds |

## Notes

No note.

```aicd
target: 43b721d0d833fb3da58f8981802a3d41098a39e5 against bf5d2e9ad790a5c9da42e3da4820dd2abde7411e
Verdict: cleared
```
