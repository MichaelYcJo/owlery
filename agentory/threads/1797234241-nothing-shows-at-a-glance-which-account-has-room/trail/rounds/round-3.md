# Review round 3: 1797234241-nothing-shows-at-a-glance-which-account-has-room

```iadd
target: 6e0cf24ad, fixes 36128dfcc..6e0cf24ad
```

This round verifies fix pass 2. It reviews the change from `36128dfcc` to `6e0cf24ad` against issue #73, the frame and rounds 1 and 2. The range holds no merge of the base. It changes `apps/desktop/src/renderer/usage.ts`, `apps/desktop/src/renderer/screens.ts`, `apps/desktop/test/usage-panel.test.ts` and the close block of round 2's record. Round 2's coordinates were carried: the hold on the window's draws (`press.ts`), the screen's `focusin` handler (`stage.ts:104-110`), the daemon's close of a pane (`stage.ts#dropClosed`), and the root's handlers in `renderer.ts`. Every verdict below was reached again at this target. The round ran round 2's probe of finding 1 again, written from its row of *Probes*, and a probe of a path the fix pass names in its close: a keyboard act that moves the pane in front while a press is held in the open panel. The fix pass's `agentic red` and `agentic mutate` claims were read as claims.

## Findings

The round found no defect in the fix range.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a move of the pane or the place in front now draws the meter at once, and only the open panel waits for the release (`apps/desktop/src/renderer/usage.ts:237-240`). Round 2's probe, written again, passed at `6e0cf24ad`: with the panes side by side, a press on the first pane's terminal put that pane in front, and the meter named Work while the button was down (executed, *Probes*).

The close's list of what the replaced line handled was read against the unit. The replaced line decided by two things: whether a press was held, and whether the panel was open. The close lists five kinds, (a) to (e), and each kind that the fix keeps or changes has a case:
- (a) no press and the panel closed: the case opening "shows the room of the account the pane in front names";
- (b) no press and the panel open: the first part of the case opening "follows at once a pane the person brings in front";
- (c) and (d) a press held over the daemon's close of the pane in front, with the panel open: the case opening "holds the drawing of the open panel while a press on it lasts". It now reads the meter during the press as well;
- (e) a press held and the panel closed: the second part of the case opening "follows at once".

The paths into the hook are `screens.ts#setFront` and `screens.ts#putInFront` (`apps/desktop/src/renderer/screens.ts:89-98`). `git grep -n frontMoved -- apps/desktop/src` lists no other call (executed).

The close says the branch of `drawUsage` that closes the panel at once is not reached from a move of the front. Read: that branch runs where `accountInFront` answers nothing or `usageMeter` answers null. That happens only where `held.accounts` is null, or where the answered account is not among the accounts the window holds (`apps/desktop/src/renderer/usage.ts:28-30`, `apps/desktop/src/renderer/view/usage.ts:76-83` and `:126-128`). A move of the front changes neither.

The close names two weak points of its own:
- **The red of the new case's keyboard part.** That part holds kind (b), which the fix keeps. The hook before the fix also drew at once where no press was held (`apps/desktop/src/renderer/press.ts:61-68`), so the part passes at the old code by its nature. Contract rule 15 takes a break of a unit the change adds as a case's red, and `usage.ts:239` is such a unit. Nothing else draws the open panel at a keyboard move of the front:
  - `git grep -n drawUsage` lists `renderer.ts:309`, `:350` and `:462`, and `usage.ts:238-239`;
  - a tab's keyboard act sends no message to the daemon. `work-item-view.ts` sends only at `:86`, `:276` and `:286`.

  So mutant 2 fails at the wait for "Work first in the open panel", as the close says.
- **The subject of `638cb49aa`.** It says the case of the daemon's close took a pane under Alpha's own account. At its parent `c6e696141`, that pane was chosen under Work from the pane button's menu, while Alpha took Home, so the subject is false of its parent. The subject misleads no reader of the records. Round 2's close block, which is the record of this change, says what the case now does: the third pane runs under System default. The commit's body says the same. The pull request's body is composed from the records, and its title is what the squash merge keeps. No later step acts on the subject of a commit, and it is no record of the work item, so it is neither a finding nor a nit.

What matched: the fix range does what round 2 and issue #73 ask. The meter shows the account of the pane brought to the front at once (S2, *Done when* item 1), also while a press is held, whoever made the move. Read in `apps/desktop/src/renderer/usage.ts:141-157` and `:234-240` and in `apps/desktop/src/renderer/screens.ts:80-98`. The two probe cases were executed.

What matched: what worked before still works. A press held in the open panel keeps its click when the front moves, because the panel's draw still goes through the hold. The round's probe pressed Work's block, moved the pane in front from the keyboard during the press, and read three things. Home's block stayed first in the panel, the pressed button still stood, and the release opened the account dialog with Work chosen (executed). `renderer.ts:309` and `:350` call `drawUsage` with no argument, so its default `withPanel = true` keeps the panel drawn on a `headless` message and in `drawLists`. The `ready` handler at `renderer.ts:462` does the same.

What matched: the seams the fix range touches were read, and the build's breaks of them were read as claims. One seam is `usage.ts#initUsage`'s hook against `screens.ts#frontMoved`. The close claims eight mutants of the hook and a break of `frontMoved();` in `setFront`, each red but mutant 7, which it names equivalent. The other seam is `drawUsage`'s new parameter against its callers in `renderer.ts`. Each caller passes no argument. A break that passed `false` at `renderer.ts:309` would leave the panel undrawn, as removing the call does, and round 2 ran that removal: the case opening "draws the open panel again at a `headless` message" failed. Reading settles both seams, so the round ran no break of its own.

What matched: each new test was read against its group. No earlier case moves the pane in front while the panel is open, so the keyboard part covers kind (b) alone. No other case presses a pane's terminal and reads the meter during the press. The meter's read in the case of the daemon's close covers kind (d), which no other case reaches. `case-candidates.mjs`, below, printed no `paired` line for these cases.

The policy clause of round 2's finding is `docs/architecture.md:653`, and the build now keeps it for the meter. The paragraph lists the usage panel among the parts whose draw waits for a release, and not the meter, whose draw sets the attributes of one button and replaces none. Its sentence "A draw the person's own act asks for ... is drawn at once" meets the panel in one case: a keyboard act moves the front while a press is held in the open panel. There the panel is drawn at the release. That is no finding. The paragraph's bold sentence, a click whose press and release fall on the same button does what that button does, is what the wait exists for. The meter, which says the account in front, is drawn at once in that case too (executed, the probe).

One subject: `apps/desktop/src/renderer/index.html` is not changed by the fix range. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` names it for the whole change, and round 1's line on it stands.

One subject: `apps/desktop/src/renderer/renderer.ts` is not changed by the fix range. The command names it for the whole change, and round 2's line on it stands: the file stays the root that wires each module of the window to the daemon's messages.

One subject: `apps/desktop/test/screenshots-views.ts` is not changed by the fix range. The command names it for the whole change, and round 1's line on it stands.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, the same as at rounds 1 and 2. The constant stands: `shots` in the same file reads it, and the change only added the view's name to it. The command printed no line for the cases the fix range adds or changes.

The round leaves nothing open. Next come the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck over the work item's tree, labelled `unverified` here. The round ran its probe file alone, and not `apps/desktop/test/usage-panel.test.ts`, whose cases the fix pass ran at this code. | the work item's tree at `6e0cf24ad` | the orchestrator, at its runs on the real path and then its broad run |

## Probes

| Command | Result |
|---|---|
| `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_meter_press.test.ts` in `apps/desktop` at `6e0cf24ad`. The probe starts the app with Work, the default, and Home, and makes Alpha with a pane under Work and a pane under Home, Home's in front. Case 1 opens the panel and sends a press, with no release, on Work's block. It then gives the first pane's tab the keyboard and sends Enter, waits for that pane in front, and reads the meter, the pressed button and the panel's first block. Then it releases. Case 2 is round 2's probe of finding 1, written again from its row: it puts the panes side by side and sends a press, with no release, on the first pane's terminal. It waits for that pane in front, reads the meter's title, then releases | exit 0, `Tests  2 passed (2)`. Case 1: during the press the meter named Work, the pressed button stood and Home's block stood first; the release opened the account dialog with Work chosen. Case 2: during the press the meter named Work. The run built `dist/` from the tree at `6e0cf24ad` before the file |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at the worktree's top | exit 0, names `index.html` 1853, `renderer.ts` 864 and `screenshots-views.ts` 998 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at the worktree's top | exit 0, one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` |

The probe file was removed after its run.
