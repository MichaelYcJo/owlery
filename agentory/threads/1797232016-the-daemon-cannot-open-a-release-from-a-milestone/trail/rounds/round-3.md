# Review round 3: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

```iadd
target: 6ab140c00, fixes e7b35d339..6ab140c00
```

This is a verifying round. It read `trail/rounds/round-2.md` first, then issue #919 through `gh issue view 919`, then the fix diff `e7b35d339..6ab140c00` and the code it calls. It reached its view of the code before it opened the frame, the closing memo, the changelog and the phase records. `agentory/parity.json` is not declared. `<scratch>` below is this round's scratch directory, outside the repository.

From round 2 this round carried coordinates only: where the dialog draws a release's row (`release-dialog.ts#showRelease`), where the daemon runs an opening's steps and broadcasts the lists (`daemon-releases.ts#run`), and which test file holds the continue (`release-dialog.test.ts`). Every verdict below was reached again at the target.

## Findings

### 1. The built-app case of the dialog waits 60 s for three states inside a case limit of 60 s, with no comment that says why, so none of the three waits can run out and name what it read

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/release-dialog.test.ts:97`, `apps/desktop/test/release-dialog.test.ts:117`, `apps/desktop/test/release-dialog.test.ts:135`, `apps/desktop/test/release-dialog.test.ts:75`
evidence: executed `node apps/desktop/scripts/limits.mjs` at the target, which printed `wait apps/desktop/test/release-dialog.test.ts:97 60_000`, `:117 60_000`, `:135 60_000` and `limit apps/desktop/test/release-dialog.test.ts:75 120_000`; executed `git blame -L 97,97 apps/desktop/test/release-dialog.test.ts`, which names 4d715433b; executed `git grep -n -e 60_000 -e "60 s" -- agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone`, which printed nothing; read `docs/testing.md:102`, `apps/desktop/scripts/state-bound.mjs`, `apps/desktop/vitest.config.mts:66`, `apps/desktop/test/built-app.ts:601`
regression: round-2#1
recurs: round-2#1
```

The unit is the built-app case "lists the milestone and its issues, plans the version, and opens the release at the press; …" (`release-dialog.test.ts:84-149`). Round 2's finding 1 named `release-dialog.test.ts:96-100`, which stood in this same case at round 2's target. So this finding is the third of the chain round-1#1, round-2#1, round-3#1. The `recurs:` line holds the reference alone, because `lib/fields.py` reads the line whole, so this sentence says it.

Why it matters: `docs/testing.md:102` says a wait for a state takes the bound of 30 s, or a longer one with a comment that says why. It sets the case limit at twice that bound, "so a wait that runs out names what it read before Vitest ends the case". The app layer's case limit is `CASE_MS`, 60 s (`vitest.config.mts:66`, `scripts/state-bound.mjs`), and this case names no limit of its own. Each of the three waits of 60 s starts some seconds after the case did, so Vitest ends the case before the wait can run out. A hang at the stop at the milestone, at the stop at the hand-over, or before the dialog closes then shows as the case's timeout. The wait's own message, which names what it waited for and the last value it read, never prints. No comment in the file, in the frame or in the phase records says why these waits take 60 s.

Where the defect came from: rows A1 and A9 of `frame/design.md` ask for "a case of the built app that presses through the dialog", and phase 4's *Verified by* cell in `frame/plan.md` names the file. Neither sets a bound. The fix pass's 4d715433b added the wait at `:97` with the 60 s that phase 4's effc8612b had given the waits now at `:117` and `:135`. So the defect came from copying a bound the build phase set without a reason.

The hook limit at `:75`, 120 s, is of the same class. `docs/testing.md:102` has a hook limit longer than the case limit name in a comment the measured time, or the bounds of the steps it encloses, and this one names neither. The waits at `:117` and `:135` and the limit at `:75` came from the build phase. The fix pass owes them with `:97`, as one class (contract rule 12). The list is whole for this file: `limits.mjs` lists each limit and each wait of the file. Other files of the suite also hold waits of 60 s, and this finding does not judge them.

This round's run at the target took 4.9 s for the case and 6.1 s for the file (see `## Probes`). The bound of 30 s stands far above that.

```ts
// release-dialog.test.ts:97, :117 and :135: each wait takes the bound for a state, `STATE_MS`, by naming no bound.
await app.until(`document.getElementById("release-releases").textContent.startsWith("Release 0.8.0, on release/v0.8.0: stopped at the milestone.")`, "the release listed stopped at the milestone");
await app.until(`document.getElementById("release-releases").textContent.startsWith("Release 0.8.0, on release/v0.8.0: stopped at the hand-over of the issues.")`, "the release listed stopped at the hand-over");
await app.until(`!document.getElementById("release-dialog").open`, "the dialog closed at the release's opening");

// release-dialog.test.ts:75: the hook's 120_000 either goes, so the hook takes the default, or stays with a comment above `beforeAll`
// that names the hook's measured time, or the bounds of the steps it encloses: the app's start and the waits that follow it.
```

```iadd
verdict: fixed ed20f8430
answer: The three waits at `:97`, `:117` and `:135` name no bound now, so each takes `STATE_MS`, 30 s, under the case limit of 60 s, and a wait that runs out names what it read before Vitest ends the case. The hook's `120_000` stays, with a comment above `beforeAll` naming its measured time and why: the hook starts the built app and registers the repository through the form, which took 1.4 s, and 2.9 s slowed, on 2026-12-15 (`OWLERY_CASE_TIMES`). Its limit stands above `STATE_MS`, the bound of each of its six waits for a state, so a wait that runs out names what it read before Vitest ends the hook; Vitest's default hook limit of 10 s would end the hook first. `node apps/desktop/scripts/limits.mjs` at ed20f8430 prints for this file `limit …release-dialog.test.ts:76 120_000`, `limit …:83 STOP_MS` and `wait …:122 ms: 1_000`, the last a bound whose running out is the case's result, as its comment says. It prints no wait of `60_000`. The class is whole for this file by that listing. Waits of 60 s in other files, and the uncommented `120_000` of the hooks of `records-dialog.test.ts`, `shared-github-dialog.test.ts`, `machine-dialog.test.ts` and `adoptions-dialog.test.ts`, stand outside this finding and were not changed. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop` at ed20f8430 passed (`Tests 1 passed (1)`), and so did its run with `OWLERY_TEST_SLOW=1`. The case took 6.8 s, and 8.1 s slowed, at a load near 150. `git grep -n -e 60_000 -e "60 s"` over the work item's records and this file prints only this finding's own lines of `round-3.md`.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a plan read before a release moved no longer stands in the dialog. A press cannot run it, and its answer is not taken once the release moved.

- **The drop.** `showRelease` compares the releases the daemon keeps with the ones it last drew, and drops the plan and asks again where they differ (`release-dialog.ts:72-77`).
- **Every move reaches the window as a change of those releases.** Each opening and each continue runs `daemon-releases.ts#run`. The run broadcasts the lists as it begins (`daemon-releases.ts:266-267`). It broadcasts them again after its last step, at a stop (`:277-278`) or once the release is open (`:282-283`). That covers the answer's (a) and (b). The broadcast reaches every client, so it covers (c). The next daemon lists the release stopped where the last list said it ran, so it covers (d).
- **An answer asked before the move.** `askPlan` takes the request's id when called (`:184-195`), so an answer asked before the move is let go, which is (e).
- **Every draw compares.** That includes the draw `takeRelease` makes after it took an answer (`:213-217`). So a plan answered while a draw of the lists waits behind a held press (`press.ts`) is dropped at its own draw.

The replaced mechanism, 922106099's `plan: null` in the click's `else` branch, handled three inputs:

1. The dialog holds another version. `planOf` reads no plan of it (`view/release.ts:148-150`).
2. The dialog holds no answer yet. Nothing is read.
3. The dialog holds a refused plan. The row now keeps the refusal's sentence until the next answer, as the version field's own re-ask does (`initRelease`). A refused plan never sends (`view/release.ts:97`), so nothing is run on it.

The fix covers a race, and its case opens the window: the stand-in holds the plan's read of the milestones until after the stop (`release-gh.ts#gate`). With the request's id taken again when the timer fires, the case failed at `release-dialog.test.ts:124` on `expected true to be undefined` (see `## Probes`). Executed and read.

What the case catches here depends on the machine's pace, and this round names that as no finding. It catches that mutant only where each `put` of its typing loop returns within `PLAN_WAIT_MS`, 150 ms, and the held answer reaches the window within the 1 s of its `within` (`release-dialog.test.ts:105-124`). On a slower run the same mutant can pass, and the case cannot fail falsely.

Finding 1 is a defect of the case the fix changed, in its bounds. It is not a defect of the close.

What matched: the fix diff keeps what issue #919 asks. A stopped opening is still continued from the dialog, and the continue runs the setup of a plan read after the release last moved. That is the first *Done when* item's opening, continued with the setup shown. Executed through the built-app case at the target.

What matched: what worked before still works. `view-release.test.ts` passed its 10 cases and the built-app case passed at the target. A press of "Continue" with another version typed still asks the plan of the release's own version and sends nothing (`release-dialog.test.ts:128-133`). Executed.

What matched: the tests hold the seams the fix diff touches. The fix diff narrowed the click's `else` branch to its ask, and with that ask removed the built-app case failed at `release-dialog.test.ts:132`. The fix diff changed when `askPlan` takes its request's id, and the case failed with the old timing restored. See `## Probes`. Executed.

Behaviour nobody asked for, judged to stand:

- The comparison reads the releases of every repository, so a move of another repository's release also drops the plan and asks it again. The plan reads `git ls-remote` and the milestones once more, and the press says "Wait until the dialog shows what the release takes." until the answer. Nothing is sent on a plan read before a move.
- Each opening and continue now asks the plan again as it begins, while it runs. After the dialog closes at `releaseOpened`, the ask the final broadcast scheduled is still sent (`askPlan`'s timer is not cleared at the close). These are reads, through the person's `git` and `gh`, of the kind the version field's typing already asks. `frame/design.md` *Grounding* keeps the writes to GitHub to a press, and these are no writes.

One subject: `apps/desktop/src/daemon/github.ts` is not changed by the fix diff, and still holds the person's `gh` for pull requests and the runner its siblings share, with three comment lines naming the calls of `milestones.ts`.

One subject: `apps/desktop/src/renderer/index.html` is not changed by the fix diff, and its growth is the markup and the styles of one more dialog of the one page the window draws.

One subject: `apps/desktop/src/renderer/renderer.ts` is not changed by the fix diff, and its growth wires one more dialog into the window's message table.

One subject: `apps/desktop/src/renderer/shared.ts` is not changed by the fix diff, and its growth is two fields of the state the window holds, `held.releases` and `held.releasesNotice`.

One subject: `apps/desktop/test/screenshots-views.ts` is not changed by the fix diff, and its growth is the import and the spread of `screenshots-release.ts` among the views of the screenshot run.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed were judged. The case the fix diff changed gave no line.

- The pair stands: `paired view-menus.test.ts:218 / view-menus.test.ts:229`. Each case pins its own entry's label, place and description, "Shared workflows…" and "Open a release…". So the two cases hold two facts.
- The export stands: `unreached export screenshots.ts:12 VIEWS`. `VIEWS` was exported at the base, and that file's own functions read it. This work added the member `release` and made no export.

The fix pass's claims of a red run through `agentic red`, of 8 of 8 mutants red, of a typecheck exiting 0, of 58 narrow files passing and of a slowed run passing were read as claims. This round reran one of the mutants, the survivor the close names, and none of the rest. A mutation score says the unit is tested, and not that it is safe.

## Nits

| What differs | Location |
|---|---|
| The correction row dated 2026-12-15 on the operation that opens a release says "\"Continue\" asks the version's plan first and sends its setup (`a4a57d877`)". At the target, where the release's version is typed, the plan is asked when the release last moved, and the first press of "Continue with this setup" sends. "Continue" asks first only where another version, or none, is typed. The rewritten `to` texts the row quotes hold at the target (`frame/design.md:113`, `:118`), and the settle copies those texts and not this clause. | `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/plan.md:90` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target are `unverified`. This round ran two test files and no broad gate. | the whole diff | the orchestrator, by its broad run |
| The screenshot run of the view `release`. The fix diff changes `release-dialog.ts` and `view/release.ts`, which the `screenshots` entry of `Check inputs` selects. | `apps/desktop/test/screenshots-release.ts`, `gaps.md` *Not verified* | the orchestrator |
| A1 and A5 on the real path: an opening on a repository on GitHub, and the framer and the crafter of its version's work item. | `frame/questions.md` Q4, `gaps.md` *Not verified* | the owner, after the merge by Q4's default |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts test/view-release.test.ts`, in `apps/desktop` at the target | `Test Files 2 passed (2)`, `Tests 11 passed (11)`, exit 0; the built-app case took 4946 ms, its file 6115 ms |
| Break 1: the `askPlan();` of the click's `else` branch (`release-dialog.ts:99`) removed through the `Edit` tool, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop`, then restored | `Tests 1 failed (1)`, exit 1, at `release-dialog.test.ts:132`: "the window never showed the plan of the release's version in its row again" |
| Mutant: `askPlan` takes its request's id when its timer fires (the `const requestId = request(); planRequest = requestId;` moved into the timer, after its empty-version return), through the `Edit` tool, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop`, then restored | `Tests 1 failed (1)`, exit 1, `AssertionError: expected true to be undefined` at `release-dialog.test.ts:124` |
| `node build.mjs`, in `apps/desktop` after the last restore, so `dist/` holds the target's code | exit 0 |
| `git status --porcelain`, in `<root>` after the restores | printed nothing |
