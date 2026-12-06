# Review round 4: 1796457118-a-person-cannot-send-line-comments-as-one-message

```iadd
target: cdee0231, fixes f877a361..cdee0231
```

This round reads the range from round 3's target, `f877a361`, to `cdee0231`. The range holds round 3's record with its close block (`a34224b9`) and the orchestrator's commit `cdee0231`. That commit changes one sentence in each of `docs/design.md:478`, `docs/design.ko.md:478` and `changelog.md:5`, and adds row 106 to `frame/plan.md` *Judgments of the run*. The range holds no merge of the base (`git log --merges f877a361..HEAD` printed nothing), and it changes no path under `apps/` or `scripts/` (`git diff --name-only f877a361..cdee0231 -- apps scripts` printed nothing). The merge base with `origin/release/v0.5.0` is that branch's tip, `103c14d1`.

Round 3 closed none of its findings `fixed` or `rejected`, so this round owes no `confirms:`, `regression:` or `reopens:` line. Round 3's one finding is closed `deferred #958`, and it stays deferred there. This round does not write it up again.

Carried from round 3, not re-derived: the behaviour its probe showed (`round-3.md` *Probes*, part A). With line 104's control holding the keyboard, a scroll of 300 pixels and back kept the keyboard on the control. A scroll to the tab's end left the keyboard on `BODY`, and it stayed on `BODY` after the scroll back drew the control again. Re-derived here, by reading HEAD's code: why the code does that. `held` is set by a control's focus (`apps/desktop/src/renderer/diff-editor.ts:232-234`). A move of the keyboard to no element clears it in a microtask (`:246-248`). At the end of each editor update, `giveBack` focuses `controlAt(stop)` where `held` holds and the keyboard is on the page (`:253-254`). Where the update still draws the stop's line, `controlAt` finds the control and focuses it, after the queued clear has run, and the focus sets `held` again. Where the update no longer draws the line, `controlAt` returns `null`, nothing is focused, and `held` stays cleared, so a later update that draws the line again finds `held` false and takes nothing back.

The orchestrator's account was read as claims. Row 106 of `frame/plan.md` claims that round 3 opened no `must`, that its one finding stands at the third finding of the chain `round-1#5`, `round-2#2`, `round-3#1`, and that the three sentences now say the keyboard stays while the stop's line stays drawn. Round 3's one finding is a `should`. Round 2's finding 2 carries `recurs: round-1#5`, and round 3's finding 1 carries `recurs: round-2#2`. The three sentences say what the row says they say.

## Findings

This round opens no finding.

## Confirmations

What matched: the English row of a line's comment control (`docs/design.md:478`) says "The keyboard stays on the column while the editor draws its lines again, as long as the line of the column's stop stays among the lines it draws; a scroll that takes that line out leaves the keyboard on the page (#958)." This is true of HEAD's code, by the reading above, and it agrees with round 3's probe. The sentence claims nothing about the line drawn again, so it does not promise that the keyboard comes back. The rest of the row's keyboard sentences did not change in the range. Read: `docs/design.md:478`, `apps/desktop/src/renderer/diff-editor.ts:228-255`.

What matched: the Korean row (`docs/design.ko.md:478`) says the same thing. Its last sentence reads "편집기가 줄을 다시 그리는 동안에도 열이 멈추는 자리의 줄이 그려지는 줄 안에 있는 한 키보드는 열에 남고, 그 줄을 밖으로 내보내는 스크롤은 키보드를 페이지에 둡니다(#958)." It has the same condition, the stop's line among the lines drawn, and the same result, the page, as the English sentence. It also cites #958 in the same way. The rest of the row matches `f877a361` word for word (`git show f877a361:docs/design.ko.md`). Read.

What matched: the changelog fragment (`changelog.md:5`) says "The keyboard stays on the controls through a Shift stretch, and while the diff scrolls as long as the line of the column's stop stays drawn; a longer scroll leaves it on the page, which #958 changes." This states the same fact as the rows, and a release note drawn from it no longer promises that the keyboard stays through every scroll. Read.

What matched: no other statement in the docs or the records says that the keyboard stays through any scroll. The round searched HEAD with `git grep -n -i -E 'scroll'` and `git grep -n -E '스크롤'` over `docs` and the work item's directory outside `trail/rounds`. It also ran `git grep -n -i -E 'keyboard stays|stays on the (column|controls|gutter)|draws its lines again|keeps the keyboard on the (gutter|column)'` over `docs`, `agentory`, `apps/desktop/src`, `apps/desktop/test` and `apps/desktop/role-bundle`, and `git grep -n -E '키보드는 열에|열에 남|키보드를 열에'` over `docs` and `agentory`; executed. Apart from the three narrowed sentences, row 106 and round records, the searches printed the following. Rows of other components in `docs/design.md` and `docs/design.ko.md`, and the keyboard comments of other views' code and cases, are about other subjects. `trail/phases/phase-3.md:66` says the fourth case "reads the stop still on it", which is the stop of Tab and not the keyboard. The case's name and its comments (`apps/desktop/test/line-comments-view.test.ts:417`, `:438`, `:444`) also speak of the stop after a scroll, and of the keyboard during a walk with the arrows. Its assertion after the scroll reads `stops()`, the control that holds `tabindex="0"`, at `:442`. `frame/design.md` (H10, *Scope* item 10, acceptance row 1 and `## Rule changes`) and `gaps.md` say nothing of a scroll. A search on a fact's words is a sample, as contract rules 12 and 19 say. A statement of the fact in other words escapes it. The round also read H10, *Scope* item 10, acceptance row 1 and `## Rule changes` whole for that reason.

The comment over `giveBack` (`diff-editor.ts:252`) says the stop's control takes back the keyboard "once the update has ended and the editor has drawn the control again". Read against the code, "again" means the same update's drawing, and so the comment is true. The range did not change it, and #958's fix rewrites this unit.

What matched: round 3's close block reads correctly. `verdict: deferred #958` takes the `deferred <home>` shape `lib/fields.py` reads, and the check below accepted it. The `answer:` states the chain and the rule it was closed under. That rule is `CLAUDE.md` *Review*: from round 3, where an open finding stands at a chain's third finding, a fix pass takes the open `must` findings alone, and each open `should` gets a follow-up issue and is closed `deferred #<issue>`. Round 3 opened no `must`, so no fix pass ran. #958 is open. Its body names the scroll, the `giveBack` unit and the chain. In *Done when*, it asks that the window tell a scroll from a press on the page, for a built-app case that is red before the fix, and that the rows and the changelog say again that the keyboard stays while the diff scrolls (`gh issue view 958`; executed). The answer's account of the commit after the record matches `cdee0231`. Its claim that `chain_check.py` named the chain at `f877a361` was not re-run at that commit. The chain is read here from the `recurs:` lines of rounds 2 and 3.

What matched: row 106 of `frame/plan.md` has the table's six cells, as rows 99 to 105 do (an `awk` count of the cells over rows 99 to 106; executed). Its grounds name round 3's finding 1, and its source names `CLAUDE.md` *Review* and `apps/desktop/role-bundle/agents/orchestrator.md`. Read.

What matched: the changelog's "which #958 changes", the plan row's "until #958" and the rows' "(#958)" name the issue that holds the rest of the work. #958's *Done when* rewrites the same rows. If #958 closed in another way, the changelog's "which #958 changes" would say more than holds, but no reader of the fragment or the rows would act wrongly on it today. The round opens no finding on it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the daemon's run of a chain's steps; the range did not change it, so round 3's reading holds: this work's lines dispatch the step `comments` and add it to the steps a request's hold waits for.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the root that builds and wires the subjects; the range did not change it, so round 3's reading holds: the line comments' store and subject stand in its one constructor and one handler table.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page and its style; the range did not change it, so round 3's reading holds: this work adds the line comments' style in the Changes tab's block and no other subject.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's dispatch of the daemon's messages and the page's keys; the range did not change it, so round 3's reading holds: this work's lines route the comments' messages, a refusal and the comment key to `./line-comments`.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds the cases of the role bundle's texts; the range did not change it, so round 3's reading holds: this work's lines pin the row `comments` of *The loop*.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how the screenshot run brings each view to the front; the range did not change it, so round 3's reading holds: this work's views `comment` and `comments` stand beside #63's `staging` and `staged`.

This round leaves nothing open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Where Tab goes from the page once a scroll left the keyboard there. Round 3 left this row to the fix pass of its finding 1, and no fix pass ran, so the row goes with the finding | `apps/desktop/src/renderer/diff-editor.ts:253-254` | the work of #958 |
| Three comments on two files reach a real crafter in one prompt, and a real Claude Code pane's session runs the step `comments`; carried from round 3 | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/questions.md` Q1 | the owner |
| Whether a screen reader speaks a control of the gutter at `tabindex="-1"`; no round ran one; carried from round 3 | `apps/desktop/src/renderer/diff-editor.ts:143` | a person with a screen reader |
| A pane's terminal that takes the keyboard from a gutter control, against the update listener; carried from round 3 | `apps/desktop/src/renderer/diff-editor.ts:246-254` | the orchestrator, in its runs on the real path after the rounds |
| The screenshot run at this head. The range changed `docs/design.md`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, although the change is a sentence of a row and draws nothing. Round 3 left the run to the orchestrator too | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/screenshots/` | the orchestrator, in its runs on the real path after the rounds |
| The whole suite, the typecheck and the broad gate over this head, which the build labels `unverified` | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md` `## Not verified` | the orchestrator, at the head the inspection reads |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | It named six files, the same six round 3 judged, and exited 0. Each file is judged under `## Confirmations`. |
| `gh issue view 958 --json title,state,body` | The issue is open, with the body summarised under `## Confirmations`. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`, with this record in the worktree | It exited 0 and refused nothing in this record. It named the chain `round-1#5`, `round-2#2`, `round-3#1` at `round-3.md:15`, and it named no gate record and no inspection yet, which come after the rounds. It printed no notice at `frame/design.md` and no `File length` line. |
| The `git grep` searches named under `## Confirmations`, at HEAD | They printed the three narrowed sentences, row 106, round records and statements on other subjects, each read under `## Confirmations`. |
