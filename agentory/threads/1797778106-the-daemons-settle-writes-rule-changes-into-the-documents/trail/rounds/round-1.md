# Review round 1: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

```aicd
target: 7447630c6 against origin/release/next
```

The round reviewed `origin/release/next...7447630c6`: the branch's own commits and the resolution of the merge `7447630c6`, which brought in #1677 from `f6f08a16b`. In `<clone>`, a `git clone --no-local` of the worktree at `7447630c6` with the worktree's two `node_modules` folders copied in, it broke three seams the diff touches. `<scratch>` below is this round's scratch directory, `<root>` the top of the branch's worktree, and `<plugin>` the root of the AgenticSeal plugin. Round 1 carries no earlier round's facts. It carried two facts from the records without re-deriving them: phase 4's run on the real path, from the closed row of `gaps.md`, and the build's mutation runs, read as claims in the phase records.

## Findings

### 1. The sentence under the settle's box says when the settler runs and who merges otherwise than the code does

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/settings.ts:87-88`, `apps/desktop/test/view-settings.test.ts:87-88`, `docs/design.md:523`, `docs/design.ko.md:523`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/changelog.md:9`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/screenshots/night-watch-dark-settings.png`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/screenshots/night-watch-light-settings.png`
evidence: read `apps/desktop/src/daemon/release-settle-judgment.ts:74-76`, `apps/desktop/src/daemon/daemon-release-settle.ts:109`, `apps/desktop/src/daemon/release-settle.ts:137-149`, `apps/desktop/src/daemon/daemon-release-settle.ts` `openSettle`; executed `git grep -n -F "rule changes or open rows" -- apps docs agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`, `git grep -n -F "where the release's records hold any" -- apps docs agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`, `git grep -n -F "릴리스의 기록에 그런 것이 있으면" -- apps docs agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`
```

Why it matters: this sentence is the one place where a person learns what ticking the box will cost and who will merge the settle. It says: "where the release's records hold rule changes or open rows, an agent's session first writes those rule changes into the policy documents and decides the rows, which spends your usage, and you merge that pull request yourself." The code differs from it in two ways.

- **When the session runs.** `judgmentOwed` (`release-settle-judgment.ts:74-76`) owes a session wherever a release's directory holds any `frame/design.md` while the policy root stands, or a `gaps.md` keeps the directory for any reason (`old form`, `no block`, `unread` or an open row). It does not read `## Rule changes`, and *Alternatives considered* row 3 rejects a reader of that section in the app. So a release whose designs all say `- nothing`, and whose memos hold no open row, still starts a session and spends the person's usage. The sentence tells that person no session will run.
- **Who merges.** Where the session ends well and changes no path the commit takes (A11), `daemon-release-settle.ts:109` owes no judgment at that tip. The settle then starts as the removal alone, and `openSettle` gives `settleSays.opened`. Owlery merges it where the person gave Owlery the release's merge. That case is common in this repository's practice, where each work item writes its own operations in its own pull request, as phase 5 of this work item did. The sentence tells that person they will merge the pull request themselves.

A14 of `frame/design.md` asks the sentence to say "who merges the pull request in each case". The sentence gives two cases and leaves out the third (A11). A14's own words, "where the release holds any", carry the first difference, so the frame told the build to write part of what this finding names. `docs/design.md:523` and `docs/design.ko.md:523` repeat the trigger ("where the release's records hold any"; "릴리스의 기록에 그런 것이 있으면"), though their merge clause, "a pull request such a session wrote into", already holds. The three searches on `evidence:` printed `settings.ts:87` and `:88`, `view-settings.test.ts:88`, `changelog.md:9`, the record `trail/phases/phase-5.md:13`, which no later step acts on, `docs/design.md:523`, `docs/design.ko.md:523`, and the `to`s at `frame/design.md:195` and `:200`. A search on these words is a sample: another statement of the same fact in other words escapes it.

The snippet covers `settings.ts:87-88` and the case at `view-settings.test.ts:88`. The fix pass also owes the following.

- The same trigger in `docs/design.md:523` and `docs/design.ko.md:523`: "where a released work item holds a design, or a closing memo that keeps its directory", with the Korean edition saying the same.
- The bullet at `changelog.md:9`.
- The two settings shots, through the screenshot run.
- A correction row of `frame/plan.md` *Judgments of the run* for A14 (`frame/design.md:80`) and for the two `to`s at `frame/design.md:195` and `:200`. This repository's settle writes those `to`s, so the orchestrator writes that row, and the fix pass names it.

```ts
/** What the settings dialog says under the box "Settle a release once its work has merged" (H1 of #239, A14 of #1633): that the person merges the settle's pull request, or Owlery where the person gave Owlery the release's merge in "Open a release…" (#1107, `daemon/daemon-release-settle.ts#mergeSettle`); and that where a released work item holds a design, or a closing memo that keeps its directory, an agent's session first writes and decides them (`daemon/release-settle-judgment.ts#judgmentOwed`), spends the person's usage, and leaves the pull request to the person's merge where it changed a document or a memo (`daemon/release-settle.ts#settleStep`, `settleSays.judged`). */
export const SETTLES_SAYS = 'Once every work item of a release opened in "Open a release…" has merged, Owlery removes the released work records it does not keep in a commit on a branch of its own and opens its pull request into the release branch, which you merge, or Owlery merges where you gave Owlery the release\'s merge; where a released work item holds a design, or a closing memo that keeps its directory, an agent\'s session first writes the released rule changes into the policy documents and decides the open rows, which spends your usage, and where that session changed a document or a memo, you merge that pull request yourself.';
```

The case at `view-settings.test.ts:88` takes the same literal. Its title, at `:87`, becomes "…and that a session first writes the rule changes and decides the rows where a released work item holds a design or a memo that keeps its directory, spends the person's usage, and leaves to the person a pull request it changed (A14 of #1633)". The case is shown red against the sentence at `7447630c6`.

```aicd
verdict: fixed 4e5c0301d
answer: `settings.ts#SETTLES_SAYS` and its comment now say that the session runs where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory (`release-settle-judgment.ts#judgmentOwed`), and that the person merges the pull request where that session changed a policy document or a memo, so a session that changed neither leaves the settle to the removal alone and to Owlery's merge where the person gave Owlery the release's merge (A11). The round's snippet was taken with one change: the trigger names the policy documents beside the design, since `judgmentOwed` counts a design only while the policy root stands (A16). The case at `view-settings.test.ts:87-88` pins the new literal under a new title, seen red with `agentic red --from 53e323d70 --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/view-settings.test.ts" apps/desktop/src/renderer/view/settings.ts`, which printed `agentic red: red (exit 1 with the paths as 53e323d70 holds them, exit 0 at HEAD 4e5c0301d; ...)`. `docs/design.md:523` and `docs/design.ko.md:523` take the same trigger, and `changelog.md` its bullet "The settings say it." in the same commit; `91486217c` adds to the changelog's bullet on the pull request that a settle whose session changed nothing is the removal alone. The screenshot run (`pnpm --filter @owlery/desktop run screenshots`, exit 0, 188 shots) retook both settings shots, committed into `screenshots/` at `77f70cb94`. The run of `role-bundle-settle.test.ts`, `view-settings.test.ts`, `citations.test.ts` and `role-bundle-texts.test.ts` passed, 57 cases, and `node scripts/documents-check.mjs` exited 0. The three searches of `evidence:`, run again at `91486217c`, print `trail/phases/phase-5.md:13`, which states what phase 5 wrote at `c00a3b298` and stays as it reads, while HEAD's sentence is the one above; `frame/design.md:195` and `:200`, the `to`s whose new text the hand-back gives for the orchestrator's correction row with A14; and this record's own lines. No other place prints.
```

### 2. The settler's definition says that a memo left `unread` stops the settle, and the code stops only for `old form` and `no block`

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/settler.md:98-108`, `apps/desktop/test/role-bundle-settle.test.ts:39-48`, `apps/desktop/src/daemon/release-settle-judgment.ts:47-51`
evidence: read `apps/desktop/role-bundle/agents/settler.md:98-108`, `apps/desktop/src/daemon/release-settle-judgment.ts:47-51`, `apps/desktop/src/daemon/release-settle-judgment.ts:147-150`, `apps/desktop/src/daemon/daemon-release-settle-judgment.ts` `run`, `apps/desktop/src/daemon/closing-memo.ts:100-112`; executed `git grep -n -F "left unread stops the settle" -- apps docs agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`
```

Why it matters: step 3 of the settler's definition tells it to rewrite each memo its prompt names as `old form`, `no block` or `unread` (`settler.md:99`). It then says: "A memo you were to rewrite and left unread stops the settle: Owlery reads each memo again after your session, and pushes nothing where one still does not read." (`:106-108`). The code checks again only the memos that read `old form` or `no block` at the tip. `memosLeftUnread` (`release-settle-judgment.ts:147-150`) keeps only the directories that `rewrites` (`:50-51`) holds, and `REWRITTEN` (`:47`) holds those two readings alone. A memo that reads `unread` at the tip and still does not read at the judgment's commit stops nothing. The judgment ends with its commit, the branch is pushed, and the removal at that commit keeps the directory for the reasons `memoKeeps` gives (`closing-memo.ts:104-105`). The pull request names that directory under "Directories it keeps". A6 of `frame/design.md` and the rule that opens "Before the removal" in `docs/architecture.md` state the stop for those two readings alone, as the code does. So the definition is the one statement that names `unread` too.

The settler acts on this sentence. A settler that cannot make an `unread` memo read believes its whole settle will stop. It then has reason to cut or reword a row until the reader accepts the memo, and that can lose what the row said. Under the code, it can leave the memo as it stands and name it in its answer, and the directory stays. The search on `evidence:` printed `settler.md:106` alone. It is a sample.

The fix narrows the sentence to what the code does. It does not widen `REWRITTEN`, which would change A6 beyond its frame. The case at `role-bundle-settle.test.ts:39-48` gains the new sentence among the rules it pins, and it is shown red with the sentence deleted.

```markdown
   A memo your prompt names as `old form` or `no block` that you leave in no
   form Owlery's reader reads as rows or as `none` stops the settle: Owlery
   reads each such memo again after your session, and pushes nothing where
   one still does not read. A memo your prompt names as `unread` that still
   does not read stops nothing: its directory stays, and the pull request
   names it with the reader's reasons.
```

```ts
      "A memo your prompt names as `unread` that still does not read stops nothing: its directory stays, and the pull request names it with the reader's reasons.",
```

```aicd
verdict: fixed 0a9ea6fc4
answer: Step 3 of `settler.md` now says that a memo the prompt names `old form` or `no block` and left in no form the reader reads as rows or as `none` stops the settle, and that one named `unread` that still does not read stops nothing: its directory stays, and the settle's pull request, where one opens, names it with the reader's reasons. The round's text was taken with "where one opens" added, since a settle whose session changed nothing and whose removal takes out no directory opens no pull request. `REWRITTEN` is unchanged. `role-bundle-settle.test.ts` pins both sentences in the case of *Scope* item 1, whose title says so. Seen red: before the definition changed, the case failed on the `unread` sentence (`Tests 1 failed | 2 passed (3)`); `agentic red --from 53e323d70 --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/role-bundle-settle.test.ts" apps/desktop/role-bundle/agents/settler.md` printed `agentic red: red (exit 1 with the paths as 53e323d70 holds them, exit 0 at HEAD 4e5c0301d; ...)`, failing on the `old form` or `no block` sentence; and `agentic mutate apps/desktop/role-bundle/agents/settler.md --replace "does not read stops nothing: its directory stays" "does not read stops the settle: its directory stays" --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/role-bundle-settle.test.ts"` printed `red: the cases failed against the mutation (exit 1)`, failing on the `unread` sentence. The same fact stood in `changelog.md`'s bullet "A judgment that does not finish pushes nothing.", "a memo the session was to rewrite that still does not read", which `91486217c` narrows to a memo of the form before or with no block. The definition is read by phase 4's run on the real path, so `2f6810403` writes an open row of `gaps.md` for that run again, `before the preflight`, the orchestrator's. The search of `evidence:`, run again at `91486217c`, prints `gaps.md:9`, that row, which states the narrowed fact, and this record's lines. Left standing: `docs/architecture.md:534`'s "a memo it was to rewrite still does not read", where the rule's earlier sentence names the memo of the form before this one, which the code's `rewrites` holds, and which is a frame `to`; and the docstrings at `daemon-release-settle-judgment.ts:155` and `release-settle-judgment.ts:4`, which cite `memosLeftUnread` and `rewrites`, whose own docstrings name the two readings.
location: `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/changelog.md`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/gaps.md`
```

### 3. Row 11 of `docs/aicd.md` restates the opening of the new rule in `docs/architecture.md` with no link to it

```aicd
severity: should
kind: acted-on record
location: `docs/aicd.md:33`, `docs/aicd.ko.md:33`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/design.md:175`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/design.md:180`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree`, `git grep -n -F "Before that removal" -- apps docs scripts`; read `docs/aicd.md:33`, `docs/architecture.md` *Code runs the order, the orchestrator judges*
```

Why it matters: the chain check printed two notices about one pair of passages. At the `to` that `docs/aicd.md` takes it printed "agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/design.md:175  this `to` repeats a passage of `docs/architecture.md`: 9 of its runs of 15 words stand there, one of them "the daemon starts has a settler write the released rule changes into the policy documents"". At the rule's `to` it printed the same notice the other way round, at `frame/design.md:144`. The new rule in `docs/architecture.md` that opens "Before the removal" is that fact's home, and it carries the `check:` line. Row 11 of `docs/aicd.md` now says it again in nearly the same words: "Before that removal, the settle the daemon starts has a settler write the released rule changes into the policy documents and decide the open rows of the closing memos." Every earlier sentence of that cell links to the section of `docs/architecture.md` it summarizes, and this one links to nothing. A later change of the rule's opening finds the copy by no link, so the two drift apart.

The frame's `to` (`frame/design.md:175`, and `:180` for the Korean edition) is what this repository's settle writes into the document. A fix in `docs/aicd.md` alone leaves that `to` standing apart from the document. So the orchestrator owes a correction row of `frame/plan.md` *Judgments of the run* for the two `to`s, and the fix pass names it. `git grep -n -F "Before that removal" -- apps docs scripts` printed `docs/aicd.md:33` alone, so no case pins the sentence. The fix shortens the sentence to a pointer that shares no run of 15 words with the rule.

```markdown
Before that removal, a settler writes the released rule changes and decides the memos' open rows ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)).
```

```markdown
그 삭제에 앞서 settler가 릴리스된 규칙 변경을 쓰고 메모의 열린 행을 정합니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)).
```

```aicd
verdict: fixed 423abce95
answer: Row 11 of `docs/aicd.md` and `docs/aicd.ko.md` now holds the round's pointer in place of the restated sentence: a settler writes the released rule changes and decides the memos' open rows, with the link to *Code runs the order, the orchestrator judges* and its Korean edition. `node scripts/documents-check.mjs` exited 0 and `citations.test.ts` passed. `git grep -n -F "Before that removal" -- apps docs scripts`, run again at `91486217c`, prints `docs/aicd.md:33`, the pointer, which shares no run of 15 words with the rule. `chain_check.py --worktree` still prints its two notices at `frame/design.md:144` and `:175`, since the `to` at `:175` still holds the old sentence; the hand-back gives the new text of the `to`s at `:175` and `:180` for the orchestrator's correction row.
```

## Confirmations

What matched: whether the change does what #1633 asks. Its *Done when* is that the daemon's settle writes the released operations into the policy documents and decides every open row, in the pull request #239's part opens, with no plugin session. That is `daemon-release-settle-judgment.ts#SettleJudgments.run`, which runs a settler's session in a worktree at the tip and commits only the policy root's paths and the release's memos (`release-settle-worktree.ts#judgmentCommit`), with `daemon-release-settle.ts#judgeSettle`, which puts the removal on that commit and opens the settle's pull request with the settler's account (read). The issue's other two points are filed as issues: the directories of decisions besides the records root as #1693, and a settle before the whole work has merged as #1694. Owlery's merge of a judged settle is #1692, and this repository's other settle duties are #1695. `gh issue list --state all --search "settle in:title"` listed all four open (executed).

What matched: whether what worked before still works. A settle that owes no judgment goes through `settleStep` and `pushSettle` as before (A2). `settleBody` is now composed of `settleOpening` and `settleDirectories`, and `settleRead` of `workMerged`. Breaks 1 to 3 under `## Probes` show cases failing on each of those seams. A release whose remaining directories are kept by open rows after a judged settle merged starts no second session at the new tip. `settle.ts:409` names as unsettled only directories with no row and no memo reason, so `judgmentRead` reads no settle there, as *Alternatives considered* row 13 asks (read).

What matched: whether the tests protect the change. Each seam this round broke failed a case of the module on its other side (executed, `## Probes`). The new units' mutation runs are the build's claims in `trail/phases/phase-1.md` to `phase-4.md`, and each survivor named there was answered by a later commit that the same record names (read). The diff's other seams are `daemon-release-close.ts`'s wiring of `SettleJudgments` and the `roleSessions` it is given in `daemon-wiring-pull-request.ts`. Every case of `daemon-release-settle-judgment.test.ts` crosses that wiring end to end, and phase 4's break of `forget` in `daemon-release-close.ts#read` is red (read).

What matched: the merge `7447630c6`. Its resolution keeps both scripts in `apps/desktop/package.json` and adds `proposal: null` to `release-settle-world.ts`'s `RELEASE`. Each `to` of `frame/design.md` `## Rule changes` still stands once in the merged documents. `git grep -c -F` on each `to`'s opening words printed one line in its document (executed).

What matched: the settler's sentence in `docs/architecture.md` *Agent adapters*, which phase 5 names for this round. It stands after "…hold no tool that writes a file" and before "The operating system's sandbox refuses the commands of all three…". "All three" still reads as the three judging roles of the first sentence. What it says of them also holds of the settler, whose grant refuses its commands the worktree and the git folder (`role-grants.ts:54`, `commandPlaces`). A reader who acts on the paragraph does nothing wrong, and the Korean edition reads the same way (read). Phase 5's other choice, the words under the box, is finding 1.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` grew by one line, to 824, by adding the settler to its lists of roles, tools and models. It still holds the cases of the role bundle's texts, which is one subject (read).

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `gated role-session-settle.test.ts:69`: the case stands. It is the run on the real path of *Scope* item 8, gated by `OWLERY_ROLE_RUN=settle` as `role:run:proposal` is, and the orchestrator took it at `275e136a7` (the closed row of `gaps.md`).
- `paired bodies 12 tokens`, `view-settings.test.ts:87` among five cases: the case stands. Each of the five pins a different constant with one `toBe`, so they share a shape and no fact.
- `paired titles stage-models.test.ts:68 / stage-ranges.test.ts:102`: both cases stand. They hold the write of two different stores, the default model's and the range's, and this diff added the stage `settle` to each.
- `unreached export release-settle-world.ts:29 OPEN`, `:43 environment` and `:86 released`: each stands. Each is used inside the world's file (`OPEN` in `released`, `released` and `environment()` in `settling`), and the `export` it carries from the move out of `daemon-release-settle.test.ts` reaches no importer and changes no case.

`role-grants.ts:178` still tells a settler whose write is refused that Owlery lets it write "only inside the work item's worktree", though the settle's worktree belongs to no work item. Phases 1, 3 and 4 name this and leave it. A settler that acts on it still writes only in its worktree, so the round opens no finding.

## Nits

| What differs | Location |
|---|---|
| H2 lists what the prompt hands the session, and the prompt also opens with the worktree's absolute path, which phase 2 added as a gap filled and the settler's definition reads | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/design.md` *Data & interfaces* |
| *Operational impact* says the settle's pull request waits for the person's merge wherever the records hold a design or a memo to decide, and a session that changed nothing (A11) leaves it to Owlery's merge | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/plan.md` *Operational impact* |
| The row of *Process changes* names `edb16e96e` as its source, the commit of the settler's role, and the rule it states was written into the documents at `c00a3b298` | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/changelog.md:16` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, the repository-wide lint and the typecheck at `7447630c6`, the tree merged with #1677 among them. The suite stays `unverified` until that run | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/gaps.md` *Not verified* | the orchestrator, by the broad run |
| Whether GitHub takes a pull request body up to `BODY_LIMIT`, the bound `judgedBody` cuts the settler's account to (G11) | `apps/desktop/src/daemon/release-settle-judgment.ts` `judgedBody` | the orchestrator, at the first settle the daemon opens on GitHub |
| Phase 4's run on the real path, carried from the closed row of `gaps.md` and not run again by this round | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| Break 1, `settleBody` without `...settleDirectories(removes, keeps)` (`release-settle.ts:53`), in `<clone>/apps/desktop`: `node scripts/test-in-electron.mjs test/release-settle.test.ts` | exit 1: `× says why Owlery opened it and that it writes no rule change, and names each directory removed and each kept with the rows that keep it, each as a code span (H4, A8)`; the break was restored |
| Break 2, `settleRead` without `workMerged(workItems) &&` (`release-settle.ts:84`): `node scripts/test-in-electron.mjs test/release-settle.test.ts test/release-settle-judgment.test.ts` | exit 1, `Tests 1 failed \| 38 passed (39)`: `× does not read it while a work item has not merged, where none is left that is not archived, or where the tip reads settled (A5, A6)`; the break was restored |
| Break 3, `pushSettle` without its read of a standing branch through `readSettleBranch` (`release-settle-github.ts:179`, `before` set to null): `node scripts/test-in-electron.mjs test/release-settle-github.test.ts` | exit 1, `Tests 2 failed \| 8 passed (10)`: `× pushes nothing over a branch of the name that holds another commit, the tip itself among them, and names it (A10)` and `× pushes the removal's commit on a judgment's commit, or the judgment's commit itself where the removal removes nothing there, and takes either, and the removal's commit on the tip, as a settle of the tip`; the break was restored |
