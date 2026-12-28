# Design: a handed comment is the one the person saw (#2044, #2053)

The tree as read at `060c452a2`.

## Scope

In:

1. **One module says what an unseen character is and how a text another person wrote is shown.** `apps/desktop/src/shared/unseen-text.ts` is a new module that the window and the daemon both import. It gives H1. The characters and the sign of `apps/desktop/src/renderer/view/shown-command.ts` move into it. That file keeps its own showing of a setup's text, which signs each character by itself and every space but the plain one too, and whose result does not change (S13).
2. **No agent is given an unseen character of a text another person wrote on GitHub.** The daemon passes each such text through H1 where it writes it into a record or a prompt, and a record or a prompt that gains a sign there says once what a sign stands for, so no agent copies one into code. The places are the class that `frame/grounding.md` lists by the daemon's calls of `gh`: the issue's record (S3), the section of a handed comment and of a handed check in a batch's record and the text of a handed check's failure (S1, S4), the changes given to the judgment of a release's proposal and of its number, and the title and the description of a milestone in the frame stage's prompt (S5). What the daemon keeps of GitHub's texts in its run folder and its store stays as GitHub gave it.
3. **The window shows the same text the agent is given, before the person picks it.** The view's rows of a pull request's comments, a failed check's name and its output are drawn through H1 (S1, S4). So are the lines of the files the dialog "Shared workflows" lists before an adoption (S6): the person approves another person's text there too, and it reaches an agent as a role's definition.
4. **A hand takes the text the person picked.** A pick holds for the text it was made on, a comment whose text is not on screen is not handed, and the daemon refuses a hand whose text is no longer the one it keeps (H2, S7 to S9).
5. **A view shows nothing of another work item's pull request.** The view's pull request section draws the part of the comments for every work item it draws, one with no pull request among them, so the part empties itself and lets the picks go (S11).
6. **The documents of *Rule changes*, in both editions, and the screenshots** of the view `pull-request-comments`. The scene's review holds a run of unseen characters, so the shot shows the sign.

Out:

- What the repository itself holds: its code, its documents, its commits' messages and the paths of its files. An agent reads those with git and its own tools in the worktree, and no person's pick gives them.
- The person's own words: line comments, the order of a release, a request. They reach the agent as the person typed them.
- The names a work item takes from its issue's title in the window's lists, its branch and its pull request's title. No agent is given them where an issue's record stands.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "or the prompt carries none of them" | An `issue.md` or an open batch that a build before this one committed | The record keeps the characters, and an agent that reads it reads them, a pass of that open batch among them | The record is a commit of the person's branch, and a rewrite of it changes a file the person may have reviewed. Each new record is clean | A pass over each work item's records at the daemon's start or at a stage's start, a commit of its own on the branch, and cases for a worktree that cannot take a commit | deferred 2026-12-27, nothing owed: only a record an earlier version wrote leads there, and mending it rewrites a commit the person may have reviewed |
| "keeps emoji and scripts that join letters with such characters readable" | The one joiner, non-joiner or zero-width space that H1 keeps beside a letter of a script that uses it, and the ones inside an emoji | The prompt carries that character, and the window draws none of its own for it | The issue asks for those texts to stay readable. One such character spells nothing, and H1 marks a second one beside it | Nothing: marking it breaks the text the issue asks to keep | deferred 2026-12-27, nothing owed: the issue asks for these texts to stay readable, and one such character spells nothing |
| "text the person was never shown" | The person picks a failed check without pressing "Show output", or hands over an issue whose body the window does not show | The agent is given the text, with a sign for each unseen run | The person can open the text at the row or on GitHub, and nothing in it is hidden from them there but what the sign now shows the agent. The issue's harm is a text that cannot be seen | The form and the release dialog would read and show each issue's body and comments, and the hand would wait for a press of "Show output" | deferred 2026-12-27, nothing owed: the issue asks that the person sees the characters or that the prompt carries none, and the prompt carries none |
| "each other text of another person that a hand-over gives an agent" | The path of the file a comment stands on, where the file's own name holds an unseen character | The batch's `location:` and the prompt carry the path as git holds it | The path names a file of the work item's own branch, and a changed path names no file | A refusal of the hand for such a path, beside the refusals of a path a `location:` cannot name | deferred 2026-12-27, #2006: the name is of a file of the work item's own branch, and a changed path names no file |
| "each other text of another person that a hand-over gives an agent" | An agent of a pane that reads GitHub by itself, through `gh` or a page | The agent reads the text as GitHub gives it | No press of Owlery's gives the text, and Owlery does not stand between a pane's agent and the network | A wrapper of `gh` on a pane's `PATH`, which would change what the person's own commands print | deferred 2026-12-27, nothing owed: no hand-over of Owlery gives the text |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a comment with unseen characters | Given a comment by another login whose text holds a word in the invisible tag characters. When the view shows the comments, then its row shows the sign of H1 at that place. When the person hands it over, then the batch's heading and words, GitHub's hunk and the crafter's prompt hold the same sign, and none of them holds one of the characters. A review's text and a bot's comment give the same | a `logic` case on the row's text and the record's words from one raw text, which compares the two; a case that hands the comment to a daemon and reads the record and the prompt; the built-app case of the view. Each is red at the base |
| S2 texts that need such characters | Given a comment with joined emoji, a skin tone, a keycap, a heart with its variation selector, a flag of England, Persian and Hindi words with their joiners, Khmer and Thai text with zero-width spaces, and Japanese text with an ideographic space. Then the row, the record and the prompt hold it unchanged but for its line ends | a `logic` case on H1 for each |
| S3 an issue | Given an issue whose title, body and one comment each hold unseen characters. When a work item is made from it, then `issue.md` holds a sign in place of each run, its reader still reads the number, the title and the address, and one sentence of the record says what a sign stands for. A record of an issue with no such character is the same text as today | a `logic` case on the record's text and its reader; the cases of `apps/desktop/test/issue-record.test.ts` for the unchanged text |
| S4 a failed check | Given a check whose name and output hold unseen characters. Then its row and "Show output" show the signs, and the batch's record and the crafter's prompt hold them. The pass still finds the failure's text by the name the record holds, for a record of an earlier build with the raw name too | `logic` cases on the row's facts, on the record and on the prompt, with the record's name taken back to the failure |
| S5 a release's judgments and the milestone | Given an issue or a merged pull request with unseen characters in its title, a label or its text, or a milestone with them in its title or description. Then the prompt of the release's proposal, of its number and of the frame stage hold signs and none of the characters. A text's cut at the byte limit counts the text with its signs | `logic` cases on each prompt |
| S6 a shared workflow | Given a source whose file differs from the copy by unseen characters alone. When the dialog shows the plan, then the removed and the added line both stand and the added one holds the sign. What the commit writes is the source's file as it is | a `logic` case on the plan's words |
| S7 an edit while the comment is picked | Given a picked comment. When its author edits it on GitHub and the view reads the new text, then the row shows the new text, its pick is let go, and one sentence under the buttons says that a picked comment was edited and names its author. A pick of a comment whose text did not change stays | a case on the view's facts for the picks that stay, and the built-app case that edits a review's text, which picks the review first |
| S8 an edit the window has not read yet | Given a hand whose comment's text differs from the one the daemon keeps by then. Then the daemon writes no batch, marks nothing handed and answers with one sentence that says the text changed since the view showed it and to read it and hand it again | a case on what a hand takes, and one on the daemon that reads the branch's head unchanged |
| S9 a text not on screen | Given a picked comment while the read of the texts waits, was refused or gave no text of it. Then "Hand to the crafter" is off, and "Set aside" works as before. It turns on once the text stands on the row. A failed check picked alone is handed as before. A picked event that holds no words, such as an approval, leaves the button on, and the press says which event holds none, as before this work | a case on the view's facts |
| S10 a window or a daemon of an earlier build | Given a hand from a window that sends no text. Then the daemon hands the text it keeps, through H1. Given a daemon that does not know the text's field, then it hands as it did, and the row the person picked from showed the signs | the case of S8 with the field absent |
| S11 another work item's view | Given a work item whose pull request has comments and a failed check, one picked, and a second one with no pull request whose section stands since it offers "Open pull request". When the person opens the first and then the second, then the second's section holds no comment, no check, no box and neither "Hand to the crafter" nor "Set aside". Back on the first, nothing is picked and no sentence of an earlier press stands | a built-app case that opens the two in turn, red at the base on the part left standing |
| S12 a long issue | Given an issue's body of the length GitHub allows, in which every second character is unseen. Then `issue.md` stays within the bytes the daemon reads of a record | a `logic` case on the record's bytes |
| S13 a setup's text | Given a setup's command with unseen characters, an emoji and a wide space. Then the window shows it as today, each such character by its own code | the cases of `apps/desktop/test/view-repository-setup.test.ts`, unchanged but for an import |

## User flow

The person who hands another person's writing to the crafter follows a changed flow. They see a sign where a comment held something unseen, a comment edited after they picked it asks to be read and picked again, and a comment whose text is not shown cannot be handed. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/shared/unseen-text.ts` exports `seenText(text: string): string`. It writes `\r\n` and a lone `\r` as `\n`. An unseen character is one of Unicode's general category C but for the line feed and the tab, a line or a paragraph separator, a default-ignorable code point, or U+2800. These stay: inside an emoji, a joiner between two pictographs, one variation selector U+FE0E or U+FE0F after a pictograph, U+FE0F inside a keycap, and the tag characters of the flags of England, Scotland and Wales; and one U+200B, U+200C or U+200D alone, directly after a letter, with its marks, of any script but Latin, Greek, Cyrillic, Han, Hiragana, Katakana and Hangul, or directly before such a letter and after any character a person sees but a space. Each other run of unseen characters becomes one sign: `⟨U+200B⟩` for one, and `⟨U+E0072 and 12 more⟩` for a run, with the first character's code point in upper-case hexadecimal of four digits at least and the count of the others. A space of any width stays. The function gives its own result back unchanged | phase 2, which draws the window's texts through it; an agent and a person, who read the sign |
| H2 | An entry of `handPullRequestComments` that names a comment may hold `text`, the text of the last `pullRequestComments` the window drew the row from, as the daemon sent it and not as it was drawn. The daemon compares it, as text, with the one it keeps when it takes the message, and refuses the whole hand where one differs (S8). Absent, it compares nothing (S10) | the daemon, from a window of this build or an earlier one |
| H3 | The section of a handed check in a batch's record names the check as H1 shows its name, and a reader finds the check's failure by comparing the names as H1 shows both | the crafter's pass, and a daemon of a later build |

## Rule changes

| Rule | Document |
|---|---|
| The daemon gives an agent a text that another person wrote on GitHub with a sign in the place of what a person cannot see, and the window shows the person a pull request's comments and failed checks with the same signs before they hand them over | `docs/architecture.md`, *What each session loads*, and `docs/architecture.ko.md`, *세션마다 싣는 것* |
| `issue.md` holds the issue's title, body and comments as that rule writes them | `docs/aicd.md`, *A work item's directory*, and `docs/aicd.ko.md`, *작업의 디렉터리* |
| A batch's section of a handed comment holds its words and GitHub's hunk, and one of a handed check its name, as that rule writes them | `docs/aicd.md`, *The record blocks*, and `docs/aicd.ko.md`, *기록의 블록* |
| A work item carries its issue's texts as that rule writes them | `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and `docs/product.ko.md`, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* |
| A hand takes the comment's text the view showed when the person picked it, and a text edited since is read and picked again | `docs/product.md`, *File explorer and editor*, and `docs/product.ko.md`, *파일 탐색기와 편집기* |
| A text another person wrote stands in the window with a sign in the place of what a person cannot see, in the comments on a pull request, a failed check's name and output, and the files of a shared workflow; a comment is picked again after its text was edited, and is handed only while its text stands on its row | `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태* |

## Statements of a rewritten fact

### R1 what `issue.md` holds of the issue

*Scope* item 2.

```
git grep -n -E 'as `gh`( issue view)? gave (it|them)|issue as (GitHub|`gh issue view`) gave|`gh issue view` gave' -- . ':!agentory/threads' ':!*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/issue-record.ts`, "work item's directory, written once at the work item's creation from what" | `rewritten` |
| `apps/desktop/src/daemon/issue-record.ts`, "The text of `issue.md` for the issue as `gh issue view` gave it" | `rewritten` |
| `apps/desktop/src/daemon/issue-record.ts`, "The issue as GitHub gave it when the work item was made" | `stands`, since it says when the issue was read, and the record itself says what a sign stands for (S3) |
| `apps/desktop/test/issue-record.test.ts`, "`gh issue view` gave, and the reader the daemon takes its number" | `rewritten` |
| `apps/desktop/test/issue-record.test.ts`, "This session's work item was made from GitHub issue #7." | `stands`, as the sentence it pins |
| `apps/desktop/role-bundle/agents/inspector.md`, "picked from, as `gh` gave it when the work item was made" | `stands`, since it says when the issue was read |
| `apps/desktop/test/role-bundle-review.test.ts`, "Where your prompt names `issue.md`, the issue the work item was picked from" | `stands`, as the sentence it pins |
| `docs/aicd.md` *A work item's directory*, "the issue the work item was picked from, as `gh` gave it" | `rewritten` |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A work item can start from an open issue of its repository on GitHub" | `rewritten` |

### R2 what a batch's record holds of a handed comment and check

*Scope* item 2, H3.

```
git grep -n -E "diff hunk( where it has one|, where it has one| and its text)|every other character of the lines|its words with each line end" -- . ':!agentory/threads' ':!*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/comment-batch.ts`, "its address (`handedSays`); GitHub's diff hunk where it has one" | `rewritten` |
| `apps/desktop/src/daemon/comment-batch.ts`, "place, its words with each line end written as" | `rewritten` |
| `apps/desktop/src/daemon/comment-batch.ts`, "block holds, so every other character of the lines and the words stands" | `rewritten`, for the handed sections alone |
| `apps/desktop/src/shared/protocol.ts`, "Hands the comment events of a work item's pull request that `events` names" | `rewritten`, for H2 as well |
| `docs/aicd.md` *The record blocks*, "A batch of line comments" | `rewritten` |

### R3 how the window shows a text another person wrote

*Scope* item 3.

```
git grep -n -E '[Ii]ts text whole|under it stands the text, whole|press shows the text under the row|the text the window read,|its lines marked, or null|under it the file.s lines in a box' -- . ':!agentory/threads' ':!*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/column.ts`, "its output (./view/facts, `CheckRowOutput`) and the text the window read," | `rewritten` |
| `apps/desktop/src/renderer/index.html`, "What others wrote on the pull request, under the checks' rows" | `stands`, since it names the parts of a row and not a text's characters |
| `apps/desktop/src/renderer/pull-request-comments.ts`, "A row of the list: the box that picks the event" | `stands`, for the same reason |
| `apps/desktop/src/renderer/view/adoptions.ts`, "What the dialog shows of one path the plan writes" | `rewritten` |
| `apps/desktop/src/renderer/view/pull-request-comments.ts`, "Its text whole, `NO_WORDS` where GitHub gave none" | `rewritten` |
| `apps/desktop/test/view-pull-request-comments.test.ts`, "lists the people's events and then the bots'" | `stands`: its texts hold no unseen character |
| `docs/design.md` *Components and their states*, "The dialog of a repository's shared workflows" | `rewritten` |
| `docs/design.md` *Components and their states*, "A failed check's output" | `rewritten` |
| `docs/design.md` *Components and their states*, "The comments on a pull request" | `rewritten` |

### R4 which file says what a person cannot see

*Scope* item 1.

```
git grep -n -E 'UNSEEN|signOf' -- apps/desktop/src/renderer apps/desktop/src/shared apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/shown-command.ts`, "The characters a page draws as nothing" with `UNSEEN` | `removed`, `apps/desktop/src/renderer/view/shown-command.ts#UNSEEN` |
| `apps/desktop/src/renderer/view/shown-command.ts`, "The sign of a character a person could not see" with `signOf` | `removed`, `apps/desktop/src/renderer/view/shown-command.ts#signOf` |
| `apps/desktop/src/renderer/view/shown-command.ts`, the uses in `shownText` and `holdsUnseen` | `rewritten`, to take both from the new module |

### R5 which texts a hand takes

*Scope* item 4, H2.

```
git grep -n -E "with the text the daemon keeps of each|whose text .textOf. gives|person hands chosen comments|whose text the daemon keeps none" -- . ':!agentory/threads' ':!*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/comment-events.ts`, "already, holds one with no words, or holds one whose text `textOf` gives" | `rewritten` |
| `apps/desktop/src/daemon/daemon-line-comments.ts`, "comment events named, with the text the daemon keeps of each" | `rewritten` |
| `apps/desktop/src/shared/protocol.ts`, "Hands the comment events of a work item's pull request that `events` names" | `rewritten` |
| `apps/desktop/src/shared/protocol.ts`, "Answers a `readPullRequestComments`: the text the daemon keeps of each comment event" | `stands`, since the answer carries the text as the daemon keeps it (H2) |
| `apps/desktop/test/comment-events.test.ts`, "refuses an empty pick, an entry that names no event" | `stands`, since each refusal it holds stays |
| `docs/product.md` *File explorer and editor*, "What other people write on a work item's pull request returns to the work item" | `rewritten` |
| `docs/roadmap.md` *Releases and the tracker*, "The second part of milestone 5: after the PR, and limits" | `stands`, as what release 0.9.0 shipped |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The setup's own list of the characters a person cannot see | `apps/desktop/src/renderer/view/shown-command.ts#UNSEEN` | `apps/desktop/src/shared/unseen-text.ts`, which both showings read |
| The setup's own sign of one | `apps/desktop/src/renderer/view/shown-command.ts#signOf` | `apps/desktop/src/shared/unseen-text.ts` |

## What the daemon could do beyond the issue

- **Say in the notification and on the work item's line that a comment holds unseen characters**, as "lee wrote on the pull request, with 13 characters you cannot see". The daemon holds the text at the read, before a window opens. It costs a field of the comment's event and one arm in the line's and the notice's words. It is a convenience: the row shows the sign before anything is handed.
- **Tell the person when a commit of the branch, or a merge of the base, brings unseen characters into the code.** The daemon reads each diff and could name the file and the line to the round's proofer and in the Changes tab. It costs a read of every diff, a rule for the files that need such characters, and a part of the Changes tab.
- **Say a sign in the issue lists too.** The form's list of issues and the release dialog draw a title as GitHub gave it. Drawing them through H1 costs one call at each list. No agent is given the raw title, so it is a convenience.

Framed 2026-12-27 by framer, before the build.
