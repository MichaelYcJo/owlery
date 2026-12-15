# Implementation Plan: an account's room shown at a glance (#73)

## Technical context

The tree as read at `cafde90f`.

- `apps/desktop/src/daemon/adapters/adapter.ts`, `apps/desktop/src/daemon/adapters/claude.ts` and `apps/desktop/src/daemon/adapters/fake.ts`: the features an adapter declares (G7) and the cost's `converted` mark (G5).
- `apps/desktop/src/daemon/accounts.ts`: the account store and `accounts.json` (G2).
- `apps/desktop/src/daemon/daemon-role-sessions.ts` and `apps/desktop/src/daemon/daemon-accounts.ts`: where a session's events reach the store, and where the accounts are sent with `refreshesUsage` (G3).
- `apps/desktop/src/shared/protocol-accounts.ts` and `apps/desktop/src/shared/protocol.ts`: the account and the `ready` and `accounts` messages (G2).
- `apps/desktop/src/renderer/view/accounts.ts` and `apps/desktop/src/renderer/accounts.ts`: the Accounts dialog's words and drawing (G1).
- `apps/desktop/src/renderer/shared.ts`, `apps/desktop/src/renderer/screens.ts` and `apps/desktop/src/renderer/renderer.ts`: what the window holds, the pane in front, and the handlers that draw at each message (G4).
- `apps/desktop/src/renderer/work-item-dialogs.ts`: the work item's account dialog (G8).
- `apps/desktop/src/renderer/index.html` *sidebar-foot* and `apps/desktop/src/renderer/themes.css`: the foot's controls and the page's style (G8).
- `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots-edit.ts` and `apps/desktop/test/screenshots-app.ts`: the run's views and scene (G9, G11), and `agentory/config.json` `Check inputs` (G10).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. The account in front follows the pane in front, then the work item, then the default | A pane in front under another account while the work item is set to a third: the meter shows the pane's, which is the session the person is typing into. | chosen: it is the order `docs/architecture.md` *Authentication of the Claude adapter* gives a session's account, which the issue asks the mark to follow. |
| 1b. The account in front is the work item's alone | A person typing in a pane under another account reads the work item's room and runs out in the pane they watch. | rejected |
| 1c. The account in front is always the default | A work item set to another account shows the room of an account it does not use. | rejected |
| 2. The meter shows the window with the largest share among those whose reset time has not passed | One window near its limit while another is low: the meter shows the near one, which is the one that stops a session. | chosen: a session stops at whichever window it reaches first, whichever model it names, so the fullest decides the room. Windows per model, such as `seven_day_opus`, count as any other. |
| 2b. The meter shows a fixed window, the five-hour one first | A turn has listed only the seven-day window in the recorded runs (`docs/architecture.md` *Reading usage limits*), so the meter would often be empty while a value stands. | rejected |
| 2c. The meter shows the mean of the windows | A window at its limit and one at 10% read as 55%, and the person starts work that stops at once. | rejected |
| 3. A press on an account opens the work item's account dialog with that account chosen | The person presses by mistake: the dialog opens and nothing is set until they save. | chosen: the daemon never chooses an account and only a person's setting does (`docs/architecture.md` *Authentication of the Claude adapter*); the dialog is where that setting is already made. Q1 offers the other ways. |
| 3b. A press sets the work item's account at once | A misplaced press moves the next stage of a running chain to another account, with no question and no word of it. | rejected |
| 3c. A press does nothing, and the panel only shows | The person who sees room on another account opens the work item's menu and its dialog by hand, which the panel stood beside. | rejected |
| 4. Setting a work item's account leaves its running panes and its running stage as they run | A pane keeps running under the account it was launched under, and its tab names that account. | chosen: a change of a pane's account ends its process and cuts a turn under way, and the pane's tab already offers it one pane at a time (G6). The dialog says so (*Scope* item 6). |
| 4b. The press also moves each running pane to the new account | Each turn under way is cut, a shell's pane is refused, and a pane whose conversations the new account does not keep is refused, so one press half-succeeds. | rejected |
| 5. The usage leaves the Accounts dialog for the panel | A person who read usage in the dialog finds it in the panel, which the dialog's neighbour in the sidebar's foot opens. | chosen: one place words each value, so the rules of S3 to S6 stand once. This replaces the dialog's structure; the premise for keeping it, that a person needs usage while managing logins, does not hold, since the panel's last item opens the dialog. Q3 offers keeping both. |
| 5b. The dialog keeps its usage lines beside the panel | The rule of an API key (S5) and of an adapter with no values (S6) must be kept in two renderings, and a dialog that misses one shows a stale number under a key. | rejected |
| 6. The daemon keeps per account whether the last turn's cost was billed to it, from the `result` event's `converted` | An account whose login moved from a key to a subscription shows no number until its next turn reports a converted cost. | chosen: the mark is the adapter's neutral word on the login (G5), names no vendor, and is read at every turn that already reaches the daemon. |
| 6b. Read how the login is billed from `claude auth status` | The field is the CLI's own and was not read from a real login, and it ties a feature of the window to one vendor's command. | rejected |
| 6c. Read an API key login from the absence of values | Values handed over under an earlier subscription login of the same folder keep showing as numbers under the key. | rejected |
| 7. A new feature `limits` (H1) says whether the adapter hands over values | None in the tree: both adapters declare it. | chosen: a later adapter that hands over values and cannot refresh, or the reverse, is told apart from the start. |
| 7b. Read `limit-refresh` as the word that the adapter hands over values | A later adapter whose sessions hand over values and which starts no refresh shows no meter. | rejected |
| 8. The panel takes the form of a menu over the meter | A long list of accounts scrolls inside the card. | chosen: a glance takes no modal dialog, and the form is one `docs/design.md` *Components and their states* already gives. |
| 8b. The panel is a dialog | Opening it covers the window and takes the keyboard, which a glance should not do. | rejected |
| 8c. A status bar of a meter for every window | `docs/design.md` *The patterns of the nearest products* lists it among what Owlery does not take, and the sidebar's foot has no room for several. | rejected |
| 9. What the meter and the panel say is `apps/desktop/src/renderer/view/usage.ts`, and their page is `apps/desktop/src/renderer/usage.ts` | None found. | chosen: each is a subject of its own (`docs/architecture.md` *Overall layout*), apart from the managing of logins. |
| 9b. Grow `apps/desktop/src/renderer/view/accounts.ts` and `apps/desktop/src/renderer/accounts.ts` | Two subjects in each file, and the Accounts dialog's module draws a control that stands outside it. | rejected |
| 10. The view `usage` stands in a new file `apps/desktop/test/screenshots-usage.ts` | None found. | chosen: `apps/desktop/test/screenshots-views.ts` holds 978 lines (G9) and #919 adds a view to it. |
| 10b. The view stands in `apps/desktop/test/screenshots-views.ts` | The file passes 1,000 lines, alone or with #919's view, and the bound's case fails. | rejected |
| 11. How often the meter and an open panel are drawn again, beyond each message that changes what they read and each change of what is in front | | left to the build: no other person, program or later phase reads the drawing between two messages; an age or a reset passed between them shows at the next drawing. |
| 12. Whether the scene's values include one whose reset time has passed | | left to the build: the scene is the screenshot run's alone, and the design's sentence on it counts two values whatever their times. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon tells the window whether its agent hands over usage values and which accounts run under an API key. *Scope* items 1 and 2; H1, H2, H3, H4. | `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` for each file the listing of `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the phase's paths, `test/accounts.test.ts`, `test/daemon-accounts.test.ts`, `test/claude-adapter.test.ts` and `test/fake-adapter.test.ts` among them; `pnpm run typecheck` in `apps/desktop`. Real path of S5's daemon part: a daemon-layer case drives a role session through the fake adapter reporting a cost not converted, and reads `keyed` true from the `accounts` message and from `accounts.json`. The run under a real API key login needs a login no machine of the run has: Q4. | `43b8581fc` |
| 2 | H1, H2, H4 | A meter in the sidebar's foot shows the room of the account in front, and its panel lists every account's windows, ages, refresh and what runs under it. *Scope* items 3 to 6; H5. | The same launcher for each file the listing names, `test/view-usage.test.ts` and `test/view-accounts.test.ts` among them, and an app-layer file whose case starts the built app on a daemon whose `accounts.json` holds values, brings a work item's pane to the front, opens the panel, presses an account and "Accounts…", and refreshes; `pnpm run typecheck`. Real path of S1, S2, S8 to S11 and S14: that app-layer case, the product's own entry point with the real daemon reading its run folder. | `59388c864` |
| 3 | H5 | The Accounts dialog keeps the logins alone, and its usage, its last refresh and "Refresh usage" stand only in the panel. *Scope* item 7. | The same launcher for each file the listing names, `test/theme-controls.test.ts` and `test/view-accounts.test.ts` among them; `pnpm run typecheck`. Real path of S13: `test/theme-controls.test.ts`, which starts the built app and reads the dialog's rows. |`220ae8403` |
| 4 | H5 | The pull request's screenshots of the meter and the panel in each theme and appearance. *Scope* item 8. | `pnpm run screenshots` in `apps/desktop`, which `Heavy commands` names, and `node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/file-sizes.test.ts`; the files under the work item's `screenshots/` read against `docs/design.md` *Components and their states*. Real path of S16: that run. | `2ed26eeea` |

## Overlap with the release

Read on 2026-12-14 from each item's branch on `origin`. #70, #811 and #135 held no frame then, so their meeting with this work is read when their frames are committed.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1228 | No file meets. It carries the release's version move. | #1228 | The item that carries the version move merges first; this work carries no version move. |
| #919 | Both add a view to `VIEWS` in `apps/desktop/test/screenshots.ts`, and both `change` the list of views in `docs/design.md` *A pull request that changes the window carries its screenshots* and its Korean edition. Both change `apps/desktop/src/shared/protocol.ts`, #919 with its messages and this work with `handsLimits` on `ready` and `accounts`. | whichever clears first | The `VIEWS` line takes both names at the merge, and the settle names two operations on one text and keeps what each adds. This work keeps its view out of `apps/desktop/test/screenshots-views.ts`, which #919 grows (G9). |
| #266 | Both change the row `#sidebar-foot` of `apps/desktop/src/renderer/index.html`: #266 adds a notice to its status line through `apps/desktop/src/renderer/sidebar.ts`, and this work adds the meter before the Accounts entry. Both `add` rows to `docs/design.md` *Components and their states* and change the list of views. | #73 | This work's diff is the smaller. The item that merges second takes the base and runs its screenshot run again on the sidebar's foot, where the status line's notice and the meter share the row's width. |
| #917 | Both may change `apps/desktop/src/daemon/daemon-role-sessions.ts`: #917 where a headless session starts when a place frees, this work where a turn's `result` reaches the account store. | whichever clears first | The two changes stand in different handlers of the file, so the later item's merge of the base is textual at most. |
| #1230, #147, #1242 | No file meets. #1230 reads `apps/desktop/src/renderer/renderer.ts` and changes it not; #147 and #1242 state rules of other sections of `docs/architecture.md`. | none needed | Nothing to integrate. |

## Operational impact

- The protocol gains optional fields (H2, H4), each read by a client of another build as its frame states. No message is removed.
- `accounts.json` gains `keyed` and `systemKeyed` (H3). A daemon of an earlier build reads the file and drops both when it writes it.
- No new dependency and no environment variable. This work carries no version move.
- The pull request carries the screenshots of phase 4, and `Closes #73` where each *Done when* item is met.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-15 | What did the orchestrator's reading of the frame against the issue at the spawn propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. *Done when* item 1, the control that stays in the window with its meter and share and the press that opens the panel, stands in phase 2; item 2, the panel's accounts, windows, reset times and the age of the values, with the account that handed none, in phase 2, and the Accounts dialog's part of it in phase 3; item 5, no number under an API key or an adapter that hands over none, read by the adapter's feature list, in phase 1 with its window side in phase 2; items 3 and 4 moved to #1096 on 2026-12-09. The questions Q1 to Q4 stand on their defaults. The branch took the base at the merge before this row, which holds #919 and #147. | `frame/design.md` *Scope*, *Data & interfaces*; `frame/plan.md` *Phases* and *Overlap with the release*; issue #73's *Done when*; the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*. |
| 2026-12-15 | Which frame statement this corrects: `trail/phases/phase-1.md` *A gap of the frame, filled*, its reading that the builders of phases 2 and 4 write the `## Rule changes` operations into `docs/` | The settle writes the operations of `frame/design.md` `## Rule changes` into the policy documents at the release, as release 0.6.1's settle did (#1195); #919 and #147 merged with no change under `docs/`. No phase writes an operation, each `from:` text stands once in its document until the settle, and a phase edits `docs/` only for a sentence its change makes false that carries no operation's `from:` (contract rule 19). Phase 2 reverted its edit of `docs/design.md` at `59388c864`. | the plugin's `skills/settle/SKILL.md`; `agentory/config.json`; release 0.6.1's settle pull request #1195. |
| 2026-12-15 | Who names `apps/desktop/test/screenshots-release.ts` in the `screenshots` entry of `Check inputs`? Fix pass 1 did, at `6e9e1e152`, on the orchestrator's spawn: #919 added that view file to the screenshot run without naming it there, and phase 4 of this work changed the same line to name its own view's file, so the line is fixed where it was already open. The change selects one more path for the screenshot run and changes no case. | `agentory/config.json` `Check inputs`; `gaps.md` *Not done*; CLAUDE.md *Work items across sessions and machines*, the rule on where a heavy check runs. |
