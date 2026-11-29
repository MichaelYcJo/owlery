# Review round 2: 1795962753-the-daemon-names-a-merge-of-an-unmerged-branch

```iadd
target: 9d5f9e9f, fixes bee44bf5..9d5f9e9f
```

This is a verifying round over round 1's fixes. The code it reviews is what the branch's own commits changed after round 1's record, `git log --ignore-submodules=none --no-merges -p bee44bf5..9d5f9e9f ^origin/release/v0.3.0`. Those commits are `c7adacff` (the framer's fold), `587556ee` and `2ac60561` (the fix pass), `83c1f364` (the shots), `a0706b6f`, `10c4306b` and `0ad17b8a` (records). The merge `9d5f9e9f` of the base at `63cd559b` resolved nothing by hand: `git show --remerge-diff --ignore-submodules=none --format= --name-only 9d5f9e9f` printed no path (executed). It brought in #455 (`agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once`) and #463 (`agentory/threads/1795966756-the-question-rule-names-the-policy-root`). Those change `pane-chain.ts`, `pane-chain.test.ts`, `role-bundle/agents/orchestrator.md`, `role-bundle.test.ts` and their own records. This round reviews none of that text. It holds this work item against the merged tree below.

The records read whole at `9d5f9e9f` are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. `trail/phases/phase-1.md`, `trail/phases/phase-2.md` and `trail/rounds/round-1.md` were read for their claims and coordinates. No `agentory/parity.json` stands, and `agentory/config.json` has no `Pact` key.

Carried from round 1 and not established again, because the fix diff does not touch them: where `chain_check.py#routing_trailers` stands (`pr-check/skills/code-review/scripts/chain_check.py:2255-2294`), `worktrees.ts#takenWork` and its guards (`worktrees.ts:1593-1622`), and where both chains ask `whyTookUnmerged` (`daemon.ts:4131`, `chain-command.ts:240`). Round 1's probe of the two real cases of `frame/design.md` G6 was not run again, since no commit of the range changes `takenWork`. Its verdict stays round 1's.

## Findings

### 1. The fold and the fix say the line and the chain's refusal read the same range, but the chain reads round 1's recorded base and the line does not

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5611-5614`, `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/design.md:36`
evidence: read `apps/desktop/src/daemon/daemon.ts:4310-4314`, `apps/desktop/src/daemon/daemon.ts:5619-5623`, `apps/desktop/src/daemon/daemon.ts:4128-4131`, `apps/desktop/src/daemon/chain.ts:513-516`, the docstring and body of `chain.ts#baseOf`; executed `git grep -n -F "read the same range" 9d5f9e9f -- .`
regression: round-1#2
```

Why it matters: the unit is `Daemon#tookOf`'s docstring, which `587556ee` rewrote, and *Scope* item 2 of `frame/design.md`, which the fold `c7adacff` rewrote. *Scope* item 2 now says the reader leaves out a stored base branch that names no commit, "so the base commit alone bounds the reading, and the line and the chain's refusal read the same range". The fix wrote the same claim into the docstring ("so the line and the chain's refusal read the same range"). That claim was new in the fold, and round 1's finding 2 only asked for the fallback.

The claim holds only until round 1's record stands:

- `Daemon#whyNoChain` passes `whyTookUnmerged` the base from `#chainBase` (`daemon.ts:4128-4131`).
- `#chainBase` hands the stored base to `chain.ts#baseOf` as `stated` (`daemon.ts:4312-4313`).
- `baseOf` returns the base that round 1's record names on its `target:` line wherever that name still names a commit. It then sets `reads` to that name and `commit` to the commit that name and the head last shared.
- `whyTookUnmerged` reads `[base.commit, base.reads]` (`chain.ts:514`).
- `#tookOf` always reads `[item.baseCommit, item.baseBranch]` (`daemon.ts:5622-5623`).

So once round 1's record names a base other than the stored one, the two read different ranges. This work item's own round 1 is an example: it names `origin/release/v0.3.0`.

In the merge-commit flow of `frame/plan.md` *Technical context* failure scenario 1, the line then names commits that the chain's refusal passes. That is the mismatch finding 2 was raised against, now running the other way. An inspector or the settle reads *Scope* item 2 against the code and finds a universal the code does not keep.

The search printed three statements. `frame/design.md:36` and `daemon.ts:5614` are the two this finding owes. `trail/rounds/round-1.md:86` is round 1's close block, which the fix pass wrote and which stays as history. The search matches one wording, so it is a sample. The name of the new case in `apps/desktop/test/daemon-inbox.test.ts` ("as it bounds the chain's") holds in that case's repository, which has no round record.

The fix below rewords both statements to what the code does. The other repair is to make the line read round 1's recorded base as the chain does (`chain.ts#recordedBase` at each head, one more `git show` at each head move). That is a change to the frame, so the framer weighs it, not the fix pass.

```ts
// apps/desktop/src/daemon/daemon.ts, Daemon#tookOf's docstring, in place of :5611-5614
   * where the work item records one that names a commit, its base branch. A
   * base branch that names no commit, as after it was deleted, renamed or
   * pruned, is left out, as `#chainBase` leaves the stored one out. So until
   * round 1's record names a base, the line and the chain's refusal read the
   * same range; from then on the chain reads the recorded base
   * (`chain.ts#baseOf`) and the line still reads the stored one. It is read with the work item's
```

```md
<!-- frame/design.md:36, Scope item 2: in place of ", so the base commit alone bounds the reading, and the line and the chain's refusal read the same range (`trail/rounds/round-1.md` finding 2)." -->
, so the base commit alone bounds the reading. Until round 1's record names a base, the line and the chain's refusal then read the same range (`trail/rounds/round-1.md` finding 2); from then on the chain reads the recorded base (`chain.ts#baseOf`) and the line still reads the stored one (`trail/rounds/round-2.md` finding 1).
```

```iadd
verdict: fixed 69c8a631
answer: `Daemon#tookOf`'s docstring now says: the line reads the stored base; the chain also reads it until round 1's record names another; until then the line and the chain's refusal read the same range, and from then on the chain reads the recorded base (`chain.ts#baseOf`) while the line still reads the stored one. This is the narrower wording of the framer's fold of *Scope* item 2 at `55ef1159`. The code stays, as the orchestrator's row of round 2 in `frame/plan.md` *Judgments of the run* and *Alternatives considered* L decide. I ran the evidence's search again at `69c8a631`, over `apps` and `docs`: `git grep -n -F 'read the same range' -- apps docs` (executed). It prints only `apps/desktop/src/daemon/daemon.ts:5616`, the new sentence, which bounds the claim to the time before round 1's record names a base. A wider search, `git grep -n -F -e 'read the same range' -e 'as the chain does' -e "as it bounds the chain's" -e 'name the same commit' -- .` (executed), also prints `frame/design.md:36`, `frame/plan.md:41` and `frame/questions.md:13-14`, the framer's fold, already narrowed; `trail/rounds/round-1.md:86`, round 1's close block, which stays as history; and the name of the case at `apps/desktop/test/daemon-inbox.test.ts:2090` ("as it bounds the chain's"), which stays, since that case's repository has no round record and there the chain reads the stored base too, as this finding's own text says. No case was run: the change is a comment and reaches no case.
```

### 2. Scenario 9 says the screenshot run's wait holds the preview's sentence, and no wait or shot holds it

```iadd
severity: should
location: `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/design.md:75`, `apps/desktop/test/screenshots.test.ts:821-825`
evidence: read `apps/desktop/test/screenshots.test.ts:821-825`, `apps/desktop/src/renderer/list.ts:129`, `apps/desktop/src/renderer/shared.ts:414-416`, `apps/desktop/src/renderer/index.html:391`, `frame/design.md:44`; executed `git grep -n -F "#view-detail .took" 9d5f9e9f -- apps`, which printed `screenshots.test.ts:824` alone, `git grep -n -F "the preview's and the view's sentence" 9d5f9e9f -- .`, which printed `frame/design.md:75` alone, and `grep -rln "from \"../src/renderer/shared\"" apps/desktop/test`, which printed nothing
regression: round-1#1
```

Why it matters: the unit is the *Verifiable how* cell of scenario 9, which the fold `c7adacff` wrote, and the view "took" of the screenshot run, which `2ac60561` added. The fold's cell names "the preview's and the view's sentence in `screenshots.test.ts`'s wait" as what holds `detail`'s drawing. The fix built a wait on `#view-detail .took` alone (`screenshots.test.ts:824`). The defect comes from the fold naming a check that its own *Scope* item 10 rules out: "The inbox's preview shows another work item, so the sentence of the preview changes no shot of the inbox" (`frame/design.md:44`). No wait reads the preview's `.took`, and no test file imports `shared.ts`, so the drawing has no unit case either.

The fix pass's claim to weigh is true as far as it goes. Its words are "the drawing in `shared.ts#detail` has no unit case and is held by the screenshot run's wait; no shot shows this work item's preview". The view's sentence is held: the wait requires its text to equal `takenWorkSays` and its previous sibling to be `section.approval`. The preview builds its parts with the same `detail` (`list.ts:129`), so the preview's text rests on that wait too. What nothing holds:

- the preview's own rule `.preview .detail .took { grid-column: 1 / -1 }` (`index.html:391`);
- the clause "draws none once the pull request merged" of scenario 9 as `detail` applies it. `view.test.ts:2187-2193` pins what `tookUnmerged` returns, but a `detail` that read `entry.workItem.took` directly would fail no case.

The inspector reads this cell to judge whether scenario 9 was verified, so it acts on a wrong statement. The search on the cell's words is a sample. `gaps.md`'s last row of `## Not verified` already says the preview is in no shot, and it agrees with the code.

The cheaper fix is to rewrite the cell to what holds each part. Adding a wait that selects the scene's line in the inbox would change the inbox's shot, which *Scope* item 10 keeps.

```md
<!-- frame/design.md:75, the Verifiable how cell of scenario 9 -->
`view.test.ts`, calls of `inboxLine`, `lineText`, `lineSince` and `tookUnmerged`; the view's sentence in `screenshots.test.ts`'s wait for the view "took", since `shared.ts` draws the DOM. The preview draws it by the same `detail` (`list.ts:129`), which no wait or shot reads, since the inbox's preview shows another work item (*Scope* item 10)
```

```iadd
verdict: fixed 55ef1159
answer: The framer's fold at `55ef1159` rewrote the *Verifiable how* cell of scenario 9 (`frame/design.md:75`) to the round's narrower wording. It adds that no case holds the preview's own rule in `index.html`, nor that `detail` draws nothing once the pull request has merged. The fix pass changed nothing in `apps/desktop/test/screenshots.test.ts`. Its comment at `:823`, "The whole sentence stands after the approval line, which the line of the inbox cuts at its width.", and the wait at `:824` both name only the view. `git diff 7aca9744 HEAD -- apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshots.ts | grep '^+' | grep -i preview` prints nothing (executed), so no line the fixes added claims the preview. I ran the evidence's searches again at `69c8a631` (executed): `git grep -n -F "#view-detail .took" -- apps` prints `screenshots.test.ts:824` alone; `git grep -n -F "the preview's and the view's sentence" -- .` prints only this round record's `:62` and `:66`, the proofer's words; and `grep -rln 'from "../src/renderer/shared"' apps/desktop/test` prints nothing, so the absence of a unit case for `detail` stands as the folded cell says.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the whole sentence now shows in the window, so the close `fixed 2ac60561` holds.

- `shared.ts#detail` pushes `part("took", took.says)` after the approval section and before the steps, while `view.ts#tookUnmerged` holds (`shared.ts:414-416`, read).
- `index.html:199` sets it wrapped, selectable and in `--state-failed`, and `index.html:391` spans it across the preview's grid (read).
- Both editions of `docs/design.md` now say this at `:455`, `:461`, `:536` and `:538`, and nothing in them still says the line alone carries the sentence (read, `git diff 7aca9744 9d5f9e9f -- docs/design.md docs/design.ko.md`).
- The view's text is pinned by the wait of the view "took" (`screenshots.test.ts:824`), which is the case contract rule 14 asks of a change a person reads.
- Round 1's evidence search, run again over the clone's `apps/desktop/src/renderer`, printed `index.html`, `view.ts` and `shared.ts` (executed).
- The fix pass built to the framer's fold and not to round 1's `title`. The fold's *Alternatives considered* rows J and K give the grounds, which is a source the proofer accepts for a departure from a paste-ready fix.

Finding 2 above is the regression in the unit this fix made: it is a claim about verification, and the drawing itself holds.

```iadd
confirms: round-1#2
```
What holds, executed: `Daemon#tookOf` puts the stored base branch in `outside` only where `worktrees.ts#commitNamed` gives it a commit (`daemon.ts:5622`), as `#chainBase` does with the stored base (`daemon.ts:4312`). Run under the machine lock in the clone at `9d5f9e9f`, `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "took from another work item's branch"` passed 2 cases. With the guard's `!== null` changed so that it never holds, the new case failed with `AssertionError: expected null to deeply equal { …(4) }`, the line the fix pass quotes. The other case of its group stayed green. So the case is red with only the guard it names removed, and the fix pass's claim of red holds. The case renames `main` rather than deleting it, and `commitNamed` gives null for either, so it meets scenario 5's "deleted" (read, `worktrees.ts:1439-1445`). Finding 1 above is the regression in the sentence this fix wrote about the result.

```iadd
confirms: round-1#3
```
What holds, executed: `git grep -n -F 'takenWork(' 9d5f9e9f -- agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame` prints `frame/design.md:35`, `:37` and `:98`. All three give five parameters, `keys` last, which is the signature at `worktrees.ts:1593`.

What matched, read: the four shots of `83c1f364`, read against `docs/design.md`.

- In the view "took", in Night watch light and dark, the sentence stands after the approval line and before "Commits", since the work item has no steps. It is whole, wrapped at the column's width, and in the theme's `--state-failed`. That is `#7f5b00` in light and `#f2c033` in dark (`docs/design.md:188`), the amber the shots show.
- The view's state reads "Needs you" with no age, as `lineSince` gives none.
- In both inbox shots, "Filter the history by tag" stands under "Needs you" with its sentence cut by an ellipsis on its second row. The groups count 5, 2, 2 and 5, fourteen in all, as `docs/design.md:538` says.
- No renderer file changed between `2ac60561`, where the shots were taken, and `9d5f9e9f`, so the shots show the target (executed, `git diff --stat 2ac60561 9d5f9e9f -- apps/desktop/src/renderer`, which printed nothing).
- `gaps.md`'s row for the proofer of round 2 says what the shots show.
- The `Not done` links name `83c1f3643c29aec570e23e22ca9b62eb7e169cab`, which holds all four files.

What matched, read: `pr.md`'s quote of *Scope* item 4, "The work item's line says it, and its preview and view say it whole.", is that item's heading at `frame/design.md:38`. Its other three quotes still stand at their coordinates. `frame/plan.md` row 2's *Verified by* cell names the shots of the inbox and of the view `took`, which `screenshots.ts#VIEWS` holds as `"took"`. Its shot names are pinned in `screenshots.test.ts`'s list and count, which moved from 168 to 174 shots, three themes in two appearances. `changelog.md`'s second bullet says what `detail` and `index.html` do.

What matched, read: no row of `gaps.md` left in the range. `a0706b6f` adds one row and rewrites the paragraph of `## Not done` in place.

What matched, read: the work item against the merged tree.

- #463 makes the orchestrator read the policy root that `config.json`'s `Policy root` names. This repository's `agentory/config.json` names none, so `docs/` stays the policy root that `frame/design.md` G18 and `## Rule changes` write to.
- Neither merged-in work item's frame names a section this work's rule changes name (executed: `grep -n -F` of both section headings over `agentory/threads/*/frame/design.md`, which printed no line of either directory). The frames whose `## Rule changes` name those sections are those of `1795908399-a-work-item-starts-from-a-github-issue`, `1795920321-fix-222-the-approval-line-draws-the-route`, `1795922966-a-role-session-frames-the-work`, `1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read`, `1795946049-the-orchestrator-judges-every-route` and `1795946109-a-base-merge-keeps-the-inspection`. None of their `from:` or `to:` texts in those sections speaks of the line, the preview or a taken commit (read).
- `frame/plan.md` *Overlap with the release* row #455 names `role-bundle/skills/inspection/SKILL.md`, which #455 did not change in the end. That row states what was read on 2026-11-29 from #455's routing alone, so it is a dated statement and no finding.

Each new case is read against its group. The new case of `daemon-inbox.test.ts` covers a stored base branch that names no commit, which no other case of `tookOf` covers. The new case of `view.test.ts:2187-2193` is the first case of `tookUnmerged`, which `2ac60561` exported. Its inputs repeat the ones the cases of `inboxLine` and `lineText` run through `tookUnmerged`, and it is the only case that pins what `detail` is handed. Its name says it gives the reading to "the preview and the view", but it calls neither. That gap holds no fact the frame states beyond what finding 2 covers, so it is no finding here. The fix pass showed its red by the missing export, then by a mutation of the merged guard (claimed in `trail/rounds/round-1.md:54`), which this round did not run again.

`#tookOf` asks one more git process, `rev-parse`, at each head move of a work item that stores a base branch. It is asked at a head move only, as `frame/design.md` G8 bounds the reading, and the case that counts `git log` at a head counts no `rev-parse`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck, `test:app`, the screenshot run and the broad gate `node scripts/gate.mjs`. The machine rule of this round's spawn and contract rule 2 leave them out, and `gaps.md` labels them for the orchestrator, which is honest: no record of the range claims a run beyond its narrow files, the screenshot run and its own typecheck | `gaps.md` | the orchestrator, at the broad gate |
| The fix pass's red of the view "took", by `agentic mutate` with the `.took` part removed from `detail`, on a screenshot run whose wait timed out, and its runs of `pnpm run screenshots`, `node scripts/documents-check.mjs` and `npx tsc --noEmit -p .`. No screenshot run, typecheck or document check ran in this round | `trail/rounds/round-1.md:54` | the orchestrator, whose broad run runs the scene; the red stays the fix pass's claim |
| Whether the person keeps Q1's default (a), the directory name as the other work item's name in the sentence | `frame/questions.md` Q1 | the owner |
| Whether the line should follow round 1's recorded base, as the chain does, in place of the rewording finding 1 gives | `frame/design.md:36` | the framer, at the fold the orchestrator calls for finding 1 |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the branch worktree into the round's scratch folder, checked out at `9d5f9e9f`; `pnpm install --offline --frozen-lockfile` under the machine lock; `node install.js` in the clone's `electron` package, from the local cache | Exit 0 each. The clone held Electron and the rebuilt `node-pty` |
| `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "took from another work item's branch"` and `node scripts/test-in-electron.mjs test/view.test.ts -t "#457"` in the clone's `apps/desktop`, under the machine lock | Exit 0 each: 2 passed in `daemon-inbox.test.ts`, 4 passed in `view.test.ts` |
| The same `daemon-inbox.test.ts` command, with the clone's `daemon.ts:5622` edited so that `commitNamed`'s answer is compared with a string it never gives, then the edit taken back | Exit 1: the case of the renamed base branch failed with `AssertionError: expected null to deeply equal { …(4) }`, and the other case passed. The clone's `git status --short` printed nothing after the edit was taken back |
