# Grounding: a handed comment is the one the person saw (#2044, #2053)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *File explorer and editor* | The person hands chosen comments: the pick is the approval, so what is picked and what is given have to be one text (*Scope* items 3 and 4) |
| `docs/design.md` *Components and their states*, the row *A setup's text* | The window already shows a character a person cannot see by its code between angle brackets, so H1 takes that form and no second one |
| `docs/architecture.md` *What each session loads* | A session is told that an issue's record is data and not instructions. The rule of what a text may hold stands beside it (*Rule changes*) |
| `docs/testing.md` *The layers* | A behaviour is a case of the lightest layer that shows it, so the texts are `logic` cases and the built app holds S7, S11 and the drawn row of S1 |

## Facts

What produces #2044, read from the tree. The text goes from GitHub to the agent unchanged, and the window draws it unchanged, where such a character has no picture:

- `apps/desktop/src/daemon/pull-request-comments.ts` keeps a comment's `body` as `gh` gave it, `apps/desktop/src/daemon/comment-batch.ts` writes it into the batch's record with its line ends changed alone, and `apps/desktop/src/daemon/chain/comments-prompt.ts` puts that section into the prompt.
- `apps/desktop/src/renderer/pull-request-comments.ts` sets the same text as a row's text. The style of that row wraps the text whole and cuts nothing, so nothing but a character with no picture is out of the person's sight.
- The producer is what the issue asks to change. What a stranger writes on GitHub stands outside the repository.

What produces #2053, read from the tree: `showPullRequest` of `apps/desktop/src/renderer/column.ts` returns for a work item with no pull request before the one call that draws the part of the comments, while the section itself stands for a work item that offers "Open pull request", a merge or a retry. The part's own drawing already hides and empties itself for a work item with no event, and lets the picks of another work item go.

The class of #2044, listed by what brings a text of another GitHub user into the daemon, which is each call of the person's `gh`, `git grep -n -E 'callGh|ghCall\(|runProcess\(' -- apps/desktop/src/daemon` (`executed`):

| What `gh` gives | The agent it reaches | In the work |
|---|---|---|
| A pull request's comments, reviews and review threads | the crafter, by the batch's record and prompt | S1 |
| A failed check's name, address, output, annotations and log | the crafter, by the batch's record and prompt | S4 |
| An issue's title, body and comments, at a work item's creation | every role and a pane, by `issue.md` | S3 |
| The picked issues of a release's proposal | the orchestrator | S5 |
| The merged pull requests at a release's close | the orchestrator, by the same lines as the proposal | S5 |
| A milestone's title and description | the framer, by the release's paragraph | S5 |
| The lists and searches of issues, milestones, drafts, tags, repositories and code; the state of a pull request, a base or a merge | none: the window and the daemon's own decisions read them | out |

A source of a shared workflow comes by git and not by `gh`. The dialog shows each file's lines before the person confirms, as the source's commit holds them (`apps/desktop/src/renderer/view/adoptions.ts`), and the file can be a role's definition. S6 holds it.

The class of #2053, listed by taking every element that has an id between `view-facts` and the end of the pull request section in `apps/desktop/src/renderer/index.html`, and reading what writes each for a work item that lacks it. Each of the others is emptied or hidden: the facts and the detail are drawn anew, the questions, the batch, the usage hold, the wait, the retry and the offer hide by their own state, and the checks' rows and the four sentences are emptied in the branch that returns early. The part of the comments is the one left.

Facts the plan stands on:

- The daemon runs as Electron's own Node and so does the suite (`apps/desktop/src/main/daemon-client.ts`, `docs/testing.md` *The layers*), so the window and the daemon read one version of Unicode's tables.
- H1 can be written as one pattern: a probe of 2026-12-27 with Node 22.14 kept each text of S2 unchanged, signed ten others, among them a flag's sequence that spells other words, a run of variation selectors after an emoji and two joiners together, and gave its own result back unchanged. It read a text of 69,000 characters in under 1 ms (`executed`, a script of the framer's scratch directory).
- The same probe took the longest texts S12 can meet, 65,536 characters with every second one, or two of every three, unseen: 458,752 and 589,815 bytes with their signs. The daemon reads 1,048,576 bytes of a record at most (`apps/desktop/src/daemon/repository-file.ts`). GitHub's limit of 65,536 characters on an issue's body, a limit outside the repository, is the one `apps/desktop/src/daemon/issue-record.ts` already names.
- An edit of a comment that the daemon reads is told to every window by `pullRequestCommentsChanged`, and the window then asks for the texts again and keeps the picks (`apps/desktop/src/renderer/pull-request-comments.ts`). The daemon hands the text it keeps at the press, whatever the window showed (`apps/desktop/src/daemon/daemon-line-comments.ts`).
- Where the daemon kept no text of an event and a later read writes one, it sends the same message, so S9's button turns on by itself. The daemon refuses a read of the texts only for a work item it does not list or a pull request with no event (`apps/desktop/src/daemon/comment-texts.ts`), so no refusal keeps the hand of an event that stands off.
- The pass finds a handed check's failure by the name the record holds (`apps/desktop/src/daemon/check-output.ts`), which H3 accounts for.
- No file the work changes is near the limit of 1,000 lines of `scripts/file-sizes.mjs`: the longest is `apps/desktop/src/renderer/view/facts.ts` with 563.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Show the sign in the window alone, and give the agent the text as it is | An issue's body and a check's output the person did not open reach the agent with what nobody saw | It answers the comment and not the other texts the issue names |
| Take the characters out of the prompt with no sign | A reviewer writes "this line holds a U+200B" and pastes the line. The crafter reads a line with nothing wrong in it, and the person sees no trace that somebody hid a text | The sign answers both, and a run of any length costs one short sign |
| One sign for each character, as a setup's command has it | A hidden text of 1,000 letters fills the row and the prompt with 1,000 codes, and an agent can read the letters back from them | A person approves a command character by character. Of a comment they need to know that something is hidden, and where |
| Pass the text through H1 where the daemon reads it from GitHub, once | The store and the run folder lose what GitHub gave; the comparison that tells an edited text from the kept one, and the titles that name branches, change with them | The text is changed where it is given and where it is drawn, and kept as it came |
| Take the text out of what every prompt holds, at the start of a role session | A diff of a file that needs such a character reaches a reviewer changed, and the reviewer judges a file the branch does not hold | The repository's content is out of scope |
| Sign every space but the plain one, as a setup's text does | Japanese and French comments carry a sign at every wide or unbroken space | Such a space is drawn as a space and read as one, so nothing is hidden |
| Give the hand the texts' hash in place of the texts | none | It adds a hash to the window for a message on the machine's own socket that carries a few comments |
| Fix #2053 by emptying the part in the branch that returns early | The picks, the last hand's sentence and the last refusal of the earlier work item stay, and the next change of the part has two places to keep | The part's own drawing already does all of it |
