# Review round 1: 1797646415-the-ledger-can-be-read-only-inside-the-app

```aicd
target: 59feadae0 against origin/release/v0.11.0
```

The round reviewed `git diff origin/release/v0.11.0...59feadae0`, whose merge base is `ace24d6d8`, the release branch's tip, so the diff is this work item's change alone. It read issue #76 and its comment of 2026-12-19, which cuts the issue's first part as *Done when* items 2, 3, 4 and 6. It also read `routing.md`, then the code. The work item's other records were read after stage 1. This is the first round, so no fact was carried from an earlier round. Every verdict below was reached at the target.

## Findings

### 1. A listed work item whose worktree is gone gets a section that says its worktree holds no directory of its own

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-ledger-export.ts:44-45`, `apps/desktop/src/daemon/ledger-export.ts:32-37`, `apps/desktop/test/daemon-ledger-export.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-ledger-export.ts:44-45`, `apps/desktop/src/daemon/decision-record.ts:43-73`, `apps/desktop/src/daemon/records-place.ts:189-211`, `apps/desktop/src/daemon/daemon-archive.ts:244`, `apps/desktop/src/daemon/repositories.ts:578-583`
```

Why it matters: an archive that removes the work item's folder keeps the work item listed. It sets `archivedAt` and leaves `worktree` naming the removed folder (`daemon-archive.ts:244`; `setWorkItem` takes no `worktree`). For such a work item, `sectionRecords` calls `workItemDirectory(item.worktree, item.branch)`. That reaches `rootOf`, whose `textOf` gives null for a missing `README.md`, so it gives null, and the section's line is `NOT_READ.noDirectory`: "Its worktree holds no directory of its own, so its records were not read." The published document then tells its reader that the worktree stands and that the work item kept no records. In fact the worktree is gone, and the records may still stand on the branch. The same holds for a worktree folder removed outside Owlery.

*Scope* out 3 of `frame/design.md` names a work item "whose worktree is gone" as one whose section says its records were not read. A5 asks that the section say "why", and "the rule holds for each cause that keeps the records from being read, the ones named here and any other". A gone worktree is such a cause, and the code gives it the sentence of another. No case holds it: the daemon's cases give the folderless work item a worktree that stands (`daemon-ledger-export.test.ts`, `three`). The logic case of A5 iterates `Object.values(NOT_READ)`, so a new cause enters it with no change there.

```ts
// apps/desktop/src/daemon/ledger-export.ts, in NOT_READ
  noWorktree: "Its worktree is gone, as an archive that removes its folder leaves it, so its records were not read.",

// apps/desktop/src/daemon/daemon-ledger-export.ts, sectionRecords, before workItemDirectory
// Precondition: existsSync follows a link, so a worktree that is a link to nothing reads as gone, which is the sentence's case too.
  if (!existsSync(item.worktree)) return { read: false, why: NOT_READ.noWorktree };
// with: import { existsSync } from "node:fs";

// apps/desktop/test/daemon-ledger-export.test.ts: a case that removes the folderless work item's
// worktree folder after `started()` (rmSync(folderless.worktree, { recursive: true, force: true })),
// sends `exportLedger`, and reads the third section's second block as NOT_READ.noWorktree.
```

```aicd
verdict: fixed 77a022aa1
answer: The finding holds against `frame/design.md` *Scope* out 3, which names a work item whose worktree is gone, and A5, which asks each cause for its own sentence. `apps/desktop/src/daemon/daemon-ledger-export.ts#sectionRecords` now checks `existsSync(item.worktree)` before it looks for the directory, and gives `NOT_READ.noWorktree`, "Its worktree is gone, so its records were not read.", in `apps/desktop/src/daemon/ledger-export.ts`; the round's sentence was shortened in the fix pass's own words, since a folder removed outside Owlery is gone too and the sentence names no archive. The fix adds a branch and replaces no mechanism, and the key adds no unit, since it is a value in the body of `NOT_READ`, which the tree holds. The new case of `apps/desktop/test/daemon-ledger-export.test.ts` titled "says that the records of a listed work item whose worktree is gone were not read because the worktree is gone, …" removes the folderless work item's worktree after the daemon started and reads its section's sentence; it was seen red before the check stood, with `NOT_READ.noWorktree` already written, failing on its sentence line with the received "Its worktree holds no directory of its own, so its records were not read.", and `agentic mutate src/daemon/daemon-ledger-export.ts --replace '<the check's line>' ''` over that file printed `red: the cases failed against the mutation (exit 1)` on the same line; no mutant survived. The logic case of A5 in `apps/desktop/test/ledger-export.test.ts` iterates `Object.values(NOT_READ)` and so holds the new sentence's place in a section with no change. `trail/phases/phase-1.md` speaks of "the four sentences of `apps/desktop/src/daemon/ledger-export.ts#NOT_READ`", true of its commit `763bc36b5`; HEAD holds five.
```

### 2. No case holds that the press says "Reading the ledger of …" in the status line while the daemon reads

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/ledger-export.ts:19`, `apps/desktop/test/ledger-copy.test.ts:114-126`
evidence: executed `grep -rn "ledgerReadingSays" test src` in `<root>/apps/desktop`, which printed `test/view-ledger-export.test.ts:3`, `test/view-ledger-export.test.ts:7`, `src/renderer/ledger-export.ts:10` and `src/renderer/ledger-export.ts:19` alone; read `apps/desktop/test/ledger-copy.test.ts:27`, `apps/desktop/test/ledger-copy.test.ts:110`, `apps/desktop/test/ledger-copy.test.ts:117`
```

Why it matters: the build added the reading sentence of its own accord, as `trail/phases/phase-2.md` *Gap filled: what the status line says while the daemon reads* says. It said why: the wait grows with the count of work items whose records are read. `copyLedger` says it at the press (`renderer/ledger-export.ts:19`). The logic case of `view-ledger-export.test.ts` holds the sentence's words. No case holds that the press says it: the built-app cases wait for the refusal and for the copied sentence alone (`ledger-copy.test.ts:110`, `:117`). The mutation run of the press (`phase-2.md`, `mutants-press`) broke four other things, and the sentence was not among them. So an edit that drops line 19 passes every case, and the person then sees the old status line during a read that can take seconds. A poll of the status line could miss the sentence, because the answer can replace it first. A record of each text the line takes does not miss it.

```ts
// apps/desktop/test/ledger-copy.test.ts, in the second case, before `await copyLedgerOf(1);`
// Each text the status line takes, recorded as it lands, since the answer can replace the reading sentence before a poll reads it.
await app.evaluate(`(() => { const status = document.getElementById("status"); const seen = []; window.statusSeen = seen; new MutationObserver(() => seen.push(status.textContent)).observe(status, { childList: true, characterData: true, subtree: true }); })()`); // NAME NOT IN TREE: window.statusSeen is the case's own
// ... after the wait for the copied sentence:
const seen = await app.evaluate<string[]>("window.statusSeen");
const reading = seen.findIndex((said) => said.includes(ledgerReadingSays(basename(made.repo))));
expect(reading).toBeGreaterThan(-1);
expect(reading).toBeLessThan(seen.findIndex((said) => said.includes(says)));
// with ledgerReadingSays added to the import from "../src/renderer/view/ledger-export"
```

```aicd
verdict: fixed 3acbc33e5
answer: The finding holds: no case held that the press says the reading sentence. The second case of `apps/desktop/test/ledger-copy.test.ts` now notes each text the status line takes through a `MutationObserver` set before the press, and asserts that a text holding `ledgerReadingSays(<name>)` came before the one holding the copied sentence; the case's title says so. The round's paste-ready lines were read against `apps/desktop/src/renderer/sidebar.ts#tell` and applied as written but for the comment's words. `agentic mutate src/renderer/ledger-export.ts --replace '  tell(ledgerReadingSays(name));' ''` with that file as its cases printed `red: the cases failed against the mutation (exit 1)`, failing on `expect(reading).toBeGreaterThan(-1)` with "expected -1 to be greater than -1"; no mutant survived.
```

### 3. The new rule says nothing but the menu's press takes the ledger out, while a pull request's body takes a work item's stage costs out

```aicd
severity: should
kind: acted-on record
location: `docs/architecture.md:328`, `docs/architecture.ko.md:328`, `agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/frame/design.md:124`, `agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/frame/design.md:129`, `agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/changelog.md:7`
evidence: executed `git grep -n -F "nothing but that press" -- docs agentory apps`, `git grep -n -F "Nothing but the press" -- docs agentory apps` and `git grep -n -F "그 누름 말고는" -- docs agentory` at `59feadae0`; read `docs/architecture.md:325`, `apps/desktop/src/daemon/github.ts:657`, `apps/desktop/src/daemon/github.ts:745`, `agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/frame/design.md` G1
```

Why it matters: the bold sentence of the added rule reads "nothing but that press takes the ledger out". The rule directly above it in the same section, `docs/architecture.md:325`, says one function composes the sheet "for the window and for the pull request's body alike". The body is sent to GitHub with each stage's cost (`github.ts:657`, `:745`). The frame's G1 says so too: "One writer takes a cost out of the app: the inspection sheet's section of a pull request's body". So the universal has two readings. Under one of them, the body's cost section breaks the rule. A later framer or round that holds a change of the body's costs to the policy root would then judge wrongly. The sentence is meant to say that the menu's press is the only way a repository's whole ledger leaves the app.

The searches printed the two documents, the frame's two `to:` texts and the changelog's heading. A search on the words is a sample, and a statement in other words escapes it. The protocol comment at `apps/desktop/src/shared/protocol.ts` and `renderer/ledger-export.ts:5`, "Nothing but this press asks for the document", say that of the request and hold.

The fix pass changes the two documents and the changelog. The frame's `## Rule changes` `to:` texts are the orchestrator's, by a correction row that names the new wording, so the written rule and the frame's statement stay one text.

```markdown
<!-- docs/architecture.md:328, the bold sentence -->
**A person copies a repository's ledger out of the app as one Markdown document, from the repository's menu, and that press is the only way a repository's whole ledger leaves the app; a pull request's body carries one work item's sheet, as the rule above says.**

<!-- docs/architecture.ko.md:328, the bold sentence -->
**사람은 저장소 메뉴에서 그 저장소의 장부를 Markdown 문서 하나로 앱 밖에 복사하고, 저장소의 장부 전체가 앱 밖으로 나가는 길은 그 누름뿐입니다. PR 본문은 위 규칙대로 작업 하나의 시트를 싣습니다.**

<!-- changelog.md:7, the heading of the item -->
- **Nothing but the press takes a repository's whole ledger out.**
```

```aicd
verdict: fixed 5d4830be3
answer: The finding holds: the rule above the new one, in the same section, has the pull request's body carry one work item's sheet with its stages' costs, so "nothing but that press takes the ledger out" read two ways. The fix pass wrote the sentences in its own words, not the round's: the round's English named "the rule above", a place a later move of either rule makes false, so the new text names the rule by its opening words. `docs/architecture.md:328` now opens "**A person copies a repository's ledger out of the app as one Markdown document, from the repository's menu, and that press is the only way the ledger of a whole repository leaves the app.** A pull request's body carries the costs of its one work item alone, in the inspection sheet's section, as the rule that opens "The inspection sheet is composed from the committed records and the ledger" states."; `docs/architecture.ko.md:328` opens "**사람은 저장소 메뉴에서 그 저장소의 장부를 Markdown 문서 하나로 앱 밖에 복사하고, 저장소 하나의 장부 전체가 앱 밖으로 나가는 길은 그 누름뿐입니다.** PR 본문은 검수 시트의 구역에 그 PR의 작업 하나의 비용만 싣습니다. "검수 시트는 열 때마다 커밋된 기록과 장부로 짜고"로 여는 규칙이 그렇게 말합니다."; and the changelog's item now opens "**The press is the only way the ledger of a whole repository leaves the app.** A pull request's body still carries the costs of its one work item alone.". The rest of each paragraph is unchanged, and `node scripts/documents-check.mjs` passed. The evidence's three searches, run again at `5d4830be3`, print `frame/design.md:93`, which is A11's sentence of the request and holds; `frame/design.md:124` and `:129`, the two `to:` texts, which are the orchestrator's to write by a correction row and stand until it does; and lines of `trail/rounds/round-1.md` itself, the finding's own text.
```

## Confirmations

What matched: the change does what the issue's first part asks. For *Done when* 2, the daemon answers `exportLedger` with one Markdown document whose sections set each round's findings beside the table of the stages and their costs (`daemon-ledger-export.ts:128-158`, `ledger-export.ts:386-408`). For *Done when* 3, a section holds what `backBlocks` writes from `composeBack`. That is the committed records' findings, the stages' names, times, tokens and costs, and the refused calls' rule names and counts. It holds no entry's `repo`, session, account or `given` (`inspection-sheet.ts:243-272`, `:382-392`, `github.ts:588-606`). For *Done when* 4, every converted cost's cell ends in `converted`, and each section that holds one carries `CONVERTED_SAYS` (`inspection-sheet.ts:160`, `:474`). For *Done when* 6, only the menu's press sends the request (`menus.ts`, case `ledger`), and the daemon answers the client that asked. *Done when* 1 and 5 stand outside this part, by the issue's comment and *Scope* out 1 and 2. Read.

What matched: what worked before still works. The split of `backSection` into `backBlocks` leaves the body's text as it was, because `headOf` always gives a sentence (`inspection-sheet.ts:364-378`). The empty-head branch is reached only by the export. The repository menu keeps its entries in their order with the new one after "Copy path". The error handler hands a refusal to `takeLedgerExportRefusal` only for a request id the press kept (`renderer/ledger-export.ts:46-50`). Read.

What matched: the tests protect the change. The seams the diff touches, listed from the diff, are the handler table's entry, the close's wait in `daemon.ts`, the subject's wiring and send, the split in `github.ts`, the press in `menus.ts#pressMenu`, and the answer's and the refusal's lines in `renderer.ts`. Each break is held by a claim of `trail/phases/phase-1.md` or `trail/phases/phase-2.md`, read as a claim. The handler table's entry is held by the type `Handlers` over every kind a client sends (`daemon-handlers.ts:50`), and by the daemon's cases, which send the request to a whole daemon. Read. Finding 2 is the one behaviour no case holds.

What matched: the merge `59feadae0` holds no resolution of its own (`git show --cc 59feadae0` printed no hunk). The merged-in changes to `test/chain-run.ts` and `test/built-app.ts` touch the `gh` stand-in and the page's scale, and neither touches `heldGit`, `watchedGit` or the presses `ledger-copy.test.ts` makes. Executed and read.

What matched: the cases that drive a daemon or the built app wait for the state they read, by `skills/code-review/when-a-case-acts.md`. `ledger-copy.test.ts` presses after the menu stands and the item is marked, and reads the clipboard only after the copied sentence, which `takeLedgerExport` says once the write answered. `tell` keeps its notice until the next one (`sidebar.ts:103-127`). `daemon-ledger-export.test.ts` appends to the ledger's file before it sends, waits on `held.waiting()` before it acts, and `heldGit`'s release is a file every later call reads (`chain-run.ts:107-122`). The 300 ms wait of the close's cases checks that something does not happen, so a slow machine passes it and fails nothing. Read.

What matched: the window's new sentences follow `docs/design.md` *The voice of the window's words*. Each is a whole sentence that names its thing. The description says what is not sent ("Nothing is sent anywhere else."), and a refusal says what was not lost ("The clipboard holds what it held before."). The sentence for a daemon of another build takes the form of `view/connection.ts:23` and of `view/issue-field.ts:39`, and the reading sentence the form of `removal.ts:373` and `view/inspection.ts:42`. The label is in sentence case. Read.

What matched: none of the four built-app files whose `test:app` run failed reads this change. `grep -n "data-repository\|ledger" test/dialog-foot.test.ts test/machine-dialog.test.ts test/korean-input.test.ts test/role-bundle-app.test.ts` printed nothing, and the change starts a process only as an export's git, which none of the four asks for. `ledgerExport.close()` resolves at once where no export runs. `phase-2.md` labels the run with its four failures and does not call it green. Executed and read.

One subject: `apps/desktop/src/daemon/github.ts` It still holds the reach to GitHub of the pull request stage and the body it composes, since the five lines are `backSection` cut into its marker lines and the blocks under them, which the export calls and which stay the body's writing.

One subject: `apps/desktop/src/renderer/renderer.ts` It still holds the window's connection and the table that takes each kind of the daemon's messages to its handler, since the five lines are one import, the `ledgerExport` handler and the refusal's hand-over in the `error` handler, all wiring, and the press and its sentences stand in `renderer/ledger-export.ts` and `renderer/view/ledger-export.ts`.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed, each judged:

- `paired bodies 15 tokens`, `view-ledger-export.test.ts:6` "says, while the daemon reads, whose ledger it reads", with eighteen cases of other files: the case stands. It holds the words of `ledgerReadingSays`, a function no other case of the list calls, and the shared shape is one call compared with one string.
- `paired bodies 32 tokens`, `view-ledger-export.test.ts:10` "says that the ledger is on the clipboard as Markdown, and of how many work items, one or several (A10)", with six cases of other files: the case stands. It holds both counts of `ledgerCopiedSays`, the singular and the plural, which no other case holds, and the shared shape is two calls compared with two strings.
- `paired titles 13/16`, `daemon-ledger-export.test.ts:222` and `:228`: both stand. They hold the close at two different git calls: the head's `rev-parse`, after which no read of that work item's records starts, and the records' `ls-tree`, after which no read of a further work item starts. These are the two checks of the close that `phase-1.md` shows each red apart.
- `paired titles equal`, `view-menus.test.ts:92` and `:208`: both stand. The first holds a work item's menu and the second a repository's, each in its own `describe`, and the second's list changed in this diff by the new entry.

The opening comment of `apps/desktop/test/work-item-menu.test.ts:13-17` says that a press of a "Copy" item acts on the clipboard of whoever runs the suite. `src/main/clipboard.ts#chooseClipboard` gives an app started in the background a clipboard of its own, so the comment is stale. The stale part is not this work's: `git blame` dates those lines to `4293b2f688` on 2026-12-01, the diff changes only line 81 of the file, and no case of the file presses the new entry. A comment of a case is read by whoever next edits it, so the round opens no finding on it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target, which contract rule 2 keeps from the round and which the build hands over unverified | the broad gate at `59feadae0` | the orchestrator |
| Whether `test/dialog-foot.test.ts`, `test/machine-dialog.test.ts`, `test/korean-input.test.ts` and `test/role-bundle-app.test.ts` fail at the target. The round ran none of them and judged only that none reads this change | `apps/desktop/test/` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0; named `apps/desktop/src/daemon/github.ts` at 805 lines, 800 at the merge base, and `apps/desktop/src/renderer/renderer.ts` at 914, 909 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0; four lines, each judged under `## Confirmations` |
| `grep -rn "ledgerReadingSays" test src`, at `<root>/apps/desktop` | `test/view-ledger-export.test.ts:3`, `:7` and `src/renderer/ledger-export.ts:10`, `:19` alone |
| `grep -n "data-repository\|ledger"` over the four built-app files of the failed `test:app` run | no line |
| `git grep -n -F "nothing but that press" -- docs agentory apps`, `git grep -n -F "Nothing but the press" -- docs agentory apps`, `git grep -n -F "그 누름 말고는" -- docs agentory` | `docs/architecture.md:328`, `docs/architecture.ko.md:328`, `frame/design.md:93`, `:124`, `:129` and `changelog.md:7`; line 93 is A11's sentence of the request, which holds |
| `git show --cc 59feadae0` | the commit's header and no resolution hunk |
| No break of a seam ran | each seam's break is held by a claim of `trail/phases/phase-1.md` or `trail/phases/phase-2.md`, as `## Confirmations` lists |
