# Design: a work item starts from a GitHub issue (#50)

## Grounding

The tree as read at `e94f3776` (the routing commit on `647b901e`, the head of `release/v0.3.0` when the branch was cut).

The request is issue #50 as `gh issue view 50 --json body,comments` gave it on 2026-11-29: the *Done when* list, the section *Re-triage by #324, 2026-11-28*, which only renames the sealer to the inspector and *The seal* to *The inspection*, and the one comment of 2026-11-22, carried from #119. That comment asks this milestone to batch the questions of a request that hands over several work items, and to check an issue's line against the tree before it enters the batch. #53's re-triage of 2026-11-28 takes the batch across work items onto its question screen, naming the same comment, which #53 and #51 also carry, and `docs/architecture.md` *Code runs the order, the orchestrator judges* already states the check against the tree as the orchestrator's (`read`). So this work carries neither, and builds the pick of one issue for one work item, as *Done when* 1 asks.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *What the user sees in the first session*, step 1 | The first session starts with the person picking one real issue of their own repository. The pick is where milestone 3 begins |
| `docs/roadmap.md` *Milestones*, row 3 | GitHub Issues is the only tracker of the first version. #51, #53 and #55 depend on this pick, and #372 asks the route at it |
| `docs/product.md` *What we promise*: "Owlery posts no question on a GitHub issue" | Owlery writes nothing to an issue. `gh issue develop`, which links a branch to the issue on GitHub, is not used |
| `docs/product.md` *Foundation…*, the rule "A new work item makes a worktree…" | The branch is `owlery/<slug of the work item's name>`, made at the first commit in the worktree. The record's commit at the creation is that first commit, so a work item picked from an issue has its branch from the creation. The rule's sentence "With no branch picked, the worktree stands detached at the base, and the repository gains no branch" becomes false for such a creation, so `## Rule changes` narrows it |
| `docs/product.md` *What we deliberately don't do*: "Owlery deletes nothing of a person's work without that person's word"; "There is no mode that leaves records uncommitted" | A creation that cannot commit the issue's record removes only the worktree and the branch it made a moment ago, which hold nothing of the person's. A base that holds no records place gets no work item from an issue |
| `docs/product.md` *Foundation…*, "It stays light": "a feature costs nothing while nobody uses it" | The form asks `gh` for the issues when the person puts the focus in the issue field, and not at each opening of the form |
| `docs/architecture.md` *State lives in three places* | The issue's text is a work record, so it stands in the person's repository, committed. What the window shows of it is read from that record, as `decisions.md` is read (`daemon.ts:857#readRecord`), so a work item taken up on another machine shows it too |
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening "The daemon commits a person's word" | Every commit Owlery's code makes runs the repository's hooks and its signing, has five minutes, and is not pushed |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening "After a cleared inspection" | It says the daemon calls `gh` for pull requests "and for nothing else". This work calls `gh issue list` and `gh issue view`, so `## Rule changes` rewrites the sentence. The paragraph opening "The daemon runs a work item's review rounds" says nothing in the window starts the chain, and handing over an issue does from #55: this work starts no chain |
| `docs/iadd.md` *A work item's directory* | Readers find the directory by the `Branch` row of its `routing.md` (`decision-record.ts:163#workItemDirectories`, and the check's `pr-check/lib/routing.py:315#item_dir`, whose docstring says the branch is the only key), so a directory made at the creation needs its `routing.md` then. `<seconds>` is "the time of the chain's first start", which this work changes |
| `docs/iadd.md` *The record blocks*: "A field a script reads stands inside an `iadd` block" | The fields the daemon reads from `issue.md` stand in one `iadd` block, read by the block reader that exists (`record-blocks.ts`) |
| `docs/design.md` *Principles* 2 and 8; *A pull request that changes the window carries its screenshots* | The picker is a list to choose from, and no prompt box. Each new form gets a row in *Components and their states*, and the new view joins the screenshot list, in both editions |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call*, *Stand-ins* | A reader of `gh`'s answer is a `logic` call, a run of a `gh` stand-in is `process`, and one case end to end for each arm goes through the daemon (`pty`) |
| `CLAUDE.md` *Framing and research* | The flow is thought through against the tools below, and the design holds *What the daemon could do beyond the issue* |

What was run, each in the scratch folder `<scratchpad>/1795908399-a-work-item-starts-from-a-github-issue/frame/`, with gh 2.100.0 and git 2.54.0 (`executed`, 2026-11-29):

- **`gh` not logged in exits with 4.** `env -u GH_TOKEN -u GITHUB_TOKEN GH_CONFIG_DIR=<empty folder> GH_PROMPT_DISABLED=1 gh issue list --limit 1 --json number`, in a repository whose `origin` is on GitHub, exited 4 and printed "To get started with GitHub CLI, please run:  gh auth login". gh documents 4 as authentication required, so the daemon reads the code and not the words.
- **No remote, and a remote off GitHub, both exit with 1.** With no remote: 1 and "no git remotes found". With `origin` on gitlab.com: 1 and "none of the git remotes configured for this repository point to a known GitHub host. To tell gh about a new GitHub host, please use `gh auth login`". `git remote` printing nothing tells the first case apart exactly. The second is told by gh's own words, which the daemon passes on.
- **With two GitHub remotes and no default, gh lists the issues of the remote named `upstream`.** A repository with `origin` at MichaelYcJo/owlery and `upstream` at cli/cli listed cli/cli's issue 15179, exit 0, and wrote nothing to the repository's configuration. So a fork lists its upstream's issues, and the form names the repository its issues' addresses name.
- **The list of 100 open issues took 0.94 s.** `gh issue list -R MichaelYcJo/owlery --state open --limit 100 --json number,title,url,labels,assignees,author,updatedAt,createdAt` printed 100 issues, newest first.
- **`gh issue view` of a pull request's number answers with the pull request.** `gh issue view 384 -R MichaelYcJo/owlery --json number,title,state,url` exited 0 with `"state":"MERGED"` and an address under `/pull/`. A number that names nothing exited 1 with "GraphQL: Could not resolve to an issue or pull request with the number of 99999. (repository.issue)". So the daemon refuses an answer whose address is a pull request's.
- **`gh issue view --json comments` gives every comment.** cli/cli issue 14090, which `gh search issues --repo cli/cli --comments ">150"` named with 231 comments, came back with 231 in 2.73 s: 78,380 characters of comments beside a body of 1,649. Each comment carries `author`, `authorAssociation`, `createdAt`, `body`, `isMinimized` and `minimizedReason`.
- **A hooks path that names an ignored folder runs no hook in a fresh worktree.** In a repository whose `core.hooksPath` is `.husky/_`, a folder git ignores, a `pre-commit` there that exits 1 refused the commit in the main checkout, and ran in no worktree made with `git worktree add --detach`, where the commit exited 0. A hook under `.git/hooks` is shared with every worktree and runs there.

The tools a developer picks an issue up with, thought through:

- **GitHub's issue page** lists the open issues newest first, with labels, assignees and the count of comments, and filters by words. Its *Development* box creates a branch linked to the issue, which writes to GitHub. A developer often comes to Owlery with an issue's page or number already in hand, so a typed number or a pasted address has to reach any issue, listed or not.
- **`gh`**: `gh issue list` and `gh issue view {<number> | <url>}` read, and the second takes an address as well as a number. `gh issue develop {<number> | <url>}` makes a branch and links it on GitHub (`gh issue develop --help`, `read`).
- **VS Code's GitHub Pull Requests and Issues extension** (its `package.json` in microsoft/vscode-pull-request-github, read through `gh api` on 2026-11-29, `read`): its issue tree runs the queries "My Issues" (`is:open assignee:${user}`), the issues the person created, and recent issues. "Start working on issue" makes a branch `${user}/issue${issueNumber}` and puts "Fixes #N" in the commit message (`githubIssues.workingIssueFormatScm`). Owlery keeps its own branch rule, and leaves a closing keyword to the person (*What the daemon could do beyond the issue*).

### What the daemon could do beyond the issue

The daemon sees every work item of every repository on the machine. Taken into this work, being cheap and inside the pick: **an issue another work item already carries says so in the list**, matched by the issue's address across every repository the daemon keeps, which the window reads from the work items it already holds (*Scope* item 6). Left for issues the orchestrator files:

- The pull request the daemon opens for a work item picked from an issue names the issue, and whether it writes a closing keyword is the person's to set, since GitHub then closes the issue at the merge.
- The view says when the issue was edited or commented on after the pick, from its `updatedAt`, so the person decides whether the record is still the request. The record stays as picked.
- The picker offers a search through `gh issue list --search` beyond the newest 100.
- The inspection sheet sums the cost of every work item made from one issue, so a second attempt at an issue shows what the first one cost.
- A Claude Code pane of a work item made from an issue is told the record's path at its start, so the person's session reads the issue without being told.

## Scope

In:

1. **The daemon reads a repository's issues through the person's `gh`.** A module `src/daemon/issues.ts` lists the open issues, `gh issue list --state open --limit 100 --json number,title,url,labels,assignees,updatedAt`, and beside it the same with `--assignee @me`, the two at once, in the repository's main checkout, and reads one, `gh issue view <number> --json number,title,body,url,state,author,createdAt,comments`, with the environment and the time limit of the pull request's calls (`daemon.ts:4408#commandEnvironment`, `github.ts#GITHUB_LIMIT_MS`). Each answer is read by a reader the cases call with text. A read whose address is a pull request's is refused, with a sentence that says the number is a pull request's. A failure is one sentence the person can act on: no `gh` on the login shell's `PATH`, with the address of GitHub's CLI; `gh` exited 4, with "run `gh auth login` in a terminal, then list again"; `git remote` printed nothing, so the repository has no remote and no issue to pick; `gh` ran past its limit; and otherwise `gh`'s first line.
2. **The protocol carries the list, the read and the pick.** `listIssues` and `readIssue` from the window, answered by `issues`, which carries the issues assigned to the person apart from the newest (`assigned`), and `issue`. `createWorkItem` takes `issue`, a number. `WorkItem` takes `issue`: its number, title and address, or null.
3. **A creation with an issue makes the branch where no branch is picked, the directory where none names the branch, and the commit of what it wrote, before anything else of the work item.** The daemon reads the issue again with `gh issue view`, so the record holds the issue as it stood at the press of "Create", and not as the list held it. It makes the worktree as today (`worktrees.ts:682#createWorktree`). With no branch picked it makes the branch at once, named by `worktrees.ts:734#branchName` from the name the form sends and made by `worktrees.ts:829#makeBranch`, so the work item owns it. It refuses where the worktree holds no records root (`records-place.ts:184#rootOf`), with a sentence that names the base and says the records place has to stand on it. Where no directory names the branch, it writes `<root>/threads/<seconds>-<slug>/` with a `routing.md` (*Scope* item 4) and an `issue.md` (*Scope* item 5). Where one directory names a branch the person picked, it writes `issue.md` there, and refuses where an `issue.md` stands there already. It commits the files it wrote in one commit with the `IADD-Routing:` trailer (`stage-records.ts#recordIssue`, through `commitPaths`; the undo covers the issue's own steps: the branch, the check of the records root, the directory and the commit), under the daemon's bounds of a commit, before the setup copies a path or runs a command. Where a step after the worktree's creation fails, it removes the worktree and the branch it made (`worktrees.ts:1124#removeWorktree`, `:1131#removeBranch`), keeps no work item, and answers the form with the sentence, a hook's first words among them. It starts no chain.
4. **The routing an issue's creation writes holds the route the person chose in the form.** `chain.ts#routingText` takes the issue's number beside #372's route: with a route it writes that route's rows and the line that the person answered it at the creation, and *Why this way* ends with the issue's sentence; with none (a repository that is no Owl Chain, or a window of an earlier build) it writes the rows of the whole chain with a line that says Owlery answered it at the creation from issue #N. #51 adds the judged path. An issue picked with the route "Direct, no records" is refused before anything is read or made, since the direct route makes no records and `issue.md` stands in them.
5. **`issue.md` holds the issue as `gh` gave it.** A module `src/daemon/issue-record.ts` writes and reads it: a heading `# Issue #<number>: <title>`, one `iadd` block opened by `issue: <number>` with `url:`, `title:`, `state:` and `picked:` (the creation's time), then `## Body` with its author and the date (`gh issue view` gives no association for the issue's own author), and the body in a fence, then `## Comments`, each comment under a heading of its author's login, their association and the date, in a fence of its own. A fence is one backtick longer than the longest run of backticks in the text it holds, and three at least, so no line of the issue closes it or reads as the record's own heading. Line ends are written as `\n`. A comment GitHub hides (`isMinimized`) is left out. Comments are kept in their order while the file stays under `repository-file.ts#REPOSITORY_FILE_BYTES`, the limit the daemon's reader takes, and the record ends with a sentence that says how many comments were left out, hidden and past the limit, and the issue's address where they stand. The reader gives the block's number, title and address, or null for a record it does not read.
6. **The "New work item" form has a field "Issue".** It stands above "Name". Where the person puts the focus in it, the window asks the daemon for the list once for that opening of the form, and shows it under the field, headed by the repository the issues' addresses name: each issue's number, title, labels and assignees, and, where a work item the window holds carries the issue's address, that work item's name. The person moves through the list with ↑ and ↓ and picks with Return, or picks with the pointer. Words typed filter the list by the number, the title, a label or a login. A number, or an issue's address, that no listed issue holds is read with `readIssue`, and a closed issue reached so stands with the word "closed" beside it (`questions.md` Q2, its default). A pick fills "Name" with the issue's title, which the person may change, and stands in the field as its number and title, with a "Clear" button. A list that cannot be read says why under the field, with "List again". The field says the pick needs the records place where the repository's `records` reports none, and is disabled under "Register the repository only". A daemon of an earlier build answers no `listIssues`, so the field says that daemon lists no issues, and no creation with an issue reaches it.
7. **The line and the view show the issue.** The line's first row shows `#<number>` after the title, whose press opens the issue's address (`links.ts:16#openLink`) and selects no line. The line's menu holds "Open issue #<number> on GitHub". The view's facts hold a row "Issue" with the number and the title, which opens the address.
8. **The inspector reads the issue's record.** `chain.ts:718#inspectionPrompt` names `issue.md` where it stands, as it names the frame, and keeps the line that the work item names none for a work item without one. `role-bundle/agents/inspector.md` reads the record, where its prompt names it, as what was asked.
9. **The setup of the records place knows the record's name.** `records-place.ts:37#RECORDS` adds `issue.md`, so the setup refuses a repository whose ignore rules would keep it out of the tree.
10. **The screenshots show the new surfaces.** The screenshot run's stand-in for `gh` (`test/fixtures/sample-gh/gh`) answers `issue list` and `issue view` with two invented issues, the view's work item carries an `issue.md`, and the run adds the view "the "New work item" form listing a repository's issues", with the list open and one issue highlighted, in both appearances of Night watch.

Out, each with its home:

- Asking the route at the pick, and the route's rows in `routing.md`: #372. This work writes the form's route into the issue's routing (*Scope* item 4), and adds no route field.
- The orchestrator's judgment of the path: #51. The batch of the questions of several work items handed over at once: #53. The daemon's frame and craft in front of the chain, and the chain's start for a handed-over issue: #55.
- Issue trackers other than GitHub Issues: after the first version (`docs/roadmap.md` *Milestones*, row 3).
- What *What the daemon could do beyond the issue* leaves for issues.
- Reading an issue again after the pick. The record is the issue as picked, as *Done when* 3 asks.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| Pick from the list by keyboard | Given a repository whose records place stands and whose `gh` lists two open issues, when the person opens "New work item", moves the focus into "Issue", presses ↓ and Return and then "Create", then a work item named by the issue's title is made, its branch `owlery/<slug>` stands, and the branch's newest commit holds `routing.md` and `issue.md` in one new directory, with the `IADD-Routing:` trailer | `test/work-item-form.test.ts`, with a stand-in `gh` on the login shell's `PATH`; `test/daemon-work-items.test.ts` reads the commit |
| Pick by pointer, and the line and the view | Given the list open, when the person clicks the second issue and "Create", then the work item's line shows `#<number>` after its title, its view shows the row "Issue", and a press on either has the opener open the issue's address | `test/work-item-form.test.ts`, with `OWLERY_OPENER`; `test/view.test.ts` for the line's and the view's facts |
| A number or an address the list does not hold | When the person types `#7`, or pastes `https://github.com/<owner>/<repo>/issues/7`, then the daemon reads issue 7 and the form offers it. When the number is a pull request's, the field says so and offers nothing | `test/issues.test.ts` for the refusal of an address under `/pull/`; `test/view.test.ts` for the reading of a typed number and a pasted address |
| The record holds the issue as it was picked | Given an issue whose body holds a line of three backticks, a line `## Comments` and CRLF line ends, and a hidden comment, when it is recorded, then the record's reader gives back the number, the title and the address, the body stands whole inside its fence, the hidden comment is absent and counted, and an edit of the issue after the creation changes nothing of the record | `test/issue-record.test.ts` |
| A record that would pass the reader's limit | Given comments that would take the record past `REPOSITORY_FILE_BYTES`, when it is written, then it stays under the limit, keeps the body and the first comments in order, and says how many were left out and where they stand | `test/issue-record.test.ts` |
| `gh` cannot list | Given no `gh` on the `PATH`, or a `gh` that exits 4, or a repository with no remote, or a `gh` that prints "none of the git remotes…" and exits 1, when the person puts the focus in "Issue", then the field says the matching sentence with "List again", and "Create" with the field empty makes a work item with no issue, as today | `test/issues.test.ts` for each sentence; `test/work-item-form.test.ts` for one of them in the window, and the creation by hand |
| The base holds no records place | Given a repository whose main checkout holds the records place and whose base does not, when the person creates with an issue, then the form says that the base holds no records place, and no worktree, branch or work item is left | `test/daemon-work-items.test.ts` |
| A hook refuses the record's commit | Given a `pre-commit` hook under `.git/hooks` that exits 1, when the person creates with an issue, then the form shows the hook's first words, the worktree's folder and the branch are gone, and the daemon lists no new work item | `test/daemon-work-items.test.ts` |
| Owlery writes nothing to the issue | Through a pick, a creation and a pass of the inbox, every call the stand-in `gh` notes is `issue list` or `issue view` | `test/daemon-work-items.test.ts` and `test/work-item-form.test.ts` read the stand-in's notes |
| An issue another work item carries | Given a work item made from issue 7, when the form lists issue 7 again, then its row names that work item, and it can still be picked | `test/view.test.ts` |
| The inspector reads the issue | Given a work item whose directory holds `issue.md`, when its inspection's prompt is made, then it names `issue.md`, and for a work item without one it keeps saying the work item names none | `test/chain.test.ts`; `test/role-bundle.test.ts` for the definition's sentence |
| A daemon of an earlier build | Given a window whose daemon answers `listIssues` as unknown, when the person puts the focus in "Issue", then the field says the daemon lists no issues, and nothing the form sends carries an issue | `test/view.test.ts` |
| The screenshots | When `pnpm run screenshots` runs, then it writes the form listing issues in both appearances of Night watch, and the inbox and the view show the view's work item's issue | `test/screenshots.test.ts` |

## Data & interfaces

`src/shared/protocol.ts`:

- `WorkItemIssue`: `{ number: number; title: string; url: string }`. `WorkItem.issue?: WorkItemIssue | null`, read from `issue.md` of the work item's directory in its worktree, committed or not, with the other records (`daemon.ts:857#readRecord`). A daemon of an earlier build sends none, and a client reads its absence as null.
- `ListedIssue`: `{ number: number; title: string; url: string; labels: string[]; assignees: string[]; updatedAt: string }`.
- From the window: `{ type: "listIssues"; requestId: number; repo: string }` and `{ type: "readIssue"; requestId: number; repo: string; number: number }`. `createWorkItem` gains `issue?: number`, a positive integer, refused otherwise before anything is made.
- From the daemon: `{ type: "issues"; requestId: number; issues: ListedIssue[]; assigned: ListedIssue[]; cut: boolean }`, with `issues` the newest open issues, `assigned` the open issues assigned to the person `gh` is logged in as, and `cut` where the newest hold as many issues as their limit, and `{ type: "issue"; requestId: number; issue: ListedIssue & { state: "open" | "closed" } }`. A failure is the `error` answer that exists, with a sentence of *Scope* item 1.

`src/daemon/issues.ts`: `listIssues(cli)`, `readIssue(cli, number)` and `readPickedIssue(cli, number)`, with the folder in `cli.cwd`, the form's fields in `VIEW_FIELDS` and the creation's in `PICKED_FIELDS`, and the readers of each answer, with the sentence of each failure. It runs `gh` as `github.ts#runProcess` runs it: no shell, no terminal, a process group of its own, ended at the limit. `Daemon#githubCli`'s sentence for a missing `gh` names what Owlery cannot do, the pull request or the issues.

`src/daemon/issue-record.ts`: `ISSUE_FILE = "issue.md"`, `issueRecordText(issue, pickedAt, limit = REPOSITORY_FILE_BYTES)`, and `readIssueRecord(text): WorkItemIssue | null`, through `record-blocks.ts#read` with a kind opened by `issue:`.

`issue.md`, as it would be written for issue 50, shown indented here so that no line of it reads as a heading or a block of this design:

    # Issue #50: feat: a work item cannot start from a GitHub issue

    ```iadd
    issue: 50
    url: https://github.com/MichaelYcJo/owlery/issues/50
    title: feat: a work item cannot start from a GitHub issue
    state: open
    picked: 2026-11-29T10:00:00Z
    ```

    ## Body

    MichaelYcJo, <createdAt>

    ```markdown
    <the body as gh gave it, its line ends written as \n>
    ```

    ## Comments

    ### MichaelYcJo (OWNER), 2026-11-22T07:19:51Z

    ```markdown
    <the comment>
    ```

The record holds no cost, no state of the daemon and nothing of the person's machine.

## Rule changes

- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **A work item can start from an open issue of its repository on GitHub, and it carries the issue as the issue stood when the work item was made.** The "New work item" form has a field "Issue" above the name. Where the person puts the focus in it, the daemon lists the repository's open issues through the person's `gh`, the open issues assigned to the person first, under "Assigned to you", then the newest under "Newest open issues", each issue once and 100 at most of each; where none is assigned, the newest stand with no heading, and the person picks one by keyboard or pointer. Words filter the list by a title, a label or a login, and a number typed or an issue's address pasted reaches an issue the list does not hold. A pull request's number is refused. The pick fills the name with the issue's title. The creation reads the issue again, makes the branch at once where no branch is picked, writes the work item's directory with its `routing.md` and its `issue.md`, the issue's title, body and comments as `gh` gave them, or the `issue.md` alone into the directory that names a picked branch, and commits what it wrote before the setup runs, so a verdict reads the issue as it was picked and no later edit of it. Where the base holds no records place, or the commit fails as a hook can make it fail, the creation removes the worktree and the branch it made a moment ago and says why, and the form keeps the pick. An issue another work item already carries says so in the list, and can still be picked. The work item's line shows the issue's number after its title, its view lists the issue among its facts, and each opens the issue on GitHub. Where `gh` is missing, is not logged in or finds no remote on GitHub, the field says so in a sentence the person can act on, and a work item can still be made with no issue. Owlery writes nothing to an issue: it calls `gh issue list` and `gh issue view`, and no other command of `gh issue`.
    check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/view.test.ts apps/desktop/test/work-item-form.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **작업은 GitHub에 있는 저장소의 열린 이슈에서 시작할 수 있고, 작업을 만든 때의 이슈를 그대로 지닙니다.** "New work item" 양식은 이름 위에 "Issue" 칸을 둡니다. 사람이 그 칸에 초점을 두면 데몬은 사람의 `gh`로 저장소의 열린 이슈 가운데 사람에게 할당된 것을 "Assigned to you" 아래 먼저, 그다음 새것을 "Newest open issues" 아래 보이고(이슈마다 한 번, 각각 100개까지, 할당된 것이 없으면 새것만 제목 없이), 사람은 키보드나 포인터로 하나를 고릅니다. 낱말을 치면 제목, 라벨, 로그인으로 목록을 거르고, 번호를 치거나 이슈의 주소를 붙여 넣으면 목록에 없는 이슈에도 닿습니다. PR의 번호는 받지 않습니다. 고르면 이름 칸에 이슈의 제목이 들어갑니다. 만들 때 데몬은 이슈를 다시 읽고, 브랜치를 고르지 않았으면 브랜치를 바로 만들고, 작업의 디렉터리에 `routing.md`와, `gh`가 준 이슈의 제목과 본문과 댓글을 담은 `issue.md`를 쓰며(고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`만), setup이 돌기 전에 쓴 것을 커밋합니다. 그래서 판정은 고른 때의 이슈를 읽고, 나중에 고친 이슈에 기대지 않습니다. 바탕에 기록 자리가 없거나, hook이 그렇게 만들 수 있듯 커밋이 실패하면, 만들기는 방금 만든 worktree와 브랜치를 지우고 까닭을 말하며, 양식은 고른 이슈를 그대로 둡니다. 다른 작업이 이미 지닌 이슈는 목록에서 그렇다고 말하고, 그래도 고를 수 있습니다. 작업의 줄은 제목 뒤에 이슈 번호를 보이고, 작업 화면은 사실 목록에 이슈를 적으며, 둘 다 GitHub의 이슈를 엽니다. `gh`가 없거나, 로그인하지 않았거나, GitHub의 원격을 찾지 못하면 칸이 사람이 손쓸 수 있는 문장으로 그렇다고 말하고, 이슈 없이도 작업을 만들 수 있습니다. Owlery는 이슈에 아무것도 쓰지 않습니다. `gh issue list`와 `gh issue view`를 부르고, `gh issue`의 다른 명령은 부르지 않습니다.
    check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/view.test.ts apps/desktop/test/work-item-form.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: With no branch picked, the worktree stands detached at the base, and the repository gains no branch.
  to: With no branch and no issue picked, the worktree stands detached at the base, and the repository gains no branch.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 브랜치를 고르지 않으면 worktree는 바탕에서 detached 상태로 서고, 저장소에는 브랜치가 하나도 생기지 않습니다.
  to: 브랜치도 이슈도 고르지 않으면 worktree는 바탕에서 detached 상태로 서고, 저장소에는 브랜치가 하나도 생기지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon calls `gh` to list, create, edit, read and merge a pull request and to read the repository's default branch and merge method, and for nothing else: it writes no review.
  to: The daemon calls `gh` to list, create, edit, read and merge a pull request, to read the repository's default branch and merge method, and to list a repository's open issues and read one where a person picks a work item's issue, and for nothing else: it writes no review and writes nothing to an issue.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `gh`는 PR을 찾고, 만들고, 고치고, 읽고, 머지하는 데와 저장소의 기본 브랜치와 머지 방식을 읽는 데에만 부르며, 리뷰를 쓰지 않습니다.
  to: `gh`는 PR을 찾고, 만들고, 고치고, 읽고, 머지하는 데와, 저장소의 기본 브랜치와 머지 방식을 읽는 데와, 사람이 작업의 이슈를 고를 때 저장소의 열린 이슈를 찾고 이슈 하나를 읽는 데에만 부르며, 리뷰를 쓰지 않고 이슈에 아무것도 쓰지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-word.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/issues.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-word.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/issues.test.ts
- change
  file: docs/iadd.md
  section: A work item's directory
  from: where `<seconds>` is the time of the chain's first start
  to: where `<seconds>` is the time the directory was made, at the creation of a work item picked from an issue or at the chain's first start
- change
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  from: `<seconds>`는 체인을 처음 시작한 시각이고,
  to: `<seconds>`는 디렉터리를 만든 시각, 곧 이슈에서 고른 작업을 만든 때나 체인을 처음 시작한 때이고,
- add
  file: docs/iadd.md
  section: A work item's directory
  to: | `issue.md` | the issue the work item was picked from, as `gh` gave it at the work item's creation: an `iadd` block opened by `issue: <number>` holding `url:`, `title:`, `state:` and `picked:`, then the issue's body and each comment GitHub does not hide, each in a fence of its own, and how many comments were left out |
- add
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  to: | `issue.md` | 작업을 고른 이슈. 작업을 만들 때 `gh`가 준 그대로이며, `issue: <number>`로 열고 `url:`, `title:`, `state:`, `picked:`를 담는 `iadd` 블록, 이어서 이슈의 본문과 GitHub가 숨기지 않은 댓글 하나하나를 저마다의 울타리 안에 두고, 빠뜨린 댓글의 수를 적습니다 |
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: An issue picked with the route "Direct, no records" is refused before anything is read or made, since the direct route makes no records and the issue's record stands in them; the form says so and keeps the pick.
    check: apps/desktop/test/daemon-work-items.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: 이슈를 고르고 "Direct, no records" 경로를 고르면 무엇을 읽거나 만들기 전에 거절합니다. direct 경로는 기록을 만들지 않는데, 이슈의 기록은 그 안에 서기 때문입니다. 양식은 그렇다고 말하고 고른 것을 그대로 둡니다.
    check: apps/desktop/test/daemon-work-items.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Owlery keeps the answer with its time, writes its rows into `routing.md` at the chain's first start, and names it to each Claude Code pane of the work item.
  to: Owlery keeps the answer with its time, writes its rows into `routing.md` at the chain's first start, or, for a work item picked from an issue whose branch no directory names, at its creation, and names it to each Claude Code pane of the work item.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: Owlery는 그 답을 시각과 함께 간직하고, 체인을 처음 시작할 때 그 행을 `routing.md`에 쓰며, 작업의 Claude Code 칸마다 그 답을 알립니다.
  to: Owlery는 그 답을 시각과 함께 간직하고, 체인을 처음 시작할 때, 또는 이슈에서 고른 작업이고 그 브랜치를 가리키는 디렉터리가 없으면 작업을 만들 때 그 행을 `routing.md`에 쓰며, 작업의 Claude Code 칸마다 그 답을 알립니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The first step of a chain makes the work item's directory and its `routing.md`, which names the implementer as `the session`: the first stage of the daemon's chain, and the chain command's `start` in a pane, which writes the `Automation` row too where it is given `--automation`.
  to: Where no directory names the branch, the first step of a chain makes the work item's directory and its `routing.md`, which names the implementer as `the session`: the first stage of the daemon's chain, and the chain command's `start` in a pane, which writes the `Automation` row too where it is given `--automation`. There, the creation of a work item picked from an issue makes both at once, so its chain's first step finds them; a picked branch whose directory stands gets only `issue.md`.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 체인의 첫 단계가 작업 디렉터리와 `routing.md`를 만들고, 그 파일은 구현한 쪽을 `the session`으로 적습니다.
  to: 브랜치를 가리키는 디렉터리가 없으면 체인의 첫 단계가 작업 디렉터리와 `routing.md`를 만들고(이슈에서 고른 작업은 만들 때 이미 그 둘을 만듭니다), 그 파일은 구현한 쪽을 `the session`으로 적습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The inspector's sentence that the work item names no issue, said of every work item | `apps/desktop/role-bundle/agents/inspector.md`, the paragraph opening "You work in the work item's worktree" | The same paragraph says to read `issue.md` where the prompt names it, and that the routing and the frame say what was asked where it names none |
| The prompt's docstring claim "that the work item names no issue", said of every inspection | `apps/desktop/src/daemon/chain.ts#inspectionPrompt` | The docstring says the prompt names the issue's record where one stands, and that the work item names none otherwise |
| The pins of that sentence as unconditional | `apps/desktop/test/role-bundle.test.ts`, the expectation "The work item names no issue"; `apps/desktop/test/chain.test.ts`, the inspection prompt's cases | Rewritten to the conditional form, with a case for each arm |
| The architecture's claim that the daemon calls `gh` for pull requests "and for nothing else" | `docs/architecture.md` *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* | `## Rule changes` rewrites it to name the two reads of issues |
| The product's claim that a creation with no branch picked leaves the repository with no branch | `docs/product.md` *Foundation…*, and its Korean edition | `## Rule changes` narrows it to a creation with no branch and no issue picked |
| The missing-`gh` sentence that names only the pull request | `apps/desktop/src/daemon/daemon.ts#githubCli` | The sentence names what Owlery cannot do, the pull request or the issues |
| The screenshot stand-in's rule that every call but `pr view` exits 97 | `apps/desktop/test/fixtures/sample-gh/gh` | It answers `issue list` and `issue view` too, and every other call still exits 97 |

**This work adds a record form, `issue.md`, whose fields stand in an `iadd` block the daemon reads, and no mechanism can go in return.** The record carries a fact no record held before: the request a work item picked from an issue was made from. It adds no grammar, since the block reader of `record-blocks.ts` reads it with one more kind, and no gate, check or hook reads it: the inspector reads it as text, and the pull request check reads nothing of it.

Framed 2026-11-29 by framer, before the build.
