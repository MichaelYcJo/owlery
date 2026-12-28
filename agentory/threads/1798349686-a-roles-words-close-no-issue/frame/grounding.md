# Grounding: a role's words in a pull request's body close no issue and notify nobody (#2063)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own, and no file passes the limit of `scripts/file-sizes.mjs`. |
| `docs/architecture.md` *Records are committed to the repository*, the rule that opens "The check posts its verdict" | The inspection section is a copy of the newest verdict block, and the pull request check refuses one that differs. So the block is not quieted. It stands in a fence. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Once every work item of a release" | The release's body carries a `Closes` line for each issue the merged descriptions close, so the reader of those descriptions decides what a release closes. |
| `docs/architecture.md` *Role sessions run detached from the user's environment* and `apps/desktop/role-bundle/skills/implement/SKILL.md`, "No commit the branch holds leaves its history" | A commit's message cannot be mended after the crafter made it, so *Scope* items 5 and 6 act at the merge and in the body. |
| `docs/roadmap.md` *Releases and the tracker*, the rule that opens "A pull request closes an issue only where it meets every item" | Closing an issue is a judgment, which a word in a role's prose is not. |

## Facts

**What produces the symptom.** `apps/desktop/src/daemon/github.ts` composes the body and puts each role's text in as it stands. That stands in this repository and is what the issue asks to change.

- F1 The body of a work item's pull request is composed and rewritten in `apps/desktop/src/daemon/github.ts`, and every caller goes through it: the pull request stage, the person's press, the watch's rewrite, and the chain command's `body`. The ledger's export writes the findings through the same function, so it gains the same quieting.
- F2 Every part of that body, listed from the function that joins them:

| Part | A role's text in it | What becomes of it |
|---|---|---|
| Heavy decisions, steps left | what, why heavy, grounds, how: live | quieted |
| Inspection section | the verdict block, in its record's fence | stays |
| The sheet: each finding | what the finding says: live. Its places stand in code spans | quieted; a place that holds a backtick is written so that its span holds |
| The sheet: closes, counts, costs, refused calls, lines not read | Owlery's sentences, with a role's or a person's name in a code span | stays |
| Screenshots' links | a file's path, encoded, and an alt text, which GitHub reads as no text | stays |
| What changed | the changelog whole: live | quieted |
| Broad gate | the run block, in its fence | stays |
| Decided without asking | what, grounds: live | quieted |
| The body on a hotfix branch | none | stays |

- F3 Every other place a role's or a stranger's text reaches GitHub, listed from each call of `gh` and of git in `apps/desktop/src` that writes there (`gh pr create`, `edit`, `merge`; `gh issue create`, `edit`; `gh release edit`; `gh api` with `POST` or `PATCH`; `git commit`, `commit-tree`, `tag`, and the pushes). Owlery writes no comment and no review.

| Place | The text | Is it live there |
|---|---|---|
| Title of a work item's pull request | the person's title, or the title of the issue it was made from, or the first commit's subject | Not in the title itself for a closing word (F4). GitHub writes it into the commit of a squash or of a merge, where a closing word is live. Whether a mention in a title notifies is `unverified`; `frame/questions.md` Q1 answers it. |
| Commit messages of the branch | the crafter's own, which it commits itself | A closing word is live once the commit reaches the default branch, in any way. A mention notifies nobody (F4). |
| Message of a squash or a merge commit | GitHub's own default, made by the repository's setting from the title, the commits' messages or the description | A closing word is live on the default branch. The daemon hands no message today. |
| Subjects of Owlery's commits | constants with a number, a version, a file's name or a branch's name | Nothing is live: no such text puts a blank between a closing word and a reference. |
| Title of the release's pull request, the message of its tag | a version | Nothing. |
| Body of the release's pull request | merged titles in code spans, grounds in code spans, `Closes` lines of Owlery's; the error of a session that failed, as it stands | The error is live. |
| Settle's pull request, with its version move | paths and rows in code spans, the settler's account in a fence | Nothing. |
| Note of a release | the changelog fragments, which the person reads and can change before the press | A closing word acts on nothing (F4). A reference and a mention are live. |
| Issue of a carried decision | each text in a fence or a code span | Nothing. |
| Milestone's description | the opening's order, which the person read, and grounds in a code span | GitHub's documents name no closing there. |

- F4 GitHub's documents, read 2026-12-27. "Linking a pull request to an issue" (https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue): the nine closing words, before `#<number>` or `<owner>/<repository>#<number>`, with a colon or in capitals, in a pull request's description or a commit's message; the full form for each issue of a list; a description's words count only where the pull request targets the default branch; a commit's word closes "when you merge the commit into the default branch". "Autolinked references and URLs" (https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/autolinked-references-and-urls): the five forms of a reference; "references generate a backlink", and an address on `redirect.github.com` generates none. "Basic writing and formatting syntax" (https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax): a mention "will trigger a notification", for a person who can read the repository. "Configuring commit squashing for pull requests" (https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/configuring-commit-squashing-for-pull-requests): the default message is the title with the commits' messages, or the one commit's message, or what the setting names. The changelog of 2025-12-08 (https://github.blog/changelog/2025-12-08-removing-notifications-for-mentions-in-commit-messages/): a mention in a commit's message notifies nobody.
- F5 `executed`, `gh api markdown -f mode=gfm -f context=octocat/Hello-World -f text=<made-up text>`, 2026-12-27. GitHub's renderer makes a link of `#1`, `GH-1`, `octocat/Hello-World#1`, an issue's address with or without its scheme, `\#1`, `&#35;1`, `&num;1` and `octocat/Hello-World/issues/1`, and a mention of `@octocat`, `\@octocat` and `&commat;octocat`, in a paragraph, a quote, a heading, a table, bold text and a `<details>` block. It makes none in a code span, a fence, an indented code block or an HTML comment.
- F6 `executed`, the same command. `#<span></span>1`, `@<span></span>octocat`, `GH-<span></span>1` and `https:<span></span>//github.com/octocat/Hello-World/issues/<span></span>1` render as the same characters with no link and no mention, and the empty element stays in the HTML. An address inside `<code>` still becomes a live reference. `` fixes `#1 `` in one paragraph, with its closing backtick in the next, is live.
- F7 `executed`, a read of 14,847 merged pull requests into the default branches of 20 public repositories through `gh api graphql`, each description beside `closingIssuesReferences`, the issues GitHub says it closes, without those linked by hand, 2026-12-27. Where one form alone named an issue: in an HTML comment, 0 of 379 closed; by its address, 591 of 655; `GH-<n>`, 4 of 5; a link with a text whose target is the issue's address, 19 of 24; in a fence or a code span, 0 of 2. A closing word before a link to `redirect.github.com` closed 0 of 387. A closing word on a quoted line closed in each of the 2 descriptions where no other line named the issue. The rest of an address's or a link's count names pull requests, deleted issues or repositories GitHub did not link. So a link's target closes though the renderer marks it as no reference, and a quoted line closes, which the issue's second comment says GitHub does not do.
- F8 `unverified`: that GitHub closes no issue and notifies nobody by H1's form in a real pull request, and closes none by H2's in a real commit. It follows from F4 to F7: what the renderer links is what closed, and the parted text is no reference to it. Showing it needs a pull request on GitHub, which this run does not make. `frame/questions.md` Q1 names who answers it.
- F9 `executed`, `gh api graphql` with `viewerMergeHeadlineText` and `viewerMergeBodyText` on this repository's pull requests #2091 and #2100, 2026-12-27: GitHub gives the subject and the body it would write for the viewer and the method, by the repository's setting, with the `Co-authored-by` lines. For #2100 they are the message of its merge commit. `gh pr merge --help` of version 2.100.0 lists `--subject`, `--body` and `--body-file`.
- F10 The daemon asks GitHub to merge in two places, `apps/desktop/src/daemon/merge-ask.ts` for the press and the delegated merge of a work item and `apps/desktop/src/daemon/release-merge.ts` for a release's two merges. Both read the base last before the call and both name the head.
- F11 `apps/desktop/src/daemon/markdown-walk.ts` says which lines of a Markdown text stand in a fence or a comment and where it is not sure. It is a port of the pull request check's walk and changes with it. It reads no code span. `commonmark` 0.31.2, a dependency of the package since #2059, says which lines are a paragraph, a fence, indented code or HTML. It gives no place in the text of what stands inside a paragraph, and its reading there took 15 s on 65,536 characters of `[a](`, on 2026-12-28.
- F12 `apps/desktop/src/daemon/github.ts` holds 893 lines at the commit read, and `scripts/file-sizes.mjs` refuses a file past 1,000. #2015's second part and #2017 add lines to it, so the new subjects stand outside it.
- F13 The second reader of `closingIssues` is #2017's `apps/desktop/src/daemon/issue-done.ts`, on its branch on 2026-12-27. Its frame leaves the HTML comment and the indented code block to this issue.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Each role's text whole in a code span or a fence, as the settle's body does | A decision with a code span and a place reads as one grey line with its backticks shown, and a changelog loses its headings and lists. | The issue asks that the text reads as the role wrote it. |
| The reference alone in backticks | A backtick of the role's that the reader paired wrongly pairs with the new one, and the reference comes out live. | A mark that misread code can turn live fails to the harm. H1's mark cannot: at worst it is seen. |
| The reference in `<code>` | An address in it still becomes a live reference (F6). | It does not hold one of the issue's three. |
| A character with no width between the sign and the number | The person copies a command from a step and it fails, with nothing to see. An agent that reads the body back gets a hidden character. | #2044 takes such characters out of what an agent reads. |
| A backslash or an entity before the sign | GitHub's renderer reads `\#1`, `&#35;1` and `\@octocat` as live (F5). | It does nothing. |
| Quiet only a reference that follows a closing word | GitHub's words for "follows" are not documented past the two forms: a link's target counts, bold text may. A reference with no closing word still writes a link back into the issue it names, in another repository too. | The issue names a reference beside the closing word, and a missed form closes an issue. The cost is that a bare `#12` in the body is no link. |
| Ask GitHub's renderer at each send which stretches are live | A body cannot be sent while the renderer does not answer, and the renderer marks no link's target, which closes (F7). | It adds a call that can fail and still misses a form. |
| The package `commonmark` for the inside of a paragraph too | It gives no place to write a mark at, a long text holds the daemon for seconds (F11), and its reading differs from GitHub's in a table, a bare address and a formula. | `quiet-text.ts` takes the blocks from it and reads the inside of a paragraph itself. |
| Leave commit messages out of the work | A crafter's "fixes #12" closes the issue at the merge while the body says nothing. | It is the issue's harm by another door, and the same grammar finds it. |
| Rewrite the crafter's commits before the push | The round records name commits by id. | A work item's branch is never rewritten. |
| Hold a delegated merge while a commit's message closes an issue | A finished work item waits on a person for a message nobody can change. | The person learns it from the body, and opens the issue again with one press. |
| Always hand `gh` a message of Owlery's own | The repository's setting for a squash's message stops counting. | Only a message that would close an issue is changed. |
| Read closing words from GitHub's rendering of each description | A build that waits for an issue would make one call for each description at each read, and a link's target is not marked (F7). | The forms that differ are few and named in S16 and S17. |
| `quiet-text.ts` inside `apps/desktop/src/shared/unseen-text.ts` of #2044 | One module answers for what a person cannot see and for what GitHub acts on. | They are two subjects, one for text that comes in and one for text that goes out. |
