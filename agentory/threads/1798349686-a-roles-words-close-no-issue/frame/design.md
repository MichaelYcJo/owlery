# Design: a role's words in a pull request's body close no issue and notify nobody (#2063)

The tree as read at `ca4edf28fe1295f2a34b4252144af12f339d660e`.

Words used below. A **closing word** is `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves` or `resolved`, in any case, with or without a colon. A **reference** names an issue, a pull request or a discussion: `#12`, `GH-12`, `owner/name#12`, or an address that holds `/issues/12`, `/pull/12` or `/discussions/12`. A **mention** is `@name` or `@organization/team`. A text is **live** where GitHub acts on it: closes the issue, writes a link back into the thing referred to, or notifies the person. **A role's text** is what a role wrote, a stranger's words it repeats among them. **To quiet** a text is to write it so that nothing in it is live.

## Scope

In:

1. **One module quiets a text for a body.** `apps/desktop/src/daemon/quiet-text.ts` gives H1. It is the one place that says what GitHub reads as a reference, a mention and a closing word, and the other modules of this work read it there.
2. **The body of a work item's pull request.** Each part that carries a role's text puts it in quieted: the heavy decisions, the steps left for the person, each finding of a round, the changelog, and each decision made without asking (S1 to S7). `frame/grounding.md` F2 lists every part and what becomes of it. The composition stays in `apps/desktop/src/daemon/github.ts`.
3. **The number's paragraph in the release's pull request.** The sentence of a session that failed gives the session's error as it stands. The body quiets the paragraph (S8).
4. **The title.** The title a work item's pull request is opened with is quieted as H2 states, since GitHub writes it into a merge's commit (S9).
5. **The message of a merge Owlery makes.** `apps/desktop/src/daemon/merge-message.ts` reads GitHub's and decides it, as H2 states. The act stays in the two places that call `gh pr merge` (S10 to S12).
6. **The commits that close an issue by themselves are named in the body.** A commit's message cannot be rewritten once the branch holds it. `apps/desktop/src/daemon/closing-commits.ts` finds each commit whose message holds a closing word before a reference, and the body names it (S13, S14). The definition `apps/desktop/role-bundle/agents/crafter.md` tells the crafter to write no such message (S15).
7. **Which issues a description closes is read as GitHub reads it**, as H3 states (S16 to S18). The reader moves out of `apps/desktop/src/daemon/release-close.ts`, which answers for a release's close, into `apps/desktop/src/daemon/closing-issues.ts`.

Out, with why:

- **Titles, paths and names that stand as a code span, and texts in a fence.** GitHub reads nothing in them (F5). `release-number.ts` and `release-settle.ts` keep them: the window draws the same sentences and reads a code span, and would show the marks of H1.
- **The note of a release.** A closing word acts in a pull request's description or a commit's message alone (F4). The person reads the note in the dialog, can change it, and publishes it, and a mention there can be meant as a credit.
- **An issue Owlery opens at "Carry to an issue…".** Each text of the record stands in a fence or a code span already.
- **"Copy issue".** It fills the clipboard. Owlery posts nothing.
- **A milestone's description.** What a role wrote in it stands as a code span, or the person read it in the dialog before the press.
- **A line that names the work item's own issue.** Owlery's words in the body name no issue as closed today, and #395, which asked for that line, is closed. A person who wants the merge to close an issue writes `Closes #12` in the body outside Owlery's sections. No rewrite touches that line.
- **Characters a person cannot see.** That is `apps/desktop/src/shared/unseen-text.ts` of #2044: it reads a text that comes from GitHub, for an agent and the window. This work writes a text that goes to GitHub. Neither calls the other. The marks of H1 are plain ASCII, so a body read back through #2044's module gains no sign.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "whose body it writes anew" | A pull request an earlier build opened, whose body this build rewrites. | Owlery's own sections are quieted at the next rewrite, the findings of the rounds among them. The heavy decisions, the steps, the changelog and the decisions stay live as the earlier build wrote them. | They stand outside every pair of markers, beside lines the person may have written, such as a `Closes #12` they mean. Owlery cannot tell the two apart. It ends with the pull requests open at the update. | A comparison of each such line with the earlier composition of the same records, and a rule for a line the person changed. | rejected 2026-12-27: it ends with the pull requests open at the update, and a guess at whose line it is could undo a line the person wrote |
| "A pull request that Owlery opens" | A pull request a pane's session opens with `gh` itself. | The sections the chain command writes are quieted and name the closing commits. What the session writes around them is live. | The session writes that text and sends it. The daemon never holds it. | A check of the body after the session opened it, and an edit of a text a session wrote. | deferred 2026-12-27, #2006: the session writes and sends that text itself, and Owlery's own sections of it are quieted |
| "closes the issues its own first part names, and no other" | A commit whose message closes an issue, where the person merges on GitHub, a merge keeps the branch's commits (a merge commit or a rebase), or the base's merge queue makes the commit, which ignores the message and the method a call hands it. | GitHub closes the issue once the commit reaches the default branch. The body names the commit and what its message says (S13, S14). Where the repository has GitHub write the description into the message, a closing word that stands in code there closes too, on GitHub's page and in the queue, and the body does not name it. | No commit of a branch is rewritten, a merge on GitHub's page asks Owlery nothing, and GitHub's schema gives a queue's merge no message. | A rewrite of the branch before its first push, which the rule on a work item's branch refuses, or a refusal of the crafter's commit at the moment it is made. | deferred 2026-12-27, #2006: the body names the commit before the merge, and the crafter is told to write none |

## User scenarios & acceptance *(mandatory)*

The **set** of a case is: a closing word before `#12`, before `owner/name#12`, before `GH-12` and before an issue's address; the same address as the target of a link with a text; a reference with no closing word; a mention of a person and of a team; and `&num;12` and `&commat;name`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Each part of a new body | Given records whose heavy decision (what, why it is heavy, grounds), step (what, how, grounds), finding, changelog and decision (what, grounds) each hold the set, when the body is composed, then GitHub's rendering of it holds no link to an issue and no mention, and no link in it leads to an issue's address on `github.com`. | A `logic` case for each part on the composed text, red at the base; the run on the real path of phase 1. |
| S2 It reads as written | Given S1, then the characters a person sees in the rendering are the role's, in their order. A link with a text keeps its text and still leads to the issue. A reference or an address that stands bare is no link any more. | A case that compares the visible text of captured renderings; the same run. |
| S3 Code and places stay | Given a role's text with a code span, a fenced block, a place such as `src/a.ts:12`, and `@scope/package` inside a code span, then each stands byte for byte. | A `logic` case. |
| S4 What is not certainly code | Given a text where a renderer could read a stretch as code or as prose, such as a backtick that pairs with one of another line, a backtick inside a tag, or a fence that never closes, then a reference and a mention in it are quieted. It may show the marks of H1. | A `logic` case whose texts and renderings were captured from GitHub's renderer. |
| S5 Owlery's own words | Given a body, then the sentences Owlery composes, its marker lines, the two copied record blocks, each finding's places and the screenshots' links stand as before this work. | The existing cases of the body, unchanged but where their role text holds the set. |
| S6 A rewrite | Given an open pull request whose body a person edited, when a cleared inspection has Owlery rewrite it, then the findings' lines are quieted and every line outside Owlery's sections stands byte for byte, the person's `Closes #12` among them. | A `logic` case; the existing cases of a rewrite. |
| S7 The limit | Given a body that passes GitHub's length once it is quieted, then parts give way in the order they do today, counted on the quieted text. | A `logic` case. |
| S8 The release's body | Given a release whose number was kept because the session failed with an error that holds the set, then nothing of the error is live in the release's pull request, and its lines `Closes #<number>` stand. | A `logic` case, red at the base. |
| S9 The title | Given a work item made from an issue titled "Crash after closes #12 for @name", when its pull request opens, then the title shows the same words, with `#12` and `@name` in backticks. A reference in a title with no closing word before it stands. | A `logic` case, red at the base; a case of the sending that reads the title `gh` was given. |
| S10 A merge whose message would close an issue | Given a merge Owlery makes by squash or by a merge commit, whose message GitHub would write with a closing word before a reference to an issue the description does not close, then the merge carries H2's subject and body. Where the message holds no such word, the call is the same as today. | A `logic` case on H2; cases of the press, of the delegated merge and of the release's merge that read the call `gh` was given. |
| S11 The message is not read | Given the read of the message fails or gives no text, then Owlery makes no merge, and says why where a failed read of the pull request's base says it. The press answers with the sentence, and a delegated merge tries again at its next read. | A case of each of the two. |
| S12 The head moves meanwhile | Given a commit that reaches the branch between the read of the message and the merge, then GitHub refuses the merge by the head Owlery names, as it refuses it today. | `at the base:` `apps/desktop/src/daemon/github.ts` calls `gh pr merge` with `--match-head-commit <head>`; a case that the call with a message still names the head. |
| S13 A closing commit of the branch | Given a commit of the branch whose message says "fixes #12", when the body is composed or rewritten, by the daemon or by the chain command, then the sheet's section names the commit, quotes those words in a code span, and says that GitHub can close the issue once the commit, or a squash that repeats its message, reaches the default branch. The body the daemon opens a hotfix branch's pull request with, which holds no such section, says it at its end. Where no commit says so, each is as today. Where git cannot give the messages, each says that Owlery did not read them. | A `process` case over a repository, and a `logic` case on the section. |
| S14 A closing commit of a release | Given a commit the release brings to the default branch whose message closes an issue that the body's `Closes` lines do not name, then the release's body names it the same way. | A `logic` case on the body, and a case of the close. |
| S15 The crafter is told | The definition tells the crafter that a commit's message holds no closing word before a reference, and why. | A case that reads the definition in the tree. |
| S16 What closes nothing | Given a description whose only `Closes #12` stands in an HTML comment or in an indented code block, then neither a release's body closes issue 12 nor does a build that waits for it start. | `logic` cases on the reader, red at the base; the run on the real path of phase 2. |
| S17 What closes | Given `Fixes https://github.com/<owner>/<name>/issues/8`, `Fixes GH-8`, `Fixes [a text](<that address>)` or the quoted line `> Closes #8`, for this repository, then issue 8 is read as closed. Of `Closes #8, #7` only 8 is. | The same. |
| S18 A place the reader is not sure of | Given a closing word where the reader cannot tell whether GitHub reads it, then it is not read as closing. An issue that stays open costs a press, and one closed by mistake is lost from the list. | A `logic` case. |

## User flow

The work changes no flow a user follows: every press, dialog and line of the window stays. What changes is text on GitHub.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `quietText(text)` of `apps/desktop/src/daemon/quiet-text.ts` takes a role's text in Markdown and gives it quieted. It reads an escape and an entity as the character they stand for, and writes an empty `<b></b>` between the sign and what follows, which GitHub draws as nothing: after the `#` of a reference, after `GH-`, after the `@` of a mention, after the whole of an entity that stands for one of these, and before the number of an address. A bare address that holds one of these marks, on whatever page it leads to, has its scheme parted the same way, and `www.` after its first letter, so that no shorter address is left as a link. The address of an issue between `<` and `>` loses these two signs. A formula between `$$` and `$$` that may name one of these once its markup is taken out opens with the mark too: GitHub makes no formula of a text that holds it, and draws the text. In the label of a footnote a hyphen stands in place of the mark, since the label is drawn as a number and a tag in it costs the note its text. In brackets that open with a `^` and have no note, the mark stands before the `^` too: GitHub drops what follows the first tag in them otherwise. The address of an issue, a pull request or a discussion that is a link's target, a link definition's or a tag's attribute gets `redirect.github.com` in place of `github.com`, and on any other host the first digit of its number percent-encoded. A `#` counts before a digit, whatever stands before it. `GH-` counts before a digit in any case, and an `@` before a letter or a digit, each where no letter or digit of ASCII stands before it. It changes nothing inside code or an image's words, and counts a stretch as code only where no other reading of the text is possible. The lines of one list item are one text to it, since a backtick pairs across them. What a finding's line of the ledger's export holds is quieted by the same call, since a person publishes that document. Quieting a quieted text gives the same text. | GitHub; a person who reads the body's source |
| H2 | `apps/desktop/src/daemon/quiet-text.ts` quiets a title with `quietTitle(title)`, and a commit's message with `quietMessage(message, repository, kept)`, which takes the issues to leave alone too. Neither text is Markdown, so the quieting is another than H1's: a reference that follows a closing word is put in backticks, "fixes `#12`", one that already stands inside a longer stretch of backticks among them. A reference with no closing word stands, so the `(#<number>)` GitHub ends a squash's subject with stays, which `apps/desktop/src/daemon/release-note.ts` reads. `kept` holds each issue that the pull request's description closes, of whichever repository (H3), and a closing word before one of those stays live. In a title no closing word stays live. A mention stands in a message, since GitHub notifies nobody by a commit. In a title, one outside a code span is put in backticks. Before a merge by squash or by a merge commit, Owlery reads the subject and the body GitHub would write (`viewerMergeHeadlineText`, `viewerMergeBodyText`) and the description, in one read before the last read of the base, and hands both texts to `gh pr merge` only where quieting changed one: the subject as an argument, and the body on the call's standard input. A rebase writes no message, and nothing is read for it. | GitHub; `release-note.ts` |
| H3 | `closingIssues(description, repository)` of `apps/desktop/src/daemon/closing-issues.ts` keeps its name, its arguments and its result, the numbers ascending and once each. Beside it `issuesClosed(description, repository)` gives what it closes in every repository, each as `owner/name#12` in lower case, which H2's `kept` is. | phase 3; `apps/desktop/src/daemon/release-close.ts`; `apps/desktop/src/daemon/issue-done.ts` of #2017 |
| H4 | `closingsOf(message, repository)` of `apps/desktop/src/daemon/quiet-text.ts` gives each closing word before a reference in a commit's message, in the message's order: the words as they stand, the reference in them and the place in the message it begins at, the issue's repository as `owner/name`, and its number. A reference without a repository is of the one given. A closing word is given too where it is not certain that GitHub closes by it, as over an empty line. H2 quiets what it gives. | `quietMessage`, which `quietTitle` calls; `apps/desktop/src/daemon/closing-commits.ts` |

## Rule changes

| Rule | Document |
|---|---|
| A role's text in the body or the title of a pull request Owlery opens, or in a section it rewrites, reads as the role wrote it and acts on nothing on GitHub: only Owlery's own words and the person's close an issue | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가* |
| A merge Owlery makes carries a message that closes no issue the pull request's description does not close, but where a merge queue makes the commit, and a commit whose own message closes one is named in the body | the same section of the same two documents |
| The release's pull request closes the issues GitHub would read the merged descriptions to close, and leaves out one whose reading is not certain | the same section of the same two documents, in the rule that opens "Once every work item of a release that is not archived has merged" and in its Korean twin |

Phase 1 writes the first rule for the body, and phase 4 adds the title to it.

## Statements of a rewritten fact

### R1 What the reader of closing words counts

*Scope* item 7 and H3.

```
git grep -nE "GitHub reads no keyword|closing keyword the description|닫는 키워드로 가리키는|an indented code block or an HTML comment" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/release-close.ts`, "a code span (`outsideCode`), where GitHub reads no keyword. It reads no" and "other Markdown, so a keyword in an indented code block or an HTML comment" | `rewritten`, in the module the reader moves to |
| `apps/desktop/src/daemon/release-close.ts`, "begins or ends with a backtick, so GitHub reads no keyword and no reference" | `stands`: it says what a code span does |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "It carries `Closes #<number>` for each issue whose closing keyword the description" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "본문은 그 PR들의 설명이 닫는 키워드로 가리키는 이슈마다" | `rewritten` |

### R2 What a merge hands to `gh`

*Scope* item 5 and H2.

```
git grep -nE "Merges a pull request by its address|(calls|merges with) .gh pr merge|.gh pr merge.를 부릅니다" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/github.ts`, "Merges a pull request by its address with the method given, through `gh" | `rewritten` |
| `apps/desktop/src/daemon/daemon-release-close.ts`, "default branch it calls `gh pr merge` with that method and" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "It merges with `gh pr merge` only where `chain/pull-request.ts#mergeOwed` owes the merge" | `stands`: it says when a merge is made |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "In its turn of the base it reads the pull request's base again with `gh pr view`, and calls `gh pr merge`" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "그 base의 머지 차례에서 `gh pr view`로 PR의 base를 다시 읽고" | `rewritten` |

### R3 How the body and the title hold a role's text

*Scope* items 2 to 4 and 6.

```
git grep -nE "The title a work item's pull request is|with the work item's title$|The back's section of a body, as Markdown|What a person reads before a merge, above|the changelog whole, the newest run|the release took at its close where it took one" -- apps/desktop/src/daemon
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/github.ts`, "The title a work item's pull request is opened with: the work item's" | `rewritten` |
| `apps/desktop/src/daemon/github.ts`, "The back's section of a body, as Markdown between its two marker lines" | `rewritten` |
| `apps/desktop/src/daemon/github.ts`, "What a person reads before a merge, above a new body's inspection section" | `rewritten` |
| `apps/desktop/src/daemon/github.ts`, "where its record stands, the changelog whole, the newest run of the broad" | `rewritten` |
| `apps/desktop/src/daemon/pull-request-send.ts`, "keeps none, it opens one, ready, with the work item's title" | `rewritten` |
| `apps/desktop/src/daemon/release-close.ts`, "`number` of the number the release took at its close where it took one" | `rewritten` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reader of the issues a description closes, and its reader of code | `apps/desktop/src/daemon/release-close.ts#closingIssues`, `apps/desktop/src/daemon/release-close.ts#outsideCode` | `apps/desktop/src/daemon/closing-issues.ts` (H3). Its cases of `apps/desktop/test/release-close.test.ts` move to a file of that module with what each asserts. |

The work adds no gate, check, hook, label or line grammar, so it owes no mechanism in return.

## What the daemon could do beyond the issue

- **Name the work item's own issue in its pull request**, with a closing word where the person asks for one. #395 asked for it and is closed. Cost: one field of the route or a setting, one line of the body, its rule in two documents.
- **Tell the person which issues a merge closed.** After a merge the daemon could ask GitHub which issues it closed, and name one that no line of the body named, with a press that opens it again. Cost: one read for each merge, one notice, one call that writes to an issue.
- **Keep the links.** Where the daemon knows that a bare reference is of this repository, it could write it as a link through `redirect.github.com`. A person could press it, and it would act on nothing. Cost: a branch of H1 and its cases.
- **Quiet what "Copy issue" copies.** The person pastes a role's words into an issue, where a mention notifies. Cost: one call of H1, moved to a module the window shares.

Framed 2026-12-27 by framer, before the build.
