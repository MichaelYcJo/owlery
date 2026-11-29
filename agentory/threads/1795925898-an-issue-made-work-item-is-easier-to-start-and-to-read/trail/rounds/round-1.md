# Review round 1: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read

```iadd
target: f8cd54d78e8f8e326112d2c559773377f1ee7a59 against release/v0.3.0
```

This round reads phase 1 alone: #397's search of the "Issue" field past the newest hundred. The range is `aced9dfb..f8cd54d7`, where `aced9dfb` is `git merge-base HEAD origin/release/v0.3.0`. The merge `9df0404c` inside it brings #50 (#439) from the release branch, and this round reviews none of that text; it holds this work item's diff against the tree as merged. Phase 2, #399's paragraph that tells a Claude Code pane where `issue.md` is (`frame/design.md` *Scope* items 8 and 9, *User scenarios* rows 10 to 12, and the four `docs/architecture*.md` entries of `## Rule changes`), is not built. `frame/plan.md` *Judgments of the run* holds it until #220 merges, and a later round reads it. No earlier round exists, so nothing is carried.

The files read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `trail/phases/phase-1.md`. No `changelog.md`, `pr.md` or `pr.<lang>.md` stands yet. The screenshot `screenshots/night-watch-dark-issues-found.png` was opened: it shows "Open issues of owner/project", the head "Found on GitHub" and the row "#38 Keep the scroll position of a pane", as `docs/design.md` *The screenshot run's "New work item" form lists two invented issues and finds a third* says.

## Findings

### 1. Words that hold `) OR (` list issues of other repositories under "Found on GitHub", and a pick of one makes the work item from another issue of this repository

```iadd
severity: should
location: `apps/desktop/src/renderer/view.ts:3602-3605`, `apps/desktop/test/view.test.ts`
evidence: executed `gh issue list --state open --search "scroll ) OR ( zzqqnothing" --limit 5 --json number,url` in the worktree with gh 2.100.0; executed `GH_DEBUG=api gh issue list --state open --search "repo:cli/cli scroll" --limit 3 --json number,url`; read `apps/desktop/src/renderer/view.ts:3605`, `apps/desktop/src/renderer/renderer.ts:1882`, `apps/desktop/src/shared/protocol.ts:1030`, `apps/desktop/src/daemon/issues.ts:181-195`
```

Why it matters: `frame/design.md` *Scope* item 1 searches "a repository's open issues", and the list stands under the head "Open issues of owner/project". gh does not hold the words to that repository. Under `GH_DEBUG=api`, gh sent the query `( repo:cli/cli scroll ) repo:MichaelYcJo/owlery state:open type:issue`: it wraps the words in parentheses and joins its own qualifiers after them. Words that close the parenthesis escape that scope. `--search "scroll ) OR ( zzqqnothing"` exited 0 and printed five issues, each of another repository than this one. `issuesOf` keeps every one of them, and `issueRows` (`view.ts:3605`) drops a found issue only where a row before it holds the same address. So each foreign issue stands under "Found on GitHub" as a row of this repository's list. A pick then sends the row's number alone (`renderer.ts:1882`, `issues.picked()?.number`; `protocol.ts:1030`, `issue?: number`). The daemon reads that number in this repository (`issues.ts#readPickedIssue`) and commits that issue as `issue.md`. That is another issue than the one the person picked, and every later party judges the work against it. #50 guards the same case for a typed address: `issueRows` and `issueToRead` refuse an address of another repository than the one the listed issues name (`ofRepository`, `listedRepository`). The found rows lack that guard. The same words can bring a pull request's address or a closed issue too: the half before `OR` carries no `type:issue` and no `state:open`. `ofRepository` reads the address through `issueAddress`, which gives null for a pull request's address, so the guard below drops those as well. A closed issue of this repository found this way still stands as open. The guard does not reach that case, and the fix pass owes a sentence on it or a home for it.

```ts
// apps/desktop/src/renderer/view.ts, issueRows, in place of its last three lines
  const search = typedSearch(typed, searches)?.search;
  const repo = listedRepository(list);
  if (search?.state !== "found" || repo === null) return rows;
  const shown = new Set(rows.map((row) => row.url));
  // gh joins its own `repo:` to the words, and words such as `x ) OR ( y` reach past it, so a found issue stands only where its address names the repository the listed issues name, as a typed address must.
  return [...rows, ...search.issues.filter((issue) => !shown.has(issue.url) && ofRepository(issue.url, repo)).map((issue) => issueRow(issue, false, carriers, "found"))];
```

```ts
// apps/desktop/test/view.test.ts, in "lists each issue the search found for the words typed after every listed row ..."
      // Words such as `x ) OR ( y` reach past the repository in gh's query, so an issue or a pull request of another repository the search gave stands nowhere.
      const foreign = { ...SCROLL, number: 87, url: "https://github.com/other/tool/issues/87" };
      const pull = { ...SCROLL, number: 12, url: "https://github.com/owner/project/pull/12" };
      expect(numbers(issueRows(LISTED, "scroll", NO_READS, [], found("scroll", [foreign, pull, SCROLL])))).toEqual([38]);
```

The docstring of `issueRows` says each found issue stands "that no row before it holds by its address". The fix pass adds "and whose address names the repository the listed issues name" there. `docs/design.md` and `docs/design.ko.md` state the found rows under the list's head of one repository, and stay true after the fix.

```iadd
verdict: fixed 83750524
location: `apps/desktop/src/daemon/issues.ts`, `apps/desktop/test/issues.test.ts`, `apps/desktop/test/work-item-form.test.ts`, `apps/desktop/test/daemon-work-items.test.ts`, `apps/desktop/test/fixtures/sample-gh/gh`, `docs/design.md`, `docs/design.ko.md`, `apps/desktop/src/shared/protocol.ts`
answer: Both halves are fixed. The repository: `view.ts#issueRows` applies the paste-ready guard as written, so a found issue stands only where `ofRepository` holds its address to `listedRepository(list)`, which also drops a pull request's address; a list that names no repository shows no found row; the docstring gains the clause the finding gives. The closed issue: `issues.ts#searchIssues` asks `gh` for `--json <LIST_FIELDS>,state` and leaves out every entry whose `state` is not `OPEN`, and still says the answer is cut where `gh` gave 100, so no closed issue reaches the window. Cases: the finding's three lines in `view.test.ts`, plus a list with no repository; a new case of `issues.test.ts` whose stand-in for `gh` answers a closed, an open and a stateless entry; and the stand-in search of `work-item-form.test.ts` now answers an issue of `other/tool` and a closed issue of this repository beside #38, so the built-app case holds both through the daemon. Each was seen red before the fix: `view.test.ts` "expected [ 87, 12, 38 ] to deeply equal [ 38 ]", `issues.test.ts` "expected [ 9, 7, 5 ] to deeply equal [ 7 ]" and the call without `,state`, and with the source fix reverted the built-app case failed on "the window never showed the issue the search found, under Found on GitHub" (three rows in place of one). `agentic mutate`: in `issues.ts` the state test loosened to `!== "CLOSED"`, `cut` read after the filter, and `state` dropped from `--json`, 3 of 3 red; in `view.ts` the `ofRepository` test removed and the `repo === null` guard removed, 2 of 2 red (the second fails as a TypeError on `repo.toLowerCase()`, which the guard prevents). This changes what a person sees, so both editions of the `docs/design.md` row now say "each open issue of that repository"; the screenshot stand-in `sample-gh/gh` gives its issue `"state":"OPEN"`, and a Night watch screenshot run at `83750524` drew the same `issues-found` view. `1d8b7828` rewrites the protocol's comment on `searchIssues`, which said the answer holds only the repository's issues. Two frame lines HEAD now contradicts, for the framer to fold: `frame/design.md:44`, *Scope* item 1, gives the search's fields as `--json <LIST_FIELDS>`; `frame/design.md:47`, *Scope* item 4, holds a found row back only where "no earlier row holds" it, without the repository.
```

### 2. The frame's `## Rule changes` leave #50's "where none is assigned, the newest stand with no heading" for the settle to write, and the build makes it false

```iadd
severity: should
location: `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/design.md:116-127`
evidence: executed `grep -n -F "where none is assigned, the newest stand with no heading" agentory/threads/*/frame/design.md` and `grep -n -F "할당된 것이 없으면 새것만 제목 없이" agentory/threads/*/frame/design.md` at the target; read `apps/desktop/src/renderer/view.ts:3613-3616`, `apps/desktop/test/view.test.ts:5336`, the case "lists each issue the search found …" of `apps/desktop/test/view.test.ts`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:141`, `:146`
```

Why it matters: #50's unsettled `add` to `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* says "where none is assigned, the newest stand with no heading". Its Korean `add` says "할당된 것이 없으면 새것만 제목 없이". The two greps printed those two lines of #50's frame and nothing else. The settle writes them into the policy as the section's text. This work's `issueRowHead` (`view.ts:3613-3616`) heads the newest "Newest open issues" wherever found rows follow them, with none assigned. The case holds that: `LISTED` has `assigned: []` (`view.test.ts:5336`), and its rows for "history" are headed `["Newest open issues", "Found on GitHub"]`. The phase record names this departure and rewrote the `docs/design.md` row to "where the newest stand alone". The fold after phase 1 changed the frame's *Scope* item 3 alone, and its `## Rule changes` change only the sentence "Words filter the list …" of the same paragraph. So the settle writes a product rule the code contradicts. The fix adds one `change` per edition after this frame's two entries for that section. A `from:` is the whole sentence of #50's `to:` that holds the clause, as the frame's first two entries take their `from:` out of the same `add`. The search was run on these words, so a statement of the fact in other words escapes it. A sample of the other places, `docs/design.md`, `docs/design.ko.md` and `frame/design.md` *Scope* item 4, says nothing headless that the code contradicts.

```markdown
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Where the person puts the focus in it, the daemon lists the repository's open issues through the person's `gh`, the open issues assigned to the person first, under "Assigned to you", then the newest under "Newest open issues", each issue once and 100 at most of each; where none is assigned, the newest stand with no heading, and the person picks one by keyboard or pointer.
  to: Where the person puts the focus in it, the daemon lists the repository's open issues through the person's `gh`, the open issues assigned to the person first, under "Assigned to you", then the newest under "Newest open issues", each issue once and 100 at most of each; where the newest stand alone, they stand with no heading, and the person picks one by keyboard or pointer.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람이 그 칸에 초점을 두면 데몬은 사람의 `gh`로 저장소의 열린 이슈 가운데 사람에게 할당된 것을 "Assigned to you" 아래 먼저, 그다음 새것을 "Newest open issues" 아래 보이고(이슈마다 한 번, 각각 100개까지, 할당된 것이 없으면 새것만 제목 없이), 사람은 키보드나 포인터로 하나를 고릅니다.
  to: 사람이 그 칸에 초점을 두면 데몬은 사람의 `gh`로 저장소의 열린 이슈 가운데 사람에게 할당된 것을 "Assigned to you" 아래 먼저, 그다음 새것을 "Newest open issues" 아래 보이고(이슈마다 한 번, 각각 100개까지, 새것만 있으면 제목 없이), 사람은 키보드나 포인터로 하나를 고릅니다.
```

```iadd
verdict: fixed de902f42
location: `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/design.md`
answer: The orchestrator's fold `de902f42` adds the two `change` entries as the paste-ready fix gives them, after this frame's two entries for the section, in `frame/design.md` `## Rule changes`; read in its diff, each `from:` and `to:` is the finding's text. The finding's two greps, run again at `1d8b7828`, each print two lines: #50's `to:` at `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:141` and `:146`, which stands because it is the sentence the settle writes first and these entries change after it, in merge order; and this frame's `from:` at `frame/design.md:149` and `:154`, which quotes that sentence as the entry's grammar asks.
```

### 3. No case holds what the field does with a refused search, so its sentence and the search asked again can leave unseen

```iadd
severity: should
location: `apps/desktop/src/renderer/issue-field.ts:304-315`, `apps/desktop/test/work-item-form.test.ts`
evidence: executed `git grep -n -l "issue-field\|issueField" -- test` in `apps/desktop`, which printed nothing; executed `git grep -n -i "search" -- test/work-item-form.test.ts`, which shows no stand-in arm that refuses a search; read `apps/desktop/src/renderer/issue-field.ts:304-315`, `apps/desktop/test/work-item-form.test.ts:122`
```

Why it matters: the fold puts this into `frame/design.md` *Scope* item 3: "words whose search was refused are asked again, since the refusal tells the person to type them again". It works only because `issue-field.ts#refused` (`:304-315`) stores a refused search as `{ state: "refused" }`, or marks the daemon as one that does not know the search. `view.test.ts` holds the helpers, `issueToSearch` and `issueSays`, each given a map built by hand. No case runs the field's own branch: no test imports `issue-field.ts`, and the built-app stand-in (`work-item-form.test.ts:122`) refuses a list through `list.exit`, which stops the field before any search. If that branch is removed, the words keep `{ state: "searching" }`. The foot then says "Searching GitHub for …" for good, the refusal's sentence never stands, and the words are never asked again. Every case still passes. The case below holds the refusal of `gh` and the search asked again. A daemon that does not know the search reaches the same branch through `older`. It needs a daemon of an earlier build, so this snippet leaves that half, and the fix pass names where it stands or why it stays unheld.

```ts
// apps/desktop/test/work-item-form.test.ts, the stand-in's `issue list` arm, in place of its `--search` arm
        '  "issue list") if [ -e "$d/list.exit" ]; then echo "To get started with GitHub CLI, please run:  gh auth login" >&2; exit "$(cat "$d/list.exit")"; fi; case "$*" in *"--assignee @me"*) cat "$d/list-mine.json" ;; *" --search "*) if [ -e "$d/search.exit" ]; then echo "To get started with GitHub CLI, please run:  gh auth login" >&2; exit "$(cat "$d/search.exit")"; fi; cat "$d/search.json" ;; *) cat "$d/list.json" ;; esac ;;',

// a case after the search's case
  it("says under the field why a search was refused, and searches the same words again once they are typed again (scenario 6, #397)", async () => {
    writeFileSync(join(ghFolder, "search.exit"), "4");
    try {
      await openForm();
      await app.click("#work-item-issue");
      await app.until(`${ROWS}.length === 2`, "the two open issues");
      await app.cdp("Input.insertText", { text: "zebra" });
      await app.until(`${issueSays} === "gh is not logged in to GitHub, so Owlery cannot search the issues: run \`gh auth login\` in a terminal, then type the words again" && document.getElementById("work-item-issues-foot").textContent === ""`, "the search's refusal under the field");
    } finally {
      rmSync(join(ghFolder, "search.exit"));
    }
    await press("Backspace");
    await app.cdp("Input.insertText", { text: "a" });
    await app.until(`${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#38" && ${GROUPS}.join() === "Found on GitHub"`, "the same words searched again, and found");
    await press("Escape");
    await app.until(`document.getElementById("work-item-issue-list").hidden && document.getElementById("work-item-dialog").open`, "the list closed and the form open");
    await press("Escape");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });
```

The names `openForm`, `ROWS`, `GROUPS`, `issueSays`, `press`, `ghFolder` and `rmSync` stand in the file at the target. The stand-in's opening comment at `work-item-form.test.ts:108` names what each file makes it answer, and gains `search.exit` beside `list.exit`.

```iadd
verdict: fixed 83750524
location: `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/gaps.md`
answer: `work-item-form.test.ts` takes the paste-ready stand-in arm and case as written, the case after the search's case, with "round 1, finding 3" in its name; the stand-in's opening comment names `search.exit`, and the file's opening comment names the refused search. Seen red with the branch removed: `agentic mutate src/renderer/issue-field.ts --replace '      if (words !== undefined) {' '      if (false) {'` over the whole file passed its baseline of 17 cases and went red on "the window never showed the search's refusal under the field"; the cases after it failed on the dialog it left open. What it leaves for an earlier daemon: the branch's `older` half, where `issueRefusal` reads `unknown` or the window's wait and the field sets the search unknown and asks no more at that opening, runs in no case, since the built app starts a daemon of its own build. `view.test.ts` holds `issueRefusal`'s reading of both refusals and the field's sentence for `unknown`. `1d8b7828` names that half in `gaps.md` `## Not verified`, answered by the owner with a window of this build against a daemon of release 0.2.2.
```

## Confirmations

What matched: `frame/design.md` *Scope* item 1. `issues.ts:181-184` runs `issue list --state open --search <words> --limit 100 --json number,title,url,labels,assignees,updatedAt` through #50's `issue`, read by `issuesOf`, with `cut` at 100. Its failures say "search the issues" and "type the words again" (`issues.ts:182`). The daemon's case (`daemon.ts:1243-1257`) refuses words that are no string or blank before `gh` runs, finds the main checkout, and runs with `void`, waiting behind no creation. Executed: `test/issues.test.ts` with `test/view.test.ts` (663 passed) and the daemon's search case of `test/daemon-work-items.test.ts` alone (1 passed).

What matched: the owner's rule that Owlery writes nothing to an issue. Read: `issues.ts#issue` takes `call: "list" | "view"` alone, so TypeScript refuses any other `gh issue` command through it, and the search is its third caller. Each stand-in the diff changes, `test/fixtures/sample-gh/gh`, `issueGh` of `test/daemon-work-items.test.ts` and the stand-in of `test/work-item-form.test.ts`, still exits 97 for any call that is no `issue list`, `issue view` or `pr view`. Executed: a `git diff aced9dfb..HEAD -- apps` searched for an added line that runs `comment`, `edit`, `close`, `create`, `reopen`, `delete`, `lock`, `pin`, `transfer` or `develop` with `gh` or `issue`. It printed only the view names of `test/screenshots.ts`, among them `delete`, which is a dialog's view. The daemon's case asserts that every call through a search, a read and a creation is `issue list` or `issue view`, and the screenshot case asserts the same of the run.

What matched: *Scope* item 2. `protocol.ts:1035-1036` and `:1140-1141` give `searchIssues` and `foundIssues` as *Data & interfaces* states, the answer repeating the words as the request gave them (`daemon.ts:1250`, held by the case's `"Scroll  position "`). `view.ts#answerWaits` arms its wait for every request with a `requestId` but a creation, and `renderer.ts:1922` stops it at any answer, so the search takes the wait without a change there.

What matched: *Scope* items 3 to 5, as folded. `view.ts#issueToSearch` asks nothing before the list is read, for a number or an address, against a daemon that does not know the search, or for words searched or under way, and asks again for words whose search was refused. The phase record names that as the fold, and `frame/design.md` *Scope* item 3 now says it. `issueRows` puts the found rows after the listed ones under "Found on GitHub", and `issueListFoot` and `issueSays` give each sentence of *Scope* item 5. The phase record names its departures: the group field `IssueRow.group`, heads above each group with the newest headless only where they stand alone, nothing under the field before a search answers, and the cut list's foot with nothing typed alone. Each is the code at `view.ts:3540-3690`, and the `docs/design.md` row and its Korean edition say the same.

What matched: *Scope* items 6 and 7. Both editions of `docs/design.md` rewrite the field's row in place and add the view to the list of views of *A pull request that changes the window carries its screenshots*, as `frame/questions.md` Q2's answer says. `test/screenshots.ts#VIEWS` holds `issues-found` after `issues`, and the count of files moves from 132 to 138. Executed: `node scripts/documents-check.mjs` from the repository's top exited 0 ("8 documents, each with its Korean twin"). `frame/plan.md` phase 1 *Verified by* names that command. Neither the phase record nor a commit message says it ran, and it passes at the target.

What matched: the built-app case of the search. Executed: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` passed its 16 cases. The search's case passes only as the file's fifth case. Its first assertion, `searched(0)`, reads the calls the cases before it made, so the part of its name "an opening, a focus and a typed number searched nothing" holds nothing where the case runs alone (`test/work-item-form.test.ts:420`). The same case's own opening and focus send no search before the words are typed, and the case holds that.

What matched: the phase record's claim that `test/work-item-form.test.ts:331` of *User scenarios* row 1 moved. Executed: `git show 9df0404c:apps/desktop/test/work-item-form.test.ts`, line 315, opens the case "lists the open issues once the Issue field has the focus …".

What matched: #50's unsettled change to `docs/architecture.md` *Code runs the order, the orchestrator judges*. It has the daemon call `gh` "to list a repository's open issues and read one", "and for nothing else". The search is a call of `gh issue list` over the open issues, so that sentence stays true.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 2, #399: the pane's paragraph, `PaneStart.issueRecord`, the docstrings *Removes* names in `hooks.ts` and `pane-chain.ts`, and the four `docs/architecture*.md` entries of `## Rule changes` | `frame/design.md` *Scope* items 8 and 9, *User scenarios* rows 10 to 12 | a later round, once #220 has merged and phase 2 is built |
| Whether an interactive Claude Code pane keeps both the head's file and the paragraph | `frame/questions.md` Q1 | the orchestrator or the owner, by hand in the built app, before phase 2's round |
| The whole suite, the typecheck and `pnpm run test:app`, labelled `unverified` | `gaps.md` *Not verified* | the orchestrator, at the broad gate |
| The screenshot run; this round opened the committed shot and did not run it, as its spawn forbids | `screenshots/` | the orchestrator |
| The search against a real repository through the built app, and whether the 300 ms pause suits real typing | `gaps.md` *Not verified*, `frame/questions.md` Q3 | the owner, by hand in the built app |

## Probes

| Command | Result |
|---|---|
| `gh issue list --state open --search "repo:cli/cli scroll" --limit 5 --json number,url` | exited 0 with `[]` |
| `GH_DEBUG=api gh issue list --state open --search "repo:cli/cli scroll" --limit 3 --json number,url` | the GraphQL variables held the query `( repo:cli/cli scroll ) repo:MichaelYcJo/owlery state:open type:issue` |
| `gh issue list --state open --search "scroll ) OR ( zzqqnothing" --limit 5 --json number,url` | exited 0 and printed five issues, each of another repository than this one |
| `node scripts/test-in-electron.mjs test/issues.test.ts test/view.test.ts` | exit 0, 2 files, 663 passed |
| `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts -t "searches the open issues"` | exit 0, 1 passed, 127 skipped |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` | exit 0, 16 passed |
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
