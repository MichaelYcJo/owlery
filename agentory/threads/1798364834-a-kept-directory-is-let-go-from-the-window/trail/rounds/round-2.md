# Review round 2: 1798364834-a-kept-directory-is-let-go-from-the-window

```aicd
target: 8d80b1d8fccc8cd4163b97195ad0722a98d28688, fixes 2040d9ffc..e1657a303
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both sentences of a merged work item's view (`apps/desktop/src/renderer/view/decisions.ts:104`, `apps/desktop/src/renderer/view/questions.ts:78`) are true in each state probe P4 ran.

- Behind the merge, and on another branch, the settle's plan holds no row. The sentence speaks of a step or a question "that still keeps a directory" and names the commit the dialog reads, so it promises no row there.
- Where the row has ended, the same condition covers it.
- Where the plan is blocked, the rows stand in it and their presses are off. The sentence names the place, and the dialog gives the reason.
- The settle the daemon starts for a release reads the tip of the release's branch and no worktree of a work item, so "no settle reads a mark made here" holds of it too. The text round 1 drafted said of every settle that it reads the main checkout, which was false of this one.

The class was followed to the body of a release's settle (`apps/desktop/src/daemon/release-settle.ts:110`). A checkout on the release's branch and behind it showed no row in P4, and one level with it showed both. "Level with the remote" is the wording `apps/desktop/src/daemon/release-close.ts:294` had, and `docs/architecture.md:664` with its Korean edition now says it of that sentence. `docs/design.md:498` and `docs/design.ko.md:498` say what the view says. The breaks of the three sentences were red.

```aicd
confirms: round-1#2
```
What holds: `docs/architecture.md:488` and `docs/architecture.ko.md:488` say what probe P5 gave again. A press from a client that was not told the number opened a second issue. The rule limits "opens no second one" to the next press in the window whose field holds the number. It says that the number is forgotten when the window loads again, as it does once its daemon ended (`apps/desktop/src/renderer/renderer.ts:880`). The sentence on a carry that waited behind the first still stands before it, and such a window is told the number, so the two agree. `git grep -n -i "opened twice\|two issues\|second issue" -- docs apps/desktop/src` prints no line that says otherwise. It is a sample, since another wording escapes it.

What matched: the four nits of round 1 are answered. The changelog's title says "most of what keeps", and its two new lines are true: P4 shows the first, and `apps/desktop/test/kept-row-act.test.ts:129` holds the second. `frame/design.md` holds no row of a `returned` decision, and R3 says what the build did to each of the four modules.

What matched: the two new shots, `night-watch-dark-merged.png` and `night-watch-light-merged.png`, differ from the ones before in the sentence under the step and in commit ids, compared by eye. The sentence reads whole in three lines, as the source has it. No other committed view draws a changed sentence.

What matched: the seams the diff touches. The fix changes the text of three sentences and no condition of when one is shown.

Cases that drive another program: none in `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-questions.test.ts`: values alone

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes. It stands `unverified` | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/gaps.md`, rows 1, 2 and 4 | the orchestrator, by the broad run |
| The screenshot run at `911fe5979` and the run on the real path, which the orchestrator took. This round read the closing row of the second and ran neither | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/gaps.md`, row 5 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, P4: the settle's plan with the main checkout behind the merge, level with it, on another branch, blocked, and after each row ended | exit 0. No row, two rows, no row, two rows under a block, one row, and the directory under what the settle removes |
| The same run, P5: a carry whose commit a hook refused, then a press from another client | The first answer named the issue, and the second press opened another: `issue create` ran twice |
| `agentic mutate apps/desktop/src/daemon/release-settle.ts --replace " and level with the remote," "," --replace " that still keeps its directory and that a person" " that a person" --tests '<scratch>/t.sh test/release-settle.test.ts'` | 2 mutants, 2 red, in the case that reads the body's paragraph on the presses |
| `agentic mutate` of `apps/desktop/src/renderer/view/decisions.ts` and of `apps/desktop/src/renderer/view/questions.ts`, each with `--replace ', which reads the commit the main checkout stands at.";' '.";'` and its view's test file | red and red, in the case of each file that pins the sentence |
