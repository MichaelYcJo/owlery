# Review round 1: 1795962753-the-daemon-names-a-merge-of-an-unmerged-branch

```iadd
target: 7aca9744 against origin/release/v0.3.0
```

This is a finding round over the whole branch. The code reviewed is `git diff cfaf1490 7aca9744`, the branch against the base commit it last merged, together with the resolution of the merge `84378533`. That resolution changed twelve paths by hand (`git show --remerge-diff --ignore-submodules=none 84378533`). Every hand-resolved hunk joins an import list, a field list or a sentence of both sides, and each keeps both sides' content. The base now stands at `8f2e6882` (#476). That commit changes `pane-chain.ts` and its own records, and `git merge-tree --write-tree 7aca9744 8f2e6882` merges clean (executed). No earlier round stands, so this round carries no coordinate.

The records read whole at `7aca9744` are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. `trail/phases/phase-1.md` and `phase-2.md` were read for their claims. No `agentory/parity.json` stands, and `agentory/config.json` has no `Pact` key.

## Findings

### 1. The line's instruction to rebuild the branch is shown nowhere in the window

```iadd
severity: should
location: `apps/desktop/src/renderer/list.ts:184`, `apps/desktop/src/renderer/view.ts:2127-2128`, `docs/design.md:455`, `docs/design.md:538`, `docs/design.ko.md:455`, `docs/design.ko.md:538`
evidence: read `apps/desktop/src/renderer/list.ts:176-188`, `apps/desktop/src/renderer/work-item-view.ts:1178-1185`, `apps/desktop/src/renderer/view.ts:4285-4288`, the two shots under `screenshots/`; executed `grep -rln` for `.took`, `tookUnmerged` and `says === "took"` over `apps/desktop/src/renderer`, which printed `view.ts` alone
```

Why it matters: issue #457's *Done when* (`frame/design.md` G2) asks that "the work item's line says how to take that work once it lands". The person only learns what to do from the sentence's second half: "Rebuild the branch without <at>: read that work with `git show <branch>:<path>`, and merge the base once that work has squash-merged." In the window that half never shows.

- `list.ts:184` draws the sentence as the line's text, with no `title`. Both committed shots cut it at "Commit 5c5c1ed took a3cbfa3, a commit of the work i…", as `docs/design.md:455` says long text is cut.
- `took` is read only in `view.ts` (`tookUnmerged`, `inboxLine`, `lineSince`, `lineText`). Neither the inbox's preview nor the work item's view draws it.
- The sentences the line puts first have a home where they are shown whole. A parked question shows in the view. A stopped chain's sentence stands at the view's foot (`work-item-view.ts:1184`, `view.ts#chainSays`).
- `docs/design.md:538` says the scene's line "says the commit its branch took and how to take that work". The shot it describes shows neither the rebuild nor `git show`, so that figure contradicts its text.

The only place the whole sentence reaches a person is a chain's refusal. That needs the person to start a chain, and nothing on the line tells them to.

The window already has a pattern for this. The count of decisions gives its whole words to a pointer (`list.ts:181`, and `docs/design.md:455`: "To a pointer it says its whole words"). Here is the narrowest fix that keeps the line as Scope item 4 frames it:

```ts
// apps/desktop/src/renderer/list.ts, in place of the first argument of `second.append(` at :184
const says = marked(said.says !== "branch" ? "says" : workItem.branch === null ? "says branch none" : "says branch", said.text, said.says === "branch" && workItem.branch !== null ? markRanges(said.text, held.query) : []);
// The sentence of a branch that took another work item's commit is longer than any line, and its second half says what to do: a pointer reads it whole.
if (said.says === "took") says.title = said.text;
second.append(
  says,
  decided,
  // ...the rest as it stands
```

The fix also owes the following.

- Add the clause to the row *A line of the inbox* at `docs/design.md:455` and `docs/design.ko.md:455`.
- Rewrite the clause of `docs/design.md:538` and `docs/design.ko.md:538` to what the shot shows: the line waits and names the commit its branch took, and a pointer reads how to take that work.
- Add one condition to the inbox's wait in `apps/desktop/test/screenshots.test.ts`: `.says` of the line `TOOK_ID` names has a `title` equal to `tookSays`. That is the case contract rule 14 asks of a change a person reads.

Showing the sentence at the view's foot instead, in `chainSays`, also meets the issue. It would change a row of `docs/design.md` that this work does not touch now, so the fix pass weighs that cost.

```iadd
verdict: fixed 2ac60561
location: `apps/desktop/src/renderer/shared.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/test/view.test.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots.ts`, `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/changelog.md`, `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/gaps.md`
answer: Built to the framer's fold at `c7adacff` (*Scope* item 4, and *Alternatives considered* J and K, which reject the `title` this finding proposes and the view's foot), not to the paste-ready fix. `view.ts#tookUnmerged` is exported, and `shared.ts#detail` draws `took.says` as its own part `.took` after the approval line and before the steps, while `tookUnmerged` holds. `index.html` sets it whole, wrapped (`white-space: pre-wrap; overflow-wrap: anywhere`), selectable, in `--state-failed`, across the preview's grid. Both editions of `docs/design.md` now say this in the row *A line of the inbox*, the row *A row of a list of records*, the scene paragraph and the list of views of *A pull request that changes the window carries its screenshots*. `changelog.md`'s second bullet says it too. The screenshot run gains the view "took", whose wait requires `#view-detail .took` to equal `tookSays` and to follow `section.approval`. Its shots and the inbox's from the same run are committed in `83c1f3643c29aec570e23e22ca9b62eb7e169cab`, and `gaps.md` *Not done* links all four by that id (`a0706b6f`). Red first: the new `view.test.ts` case failed against the tree before the export (`TypeError: tookUnmerged is not a function`, executed). `agentic mutate` went red twice: once with the merged guard of `tookUnmerged` removed, on the new case, and once with the `.took` part removed from `detail`, on `pnpm run screenshots`, whose wait for the view timed out (executed). Ran under the machine lock (executed): `node scripts/test-in-electron.mjs test/view.test.ts test/refresh.test.ts`, 675 passed; `pnpm run screenshots`, exit 0. Also ran `node scripts/documents-check.mjs` and `npx tsc --noEmit -p .`, both exit 0 (executed). The evidence's `grep -rln` over `apps/desktop/src/renderer` now prints `view.ts`, `shared.ts` and `index.html`.
```

### 2. The daemon's reading fails, and the line stays silent, where the stored base branch no longer names a commit, though the chain refuses the same head

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5616-5625`, `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/design.md:36`
evidence: read `apps/desktop/src/daemon/daemon.ts:4310-4314`, `apps/desktop/src/daemon/daemon.ts:5616-5625`, `apps/desktop/src/daemon/worktrees.ts:1593-1594`, `apps/desktop/src/daemon/worktrees.ts:1438-1445`, `apps/desktop/test/worktrees.test.ts` scenario 1's `rejects.toThrow` for `["nowhere"]`
```

Why it matters: `Daemon#tookOf` passes `item.baseBranch` to `takenWork` as a `^<name>` argument without asking whether it names a commit (`daemon.ts:5618`). A base branch that was deleted, renamed or pruned makes the one `git log` fail. That failure is logged at every move of the head, and `took` is kept as null, so the line says nothing. For the same work item, `Daemon#chainBase` reads the base branch only where `reads.commitNamed(baseBranch)` gives a commit, and falls back to the base commit (`daemon.ts:4312`). So `whyTookUnmerged` refuses the chain with the sentence while the line shows nothing. The person meets a refusal that the inbox never prepared them for.

The account calls this deliberate. Phase 1 says "A base branch that names no commit makes git fail, which logs and keeps null, as *Scope* item 2 states". But *Scope* item 2 says only that "a failed read is logged and kept as null". It says nothing about a base branch that names no commit, and no policy document or case does either. So it is a question, never a pass. Within this work there is no grounds for the reading being lost where the base commit alone would serve.

```ts
// apps/desktop/src/daemon/daemon.ts, Daemon#tookOf; `commitNamed` joins the import from "./worktrees" at :124
const directory = workItemDirectory(item.worktree, item.branch);
// A base branch that names no commit, as after it was deleted, is left out, as `chainBase` leaves it out, and the base commit alone bounds the reading.
const branch = item.baseBranch !== null && (await commitNamed(item.worktree, item.baseBranch)) !== null ? [item.baseBranch] : [];
const taken = await takenWork(item.worktree, [baseCommit, ...branch], head, directory === null ? null : basename(directory), [ROUTING_TRAILER, EARLIER_ROUTING_TRAILER]);
```

The fix pass also owes the following.

- Change the docstring of `tookOf` at `daemon.ts:5607-5615` ("where the work item records one") to "where the work item records one that names a commit".
- Change the same clause of `frame/design.md:36` *Scope* item 2.
- Add a case in `apps/desktop/test/daemon-inbox.test.ts`, beside scenario 5's case. It deletes the work item's base branch after the merge and expects `took` to still name the merge, and it is shown red against the code as it stands.

```iadd
verdict: fixed 587556ee
location: `apps/desktop/test/daemon-inbox.test.ts`
answer: `Daemon#tookOf` now puts the stored base branch in `outside` only where `worktrees.ts#commitNamed` gives it a commit, as the folded *Scope* item 2 says (`c7adacff`). `commitNamed` joins the import from `./worktrees`. The docstring now says the reader leaves out a base branch that names no commit, as `#chainBase` does, so the line and the chain's refusal read the same range. A new case in `daemon-inbox.test.ts`, beside scenario 5's, renames `main` after the merge so the stored base branch names no commit, moves the head, and expects `took` to still name the merge. Renaming does the same to the stored name as deleting, and `main` is checked out in the case's repository. Red first: against `bee44bf5`'s `tookOf`, the case failed with `expected null to deeply equal { …(4) }` (executed). `agentic mutate` with the `commitNamed` guard removed also went red on it (executed). Ran under the machine lock (executed): `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`, 111 passed. `frame/design.md:36` was folded by the framer at `c7adacff`.
```

### 3. `frame/design.md` states `takenWork` with four parameters in two places, and the code takes five

```iadd
severity: should
location: `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/design.md:37`, `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/design.md:98`
evidence: executed `grep -rn -F 'takenWork(' agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/` at `7aca9744`; read `apps/desktop/src/daemon/worktrees.ts:1593`, `apps/desktop/src/daemon/chain.ts:513-516`
```

Why it matters: the orchestrator narrowed *Scope* item 1 at `bbb465f5` to `takenWork(worktree, outside, to, own, keys)`, which is the phase 1 departure. The search prints three statements of the signature. `:35` gives five parameters. `:37` (*Scope* item 3) and `:98` (*Data & interfaces*) still give four. `worktrees.ts:1593` takes `keys: readonly string[]` as the fifth, and `chain.ts:514` passes `[ROUTING_TRAILER, EARLIER_ROUTING_TRAILER]`. *Data & interfaces* states what the work builds, so it is read against the target. The inspector and the settle read this frame and act on it. The search matches the words `takenWork(` alone, so it is a sample. A statement in other words is the fix pass's to find, `trail/phases/phase-1.md` aside, since that file dates the four-parameter form to the frame it read.

```ts
// frame/design.md:98, Data & interfaces
export async function takenWork(worktree: string, outside: readonly string[], to: string, own: string | null, keys: readonly string[]): Promise<Omit<TakenWork, "says"> | null>;
```

At `frame/design.md:37`, replace `takenWork(worktree, [base.commit, base.reads], head, own)` with `takenWork(worktree, [base.commit, base.reads], head, own, [ROUTING_TRAILER, EARLIER_ROUTING_TRAILER])`.

```iadd
verdict: fixed c7adacff
answer: The framer's fold at `c7adacff` rewrote both statements: `frame/design.md:37` (*Scope* item 3) and `:98` (*Data & interfaces*) now give the fifth parameter, `keys`. I ran the evidence's command again at `a0706b6f`: `grep -rn -F 'takenWork(' agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/` (executed). In the frame it prints `frame/design.md:35`, `:37` and `:98`, all with five parameters. Its other hits are this round record's own: the proofer's lines quoted at `7aca9744` as `:68`, `:82`, `:85`, `:89` and `:92`, which stay, and this close block.
```

## Confirmations

What matched, executed: `worktrees.ts#takenWork` as built names both real cases of `frame/design.md` G6, and names nothing on three clean branches. This is the measurement `gaps.md` row 4 leaves to this round. The probe, `## Probes` row 1, ran the function at `7aca9744`, bundled from the clone, against this repository's objects with the keys `IADD-Routing` and `Seal-Routing`:

- `aec7986a` against `84985880`, with #220's directory as `own`, gives `at` `c29706c0`, `commit` `a39aee09` and `1795920321-fix-222-the-approval-line-draws-the-route`.
- `5e5a6e46` against `cad8c3c3^`, with #52's directory as `own`, gives `at` `24e3f6b5`, `commit` `346e62c7` and `1795922958-the-orchestrator-judges-a-work-items-route`.
- Null for this branch against `cfaf1490` and `origin/release/v0.3.0`, and against `cfaf1490` alone.
- Null for this branch against its cut `76fef6bf` alone. The base's squash commits are passed by the author and committer guard without the base branch in `outside`.
- Null for `fix/454-…` and `feat/53-…` against `origin/release/v0.3.0`, each with its own directory.

Each read took 17 to 22 ms.

What matched, read: the reader's filter is the check's filter. `chain_check.py#routing_trailers` (`pr-check/skills/code-review/scripts/chain_check.py:2255-2294`) skips merges and a commit whose author and committer emails differ when case-folded. It reads both keys with git's trailer parser, and `trailer_findings` passes `no work item`. `worktrees.ts:1593-1622` keeps each of those guards. The cited names `NO_WORK_ITEM` and `EARLIER_TRAILER` stand at `chain_check.py:2235-2237`.

What matched, read: the walk of the first-parent line in `takenWork` holds. Under `--date-order`, no parent is listed before its children, so `to` is the one listed commit no listed commit has as a parent and is listed last under `--reverse`. Walking the line from its oldest commit gives each listed commit the oldest line commit that holds it.

What matched, read: the prompts, the skill and `CLAUDE.md` say what the frame says.

- `TAKES_NO_UNMERGED_WORK` (`chain.ts:488`) is the sentence of *Scope* item 6.
- `framePrompt` ends both branches of its paragraph with it (`chain.ts:1358-1364`).
- `fixPassPrompt` says it after the sentence on the commit (`chain.ts:1127`).
- The skill's paragraph (`apps/desktop/role-bundle/skills/inspection/SKILL.md:97-105`) is the one *Scope* item 7 names, and `role-bundle.test.ts` pins it whole.
- `CLAUDE.md:19` is the sentence of *Scope* item 5, word for word.
- The two searches of G20 print nothing at `7aca9744`, outside the work item's directory.

What matched, read: both chains ask `whyTookUnmerged` right after `whyNoBase`, as *Scope* item 3 says. The daemon's chain does so at `daemon.ts:4131-4132` and the chain command at `chain-command.ts:240-241`. `base.reads` always names a commit there: `chainBase` and `baseOf` keep only a name that `commitNamed` resolves.

What matched, read: the line does what *Scope* item 4 says.

- `inboxLine`, `lineText` and `lineSince` give `waiting`, the kind `took` after the question and the stopped chain, and no age (`view.ts:182-183`, `:295`, `:321`, `:2127-2128`).
- A merged pull request gives back the merged state.
- `took` is sent only where the daemon holds a reading (`daemon.ts:3509`).
- Phase 1's claim that the look keeps no `took` holds: `last-look.ts:156-197` copies its fields by name and names no `took`.

What matched, read: the two inbox shots of `47bc9482`, read against `docs/design.md` *A line of the inbox*, show what `gaps.md` row 6 says. "Filter the history by tag" stands under "Needs you" in both appearances of Night watch, with the waiting mark, no age, and the sentence on its second row cut by an ellipsis. The inbox lists fourteen work items (5, 2, 2 and 5), which is the count `docs/design.md:538` and `screenshots.test.ts`'s `WORK_ITEMS` give. Finding 1 holds the one clause of `:538` that the shots contradict.

What matched, read: `changelog.md`'s *Process changes* row links `57fd7535`, which is the commit that changes `CLAUDE.md`. Each quote of `pr.md` stands at the coordinate it names. The four `## Rule changes` sections stand under their headings in `docs/architecture.md:307` and `docs/product.md:20`, and in their editions. The other frames that change those sections in the merged tree are #454's and #453's. Their `to:` texts are about the inspection's lapse and the route, and nothing in them contradicts this work's.

Each new case is read against its group. The cases of `takenWork` are the first of their function. The cases of `takenWorkSays`, of the two chains' refusal, of scenario 5 and of scenario 9 each cover a behaviour no earlier case covers. The cases that changed (`daemon-inbox.test.ts`'s count of `git log` at a head, and the field lists of `daemon-work-items.test.ts` and `daemon-run.ts`) still pin what they pinned. One gap holds no fact the frame states, so it opens no finding: no case reaches `Daemon#tookOf`'s failure path (`daemon.ts:5621-5624`). Finding 2's case covers the input that reaches it.

The phase records state *Scope* item 10 in its earlier words (`trail/phases/phase-2.md:9-10`). Those sentences date what the phase read before `ec3392d3` narrowed the frame, and they are no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the broad gate, which the build left labelled `unverified` (`gaps.md` rows 1, 2, 3 and 5). That label is honest: no phase record claims a run of them beyond its narrow files and its own typecheck | `gaps.md` | the orchestrator, at the broad gate |
| The mutation runs that phase 1 and phase 2 record, each claimed red. The clone has no install, and this round re-ran none of them. They are read as claims, and the cases' assertions are read against the guards they name | `trail/phases/phase-1.md:35-56`, `trail/phases/phase-2.md:20-28` | the orchestrator, whose broad run runs the cases green; the red stays the phases' claim |
| Whether the person keeps Q1's default (a), the directory name as the other work item's name in the sentence. The question names a person as its answerer, and the work answered it on its default | `frame/questions.md` Q1 | the owner |
| Whether `took` should be read again when the base moves while the head stays, as after a merge-commit merge of the taken work into the base. `frame/design.md` G8 reads it at each head alone, and in this repository's squash flow it cannot go stale that way | `apps/desktop/src/daemon/daemon.ts:5548-5557` | the orchestrator, as an issue if it is wanted |

## Probes

| Command | Result |
|---|---|
| `esbuild test_tmp_taken.ts --bundle --platform=node --format=esm` in the clone's `apps/desktop`, then `node test_tmp_taken.mjs <clone>`, with the main checkout's `refs/remotes/origin/*` fetched into the clone as `up/*` | It ran `worktrees.ts#takenWork` at `7aca9744` over seven inputs and exited 0. #220's case gave `c29706c0` / `a39aee09` / `1795920321-fix-222-the-approval-line-draws-the-route`. #52's case gave `24e3f6b5` / `346e62c7` / `1795922958-the-orchestrator-judges-a-work-items-route`. The five clean readings gave null, each in 17 to 22 ms. Two `own` values in the probe file were set with a `sed` substitution, and each match was confirmed with `grep -c` (contract rule 9) |
| `git merge-tree --write-tree --name-only 7aca9744 8f2e6882` | It printed a tree and no conflict, so the base's newest commit merges clean |
