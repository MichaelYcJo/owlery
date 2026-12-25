# Review round 2: 1798157571-a-repositorys-setup-is-seen-and-asked-about

```aicd
target: 389d903fb, fixes 153f14e43..389d903fb
```

The round reviews the fix pass over round 1: `bd005b954`, `facc2773e`, `fbb3ea3c1` and `c817a2cc3`, with the commit that closes round 1. From round 1 it carries where each path begins a setup and which modules hold the approval. It reached each verdict below again at the target.

## Findings

None. The four closes of round 1 hold, and the fixes brought no defect.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the form's question says that the approval is of the text and not of what the command runs from the worktree (`apps/desktop/src/renderer/view/setup-approval.ts:22`). The bullet of *Scope* in `frame/design.md` headed "What an approved command reads from the worktree" is true of it. The form's row in both editions of `docs/design.md`, and its two items of `## Rule changes`, state the same fact. `apps/desktop/test/view-setup-approval.test.ts:28` pins the question whole.

```aicd
confirms: round-1#2
```
What holds: each of the three sentences is true in the states the window shows it in.

- The form's question stands only for a command that is not the approved one. With the box ticked, the creation keeps the text before its setup begins, and each later setup runs that text until the file holds another (`apps/desktop/src/daemon/worktree-setup.ts:391`). With the box clear, the work is made and no command runs, whether the person approved no command of the repository or another one. The sentence names no button and no count, so it is also true under "Create 2 work items". "Run setup again" stands in the view after either result.
- The settings' sentence ties the run to the ticked box. It is true with the box ticked and approved and with the box clear. For a command that changed, its second sentence says that the command does not run until it is approved again.
- `APPROVAL_MOVED` is thrown where the file holds another command or none, before anything of the message is kept: `daemon-creation.ts:454` before a worktree is made, and `daemon-repositories.ts:170` before the switch and the store are written. "Nothing was approved" is true at both. A file that cannot be read gives its own error and not this sentence. After the refusal the form and the settings each ask the plan again, and show the command the file holds, or no box where it holds none.

The rows of `docs/design.md`, the paragraph of `docs/product.md`, their Korean editions, rows S6 and H4 of `frame/design.md` and the code comments the fix changed state these facts alike. The search of round 1's `evidence:` line printed the two constants and their pins alone.

```aicd
confirms: round-1#3
```
What holds: `setupOwn` stands in `trail/rounds/round-1.md` alone. *Operational impact* names `setupApproved` alone, and `gaps.md` `## Not done` names the issue's first *Done when* item and the second work item. What is left of this frame stands alone: *Scope* items 1 to 5, rows S1 to S8 and S13 to S15, H1 to H5, the `chosen` rows and phases 1 and 2 cite one another and no part that was taken out. The `to:` text of each of the 14 items of `## Rule changes` stands in its document, and no `from:` text still stands. No changed document and no comment of the change speaks of a command or patterns the person sets. What the cut left in the frame's grounds is the row of `## Nits`.

```aicd
confirms: round-1#4
```
What holds: `apps/desktop/test/repositories.test.ts` writes a setup marked `unapproved` with one store and reads it back whole with a new one. Each of the two replacements of round 1's `evidence:` line turns that file red, and the file passes as it is.

What matched: the change still does what the issue's second *Done when* item asks. The fixes changed no condition in the code, only sentences, comments, cases and records, read in `git diff 153f14e43..389d903fb`.

What matched: what worked before still works, since the only strings the fixes changed are `ASK_SAYS`, `COMMAND_SAYS` and `APPROVAL_MOVED`, and no code compares any of them.

What matched: the tests protect the fixes. The three strings are pinned whole, the third in `apps/desktop/test/daemon-setup-approval.test.ts` where the file is gone, and the store's mark by the break in `## Probes`. The fixes touch no other seam.

What matched: the two editions of `docs/design.md` and `docs/product.md` say one thing in each row and paragraph the work changed, read side by side.

What matched: the six new shots. `dialog` and `issues-picked`, in both modes, show the question whole under a clear box, with nothing cut, and the button in reach. `settings`, in both modes, shows the ticked box with its new sentence.

What matched: the case `apps/desktop/scripts/case-candidates.mjs --new origin/release/next` names as `unasserted`, `apps/desktop/test/setup-approval-window.test.ts:119`, stands. Each of its steps is a wait that throws where the window or the worktree does not reach the state, and one of them reads `APPROVAL_MOVED` by its constant.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` holds the panes, and the change adds the approval's read to the call that runs a setup again.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the change adds two boxes to dialogs that stand in it.

One subject: `apps/desktop/src/renderer/renderer.ts` routes the daemon's messages, and the change routes one more field and one refusal.

One subject: `apps/desktop/test/daemon-releases.test.ts` holds the releases over a running daemon, and the case added is a release's hand-overs under the approval.

One subject: `apps/desktop/test/menu-dialogs.test.ts` holds the menus' dialogs, and the change approves the command one case needs.

One subject: `apps/desktop/test/repositories.test.ts` holds the store of repositories, and the case the fix pass added is one more field the store reads back.

One subject: `apps/desktop/test/work-item-form.test.ts` holds the form in the built app, and the change ticks the box where a case needs the command to run.

## Nits

| What differs | Location |
|---|---|
| The grounds still hold the second part's decisions: the sentence on "Decision C5", and the three rows "against C5" and "against C6". `frame/plan.md` holds neither decision now, and the second work item has grounds of its own | `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/grounding.md:7`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/grounding.md:44` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the lint and the typecheck pass at the target. The round ran one test file | `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/worktree-setup.ts --replace '(value.unapproved === undefined \|\| value.unapproved === true)' 'value.unapproved === undefined' --replace ', ...(unapproved === true ? { unapproved } : {}) };' ' };' --tests 'node scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts' --cwd apps/desktop --timeout 400 --out <scratch>/mut1`, in the round's clone, `<scratch>` being the round's scratch directory | the file passes as it is; 2 mutants, 2 red, 0 survived |
| `python3 <scratch>/test_tmp_rule_changes.py <root>`, which looks for each item's `to:` and `from:` text of `frame/design.md` `## Rule changes` in the file it names | 14 items: each `to` stands, no `from` stands |
| `git grep -n -c setupOwn` | `trail/rounds/round-1.md` alone |
| `git grep -n -F 'it runs with your rights' -- apps/desktop docs README.md README.ko.md` | `apps/desktop/src/renderer/view/setup-approval.ts:22` and `:58`, and `apps/desktop/test/view-setup-approval.test.ts:28`, `:53` and `:56` |
| `node scripts/documents-check.mjs` | passed: 8 documents, each with its Korean twin |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | 7 files named, each a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | 1 line, `unasserted`, `apps/desktop/test/setup-approval-window.test.ts:119` |
