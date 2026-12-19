# Review round 1: 1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis

```aicd
target: bcbb9b730 against origin/release/v0.12.0
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `bcbb9b730`.

## Findings

No finding.

## Confirmations

What matched: the change does what issue #1601 asks. The page's `.path` rule (`apps/desktop/src/renderer/index.html:245`) still cuts a path to one line with an ellipsis, and the records dialog now undoes it for a file's path: `#records-files .path` sets `white-space: normal` and `overflow-wrap: anywhere` (`index.html:952`), the same two declarations #139 gave the settle dialog's paths (`index.html:968-969`). A path inside a sentence was the second way a path could leave the dialog, since `dialog .says` (`index.html:903`) sets no wrap and Chromium does not break a line at a slash. `#records-dialog .says { overflow-wrap: anywhere; }` (`index.html:937`) now reaches every sentence of the dialog, each file's sentence in `#records-files` among them, as `apps/desktop/src/renderer/records.ts:56-71` draws them. The dialog's other places that show a path already wrapped at the base: the refusals `#records-blocked` and `#records-error` through `dialog .refusal` (`index.html:901`), and the lists `#records-holds` and `#records-unread-list` through `dialog .named.whole li > span` (`index.html:926`). The committed shots `screenshots/night-watch-dark-records-earlier.png` and `screenshots/night-watch-light-records-earlier.png` show the wide record's sentence on five lines inside the dialog, with no ellipsis and nothing past its edge, which is the issue's *Done when* (read).

What matched: what worked before still works. The new rules only add wrapping, so a path or sentence that fits the dialog draws as before. The `pre` that holds a file's text keeps its own scrolling box (`index.html:951`, unchanged). The global `.path` rule is untouched, so the rows that cut a path to one line on purpose, such as a changed file's row, still do. The changed case of `apps/desktop/test/records-dialog.test.ts:158-217` keeps every assertion it held, and its commit's tree gains only the note it adds (`:217`) (read).

What matched: the tests protect the change. The case at `apps/desktop/test/records-dialog.test.ts:198-210` reads every `.path` of `#records-files`, every shown `.says` of the dialog, and the dialog itself against its box, and reads that a span wider than the dialog takes more than one line. The note's sentence covers the rule of `:937`, and the span the case draws covers the rule of `:952`. Each new read is a synchronous read of the page's layout, taken after `app.until` has seen the plan drawn (`:183`), so it stands on the drawn state and not on time (`skills/code-review/when-a-case-acts.md`). The screenshot view's wait at `apps/desktop/test/screenshots-records.ts:64` holds the same widths before its shot (read).

What matched: the diff touches no seam of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. It splits no module, and it removes, moves or narrows no assertion. `apps/desktop/test/screenshot-command.test.ts:118`, `:208` and `:218-220` widen the list of shots and the count by the new view. The view's wiring into `show` of `apps/desktop/test/screenshots-views.ts:342` is held by the typecheck, since `show` is typed as a record of every view in `VIEWS` (read).

What matched: the frame placed the view's subject in a module of its own, `apps/desktop/test/screenshots-records.ts` (*Scope* item 4), and the diff put all of the view's logic there. `apps/desktop/test/screenshots-views.ts` gains an import and three spreads, which is wiring (read).

What matched: `agentory/config.json` names `apps/desktop/test/screenshots-records.ts` in the `screenshots` entry of `Check inputs`, and no other file of the tree lists the screenshot run's modules (executed: `git grep -l screenshots-settle`).

One subject: `apps/desktop/src/renderer/index.html` is still the window's one page of markup and style with no logic, as its line in `EXCEPTIONS` of `scripts/file-sizes.mjs` says, and the change adds one rule and two declarations to the records dialog's rules.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the screenshot run's views and how each comes to the front, and the change adds only the four lines that wire in the new module, whose view stands apart in `apps/desktop/test/screenshots-records.ts`.

The line `unreached	export	apps/desktop/test/screenshots.ts:12	VIEWS` of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` stands. It names no case: `VIEWS` is read inside its own module by `shots` and by the type `View` that every view file imports, and the diff only adds `records-earlier` to its list.

## Nits

| What differs | Location |
|---|---|
| The section says that phase 1's commit that adds `changelog.md` carries the version move. The move stands in `427b716b9`, a commit before `d7d1dd7c4`, which adds `changelog.md`, as `trail/phases/phase-1.md` records. The squash merge joins the two, so no reader acts on the difference. | `agentory/threads/1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the whole suite, the repository-wide lint and the typecheck at the audited commit. The phase records claim only their narrow runs, and the label of the suite is `unverified`. | `agentory/threads/1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis/gaps.md` *Not verified* | the orchestrator |
| S5 on GitHub: the run of `.github/workflows/owlery-inspection.yml` on this work item's pull request clones the check from `release/v0.12.0` while no tag `v0.12.0` stands. | `agentory/threads/1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis/gaps.md` *Not verified* | the orchestrator, through `agentic pr-wait` |
| Whether the view `records-earlier` shows and leaves cleanly in a run that draws every theme (`OWLERY_SCREENSHOT_THEMES=all`), which registers and removes the same folder six times. Phase 3 ran Night watch's two appearances alone, and by reading the module creates the repository once and registers it again at each show (`apps/desktop/test/screenshots-records.ts:55`). The spawn prompt asked this round not to run `pnpm run screenshots`. | `apps/desktop/test/screenshots-records.ts:51-77` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | Exit 0. It named `apps/desktop/src/renderer/index.html` at 2013 lines, 2012 at the merge base, and `apps/desktop/test/screenshots-views.ts` at 922 lines, 918 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | Exit 0. It printed one line, `unreached	export	apps/desktop/test/screenshots.ts:12	VIEWS`. |
| `git grep -l screenshots-settle` over the tree's `.ts`, `.mjs`, `.json` and `.md` files outside `agentory/threads/` | It printed `agentory/config.json`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.ts`. No test checks that list against the modules. |
| `grep -c` of each `to` text of `frame/design.md` `## Rule changes` in `docs/architecture.md`, `docs/design.md` and `docs/design.ko.md` | Each printed 1. |

After this round nothing stays open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.
