# Review round 1: 1796100369-the-approval-line-hides-a-handed-over-work-items-framer

```iadd
target: 7455e881 against release/v0.3.1
```

The round reviewed the work's own diff, `git diff origin/release/v0.3.1...HEAD`, whose merge base is `bd95f442`. It is the first round, so no fact was carried from an earlier one. It held the build to #558 *Done when*, the frame's scenarios S1 to S10 and its handover H1, and read the records a later step acts on at `7455e881`.

## Findings

### 1. The pull request carries no shot of the view `batch` in Register or Desk, though both themes draw the approval line in a form of their own

```iadd
severity: must
location: `agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots`, `agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/gaps.md:18`
evidence: read `docs/design.md:52`, `docs/design.md:539`, `agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/gaps.md:18`, `agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/frame/design.md:11`; executed `git ls-tree -r --name-only HEAD agentory/threads/ | grep -E 'screenshots/(desk|register)-'`, which lists `desk-*-build.png` and `register-*-build.png` under #552's work item, and `git ls-tree -r --name-only HEAD agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots`, which lists the two Night watch files alone
```

Why it matters: `docs/design.md:539` owes a shot of each view the work changed "in Night watch's dark and light appearances, and in each other theme that draws the changed part differently". The frame restates that clause in its *Grounding* row (`frame/design.md:11`), and S9 and *Scope* item 5 promise the shots of the view `batch`. The part this work changed is the approval line, which now holds a fourth place in that view. The row "The approval line" of *The themes* (`docs/design.md:52`) gives that line a form per theme. Night watch joins the places by rules. Register draws "a ruled block of one box for each place the line holds", and Desk joins them by short rules. So both other themes draw the changed part differently, and the clause owes their shots.

The builder claimed the opposite in `gaps.md:18`: "No other theme draws the approval line's places differently from Night watch for this change: the framer's place takes the form of the other places." The claim reads "differently" as differently from the theme's other places. The clause compares the themes with Night watch, and *The themes* states that those forms differ. The work item of #552 (`33f57033`), which also changed what the line holds, committed `desk-*-build.png` and `register-*-build.png` beside its Night watch shots. The pull request body takes its shots from `gaps.md` `## Not done`, so a reader of that body sees no Register or Desk line and has nothing to read against *Components and their states* there.

The real command stops at the view `tabs` on #560 before it reaches a second theme, so the shots come from the same probe that made the light shot of `batch` (`trail/phases/phase-1.md` *Runs*), run with the other themes asked:

```sh
# In apps/desktop, from the probe that takes the view `batch` alone, as phase 1 ran it.
OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_THEMES=register,desk node scripts/test-in-electron.mjs test/test_tmp_558_batch.test.ts
# Copy register-dark-batch.png, register-light-batch.png, desk-dark-batch.png and desk-light-batch.png
# into agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/.
```

`gaps.md` `## Not done`, in place of its list and its line 18:

```markdown
The shots of the view `batch`, which the work changed, in Night watch's two appearances and in Register's and Desk's, whose approval line takes a form of its own (`docs/design.md` *The themes*):

- ![The view of a handed-over work item before its frame starts, Night watch dark](../blob/<the commit that holds them>/agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/night-watch-dark-batch.png?raw=true)
- ![The view of a handed-over work item before its frame starts, Night watch light](../blob/<the commit that holds them>/agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/night-watch-light-batch.png?raw=true)
- ![The view of a handed-over work item before its frame starts, Register dark](../blob/<the commit that holds them>/agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/register-dark-batch.png?raw=true)
- ![The view of a handed-over work item before its frame starts, Register light](../blob/<the commit that holds them>/agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/register-light-batch.png?raw=true)
- ![The view of a handed-over work item before its frame starts, Desk dark](../blob/<the commit that holds them>/agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/desk-dark-batch.png?raw=true)
- ![The view of a handed-over work item before its frame starts, Desk light](../blob/<the commit that holds them>/agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots/desk-light-batch.png?raw=true)
```

`<the commit that holds them>` is the full hash of the fix pass's commit of the four new files. The two Night watch lines may keep `fef9c245fe2429bf5669279a351acc9960bd9646`, which holds those two.

```iadd
verdict: fixed d49fc716
answer: The finding holds: `docs/design.md:52` gives the approval line a form of its own in Register and in Desk, so `docs/design.md:539` owes their shots of the view `batch`. The fix pass took the round's fix. It copied phase 1's probe, whose one change from `apps/desktop/test/screenshots.test.ts` filters the shots to the view `batch`, to `apps/desktop/test/test_tmp_558_batch.test.ts`, and ran it once in `apps/desktop` with `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_THEMES=register,desk OWLERY_SCREENSHOT_DIR=<scratch>/fix-1/shots node scripts/test-in-electron.mjs test/test_tmp_558_batch.test.ts` (executed). The run printed `6 screenshots in <scratch>/fix-1/shots` and exited 1 at the probe's line 258, the count of `issue list` calls that only the skipped views make, as phase 1's probe did. The copy was then removed, and `git status --short` printed nothing. `6b2716b4` commits `register-dark-batch.png`, `register-light-batch.png`, `desk-dark-batch.png` and `desk-light-batch.png` under the work item's `screenshots/`. Read, each opened whole: in Register dark and light the approval line is a ruled block of four boxes, Framer "Not started" with an empty box first, then Crafter "2 commits" with a ticked box, Proofer "Not started" and Inspector "Not started", whose box holds the inspection's mark. In Desk dark and light the same four places stand in a row joined by short rules, Framer first with the mark of a place not started and "Not started", then Crafter "2 commits", Proofer and Inspector "Not started". Each theme draws the framer's place first and not started, as S9 asks, in the form *The themes* gives that theme's line. The black stage in the two light shots is the view's own, as the round read it in Night watch light. `d49fc716` rewrites `gaps.md` `## Not done` to the round's text, with the Register and Desk lines at `6b2716b456c2b67319a34d5a270006c443ca1dae` and the Night watch lines kept at `fef9c245`. The finding's `evidence:` command `git ls-tree -r --name-only HEAD agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer/screenshots` now prints the six files, the four new ones among them. The fixes change records and images alone: `node apps/desktop/scripts/tests-reading.mjs` over the paths `c84db5f6..d49fc716` changed printed no test file, so no suite run is owed, and no run on the real path covers a changed path. The read of the range, at `d49fc716`: `agentic range agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer --from 7455e881 --out <scratch>/fix-1/range.txt` printed `agentic range: 7455e88165edffcc91a5ad39a810a3a04be7b224..d49fc7166d01e4bf1a3bbeb81a66083395f10fda`, `wrote: <scratch>/fix-1/range.txt, 403 lines`, `bound: 40 lines, printed hunks cut at it: 0`, and a `not printed: ..., binary` line for each of the four shots. The fix pass read the file to its last line: the hunks of `gaps.md` and `trail/rounds/round-1.md`, and `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole. It found no statement HEAD contradicts, and the `frame/design.md` *Grounding* row on the screenshots clause already states the clause as the round reads it. The sample of other statements of the removed claim was `git grep -n -e 'No other theme' -e 'two appearances alone' -e 'draws the approval line.s places differently' -- agentory/threads/1796100369-the-approval-line-hides-a-handed-over-work-items-framer ':!*/trail/rounds/*'`, which printed nothing. The part that sample did not reach is the records' prose outside those words, which the fix pass read whole in the range file.
```

## Confirmations

What matched: H1, end to end, read word for word against the code. `inspection-state.ts:140` builds `roles` from the same `routeRows` read that gives the route, and returns it on each of the three returns past a declared routing (`inspection-state.ts:141`, `:144`, `:147`). It returns `roles: null` beside the null route where the worktree holds no directory for the branch or the head holds no declaring routing (`inspection-state.ts:137`). `daemon-reads.ts:270-271` takes it in the branch read with the route, and `daemon-reads.ts#ReadsSubject.routeOf` (`daemon-reads.ts:363-370`) sends `roles: null` with the null route where `routeAt` throws. `daemon-creation.ts:251` stores `roles: null` for a work item made with no branch before git is asked. `daemon-work-items.ts:545` sends `roles` only where a reading exists, and sends it whatever route is shown, so it stands through a waiting change of the route. `last-look.ts:157-171` keeps a list of named fields that holds no `roles`, and `summary.ts#changesSince` compares named fields. Executed: `test/daemon-route-work-item.test.ts` S1 and S6 cases passed. Read: `protocol-work-item.ts:201` makes the field optional, and `approval-line.ts:146` reads it as `workItem.roles ?? null`, so a window reads a daemon of an earlier build as no rows (S5). A window of an earlier build has no reader of the field, and nothing in `src/renderer` lists a work item's keys, so the added field changes nothing there (S10).

What matched: the line's order and notes for every route. `approval-line.ts:147` puts the framer before `ROUTE_PLACES` where `planning === "framer"`, and `ROLES` (`stages.ts:8`) orders the places framer, crafter, proofer, inspector. `approval-line.ts:154` puts "Your session" only on the crafter's place the records leave not started, and `placeStarted` (`approval-line.ts:168-169`) reads that place as not started, so `shared.ts#approvalSection` draws it as no button and `inspection.ts#hasBack` opens no sheet for it. The S2 to S5 and S7 cases cover whole, left, inspection, review, no route and a routing's direct, and the person's direct draws no line. A work item with no rows takes `ROUTE_PLACES` alone, as at the base. Executed: `node scripts/test-in-electron.mjs test/view-approval-line.test.ts test/view-summary.test.ts test/daemon-route-work-item.test.ts`, 76 cases passed.

What matched: the five field-list pins changed in `62309232`. Every line the commit adds or removes names `roles` and nothing else: `test/daemon-run.ts#WORK_ITEM_FIELDS`, the creation's `toEqual` and the look's key filter in `test/daemon-creation.test.ts`, `asLooked` in `test/daemon-inbox.test.ts`, the destructure in `test/daemon-reads-branches.test.ts` and the archived filter in `test/daemon-repositories.test.ts`. Executed: `git show 62309232`, and the four test files, 90 cases passed.

What matched: the closed S4 row of `gaps.md` `## Not verified`. The fold narrowed S4 to the view's cases (`frame/plan.md` *Alternatives considered*, the chosen row on the crafter's count), and those cases passed in this round's run. Read: the head run's `night-watch-dark-reviewed.png` and `night-watch-dark-inspection-only.png` in phase 1's scratch show Crafter "2 commits" and "1 commit", as S4's *Verifiable how* cell says.

What matched: the closed `tabs` row and the orchestrator's judgment that the work changes the view `batch` alone. Executed: `magick compare -fuzz 2%` of each of the 21 Night watch dark shots the head run wrote against the base run's file of the same name, in phase 1's scratch. Apart from commit hashes, ages and the worktree's temporary folder name, `batch` alone differs, in its approval line. `lapsed` differs by a line wrap of that folder name, and `questions` is identical. Read for the views past `tabs`: `tabs` and `rename` open "Sort the history by date", whose branch holds no record, so its message carries no rows. The forms, `menu`, `route`, `settings`, `accounts`, `machine`, `app-settings`, `delete`, `narrowed` and `check-move` stand over the inbox, whose preview shows the shown work item. That work item's routing names the session twice, and its branch holds commits. No view past `tabs` draws the line of a work item whose routing names the framer. The light appearance and the other themes of the views before `tabs` were not compared, since no base shot of them stands, and the same reading covers them.

What matched: the two committed `batch` shots. Read: each shows the approval line Framer "Not started", Crafter "2 commits", Proofer "Not started" and Inspector "Not started". The black stage in the light shot is how that view drew in the light shot of #486's work item (`4750a1ca`), so it is not this work's.

What matched: file sizes by the owner's rule of 2026-12-01. Executed: `wc -l` at the base and at HEAD of each file the diff changes. No file grew past 800 lines. `apps/desktop/src/daemon/daemon.ts` stands at 834 at the base and at HEAD, and the work changes two of its lines and adds none. The largest file the work grew is `test/view-approval-line.test.ts`, from 430 to 496.

What matched: each `from:` sentence of `frame/design.md` `## Rule changes` stands once in `docs/` at HEAD, so the settle finds it. Executed: `git grep -c -F` on each of the ten sentences.

What matched: each case the diff adds holds a fact the frame states (S1 to S8). None repeats what its group already covered: the existing cases of the line build no message with `roles`, and the summary's cases pin no field the look leaves out. The phase record says S3's case was shown red by a mutation, and its table of mutations names no mutation that turned S3 red. Read: the S3 case fails under a mutant that takes any `Planning` answer as the framer's, so it can fail. This is a gap in the account and no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the whole suite and the typecheck at the head the inspection reads; this round ran only the narrow files above | `gaps.md` `## Not verified`, its first row | the orchestrator, by `skills/verify/orchestration.md` *The broad gate* |
| The real press of the screenshot command past the view `tabs`, which stops there at the base too | #560 | the orchestrator, whose judgment of 2026-12-01 this round read and found to hold |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view-approval-line.test.ts test/view-summary.test.ts test/daemon-route-work-item.test.ts` in `apps/desktop` | exit 0, 3 files, 76 cases passed |
| `node scripts/test-in-electron.mjs test/daemon-creation.test.ts test/daemon-inbox.test.ts test/daemon-reads-branches.test.ts test/daemon-repositories.test.ts` in `apps/desktop` | exit 0, 4 files, 90 cases passed |
| `magick compare -fuzz 2%` of each head shot against its base shot of phase 1's scratch, with an overlay of the differing pixels | only `batch` differs in its approval line, and every other difference is a hash, an age or the temporary folder's name |
