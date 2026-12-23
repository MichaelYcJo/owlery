# Review round 1: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: 876dd9a06 against origin/release/next
```

## Findings

### 1. In a low window the head of a workflow file jumps back to its top at each redraw, and the menu that holds the keyboard goes out of sight

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/files-view.ts:205`, `apps/desktop/src/renderer/files-view.ts:259`, `apps/desktop/src/renderer/index.html:733`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts` (case A, in `## Probes`); read `apps/desktop/src/renderer/files-view.ts:253`
```

Why it matters: this work makes the head of such a file a scroller of its own (`index.html:733`). `drawHeadAgain` puts a new `header` element in the page, whose scroll starts at 0. `keepingKeyboard` gives the keyboard back with `preventScroll: true`, so nothing brings the focused menu back in sight.

In the probe, at a window of 1440 by 500, the head stood scrolled by 49 px with the keyboard on the menu of the inspector module. One empty commit of the branch set the scroll to 0 and left that menu, still focused, outside what the head shows. The head is drawn again at each read of the file that finds its text unchanged: after a save, a move of the branch's head, a pane's change of state and "Refresh". A person who works in a small window loses their place at each of them. At 1440 by 640 and 1440 by 900 the head did not scroll, so the jump did not show. `trail/phases/phase-4.md` measured a scrolled head at 1100 by 700 and 900 by 600 with a refusal of three lines.

The fix keeps the scroll where the head drawn anew is of the same file. It changes no other decision of the function. A case of it belongs in `apps/desktop/test/workflow-edit.test.ts`, beside the case that measures the low window.

```ts
/** Runs `draw`, which draws the file or its head anew. A head of the same file keeps its scroll, and the keyboard goes back to an element of the head that held it and stands in the new head, as a menu of the draft's choices does. */
function keepingKeyboard(draw: () => void): void {
  const holding = document.activeElement;
  const before = document.querySelector("#files .file-head");
  const path = before?.querySelector(".path")?.textContent;
  const top = before?.scrollTop ?? 0;
  draw();
  const after = document.querySelector("#files .file-head");
  if (after !== null && after !== before && after.querySelector(".path")?.textContent === path) after.scrollTop = top;
  if (holding instanceof HTMLElement && holding !== document.activeElement && holding.closest("#files .file-head") !== null) holding.focus({ preventScroll: true });
}
```

```aicd
verdict: fixed 126a82656
answer: Written in other words than the paste-ready fix, in `d147ed4f2`, `8254c5a2a` and `126a82656`: `keepingKeyboard` keeps the scroll of a head drawn again and that of the titles in it, which scroll on their own, and gives the menu that holds the keyboard back the place it had in the head's sight, so a line that comes above it, as where the file differs, does not push it out, which the scroll alone would let happen. It compares no paths, since another file's head is drawn first while the file is read and holds nothing to scroll. The case "keeps, in a low window, the head's scroll" at 1440 by 420 holds an empty commit with the keyboard on the menu, one with the keyboard elsewhere, a commit that changes the file, and another file at its top. Each of the three lines that set a scroll, taken out alone, turns it red; the first of them survived until `126a82656` added the commit with the keyboard elsewhere.
location: `apps/desktop/src/renderer/files-view.ts`, `apps/desktop/test/workflow-edit.test.ts`
```

### 2. The keyboard on a fact's "Open file" is lost at each list the daemon sends

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/work-item-view.ts:166`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts` (case B, in `## Probes`); read `apps/desktop/src/renderer/work-item-view.ts:198`
```

Why it matters: S28 makes this button a way into the editor, and `docs/design.md` gives it a focus ring. `showView` replaces every row of the fact list each time it runs, which includes each `inbox` drawn while the view is on screen. In the probe the keyboard stood on "Open agentory/workflows/team.json in the Files tab", and after one commit of the branch it stood on the page's body. While agents work the lists arrive often, so a person who uses the keyboard alone can lose the button between reaching it and pressing it.

The same function already keeps the keyboard on a place of the approval line through that redraw (`work-item-view.ts:198`). The issue's address in the fact list, which stood before this work, loses the keyboard the same way, and the fix covers both. The "Open file" buttons of the changed files stand in another list, `viewDetail`, which is replaced the same way and which this snippet leaves.

```ts
  // Before `viewFactList.replaceChildren(`: the list is drawn anew at each list of the daemon, and the keyboard stays on the button it stood on.
  const factHeld = document.activeElement instanceof HTMLButtonElement && viewFactList.contains(document.activeElement) ? document.activeElement.title : undefined;
  // After it:
  if (factHeld !== undefined) [...viewFactList.querySelectorAll("button")].find((button) => button.title === factHeld)?.focus({ preventScroll: true });
```

```aicd
verdict: fixed d147ed4f2
answer: As the paste-ready fix writes it: the button of the fact list with the same title gets the keyboard back after the list is drawn anew, the issue's address among them. The case "keeps the keyboard on a fact's "Open file" through the lists the daemon sends" is red with the line taken out of effect. "Open file" of a changed file, in the list `viewDetail`, stood before this work and still loses the keyboard at each list.
location: `apps/desktop/src/renderer/work-item-view.ts`, `apps/desktop/test/workflow-edit.test.ts`
```

### 3. No case holds that the keyboard stays on a menu when the file is drawn anew, nor that a refused read waits for an open menu

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/files-view.ts:179`, `apps/desktop/src/renderer/files-view.ts:307`, `apps/desktop/test/workflow-edit.test.ts`
evidence: executed `agentic mutate apps/desktop/src/renderer/files-view.ts` with the two breaks of `## Probes`, against `test/workflow-edit.test.ts`: both survived
```

Why it matters: both lines are seams this work adds, and the build's mutation runs name neither. The cases hold the twin of each: the keyboard through `drawHeadAgain`, and the hold on a read that succeeds.

- With `keepingKeyboard` taken from around `drawFile`, `workflow-edit.test.ts` passes. The probe shows what a person then loses: after a commit that changes the open file, the keyboard went from the menu of the round's model to the page's body. With the line as built it stayed on the menu.
- With the hold taken from `takeReadRefused`, `workflow-edit.test.ts` passes too. A refused read draws a refusal in the file's place, so without the hold it takes an open menu from under the person's pointer.

The two cases belong in `apps/desktop/test/workflow-edit.test.ts`. The first is written with that file's own helpers:

```ts
  it("keeps the keyboard on a menu where a commit changes the file, which is then drawn anew", async () => {
    await open(TEAM);
    await app.until(`document.querySelector(${JSON.stringify(ROUND_MODEL)})`, "the menus drawn");
    await app.evaluate(`(() => { document.querySelector(${JSON.stringify(ROUND_MODEL)}).focus(); document.querySelector("#files .file-head").old = true; })()`);
    writeFileSync(join(item.worktree, TEAM), readFileSync(join(item.worktree, TEAM), "utf8").replace(/\n$/u, "\n\n"));
    git(item.worktree, "commit", "--quiet", "-am", "chore: end the file with an empty line");
    await app.until(`document.querySelector("#files .file-head").old !== true && document.querySelector(${JSON.stringify(ROUND_MODEL)})`, "the file drawn anew");
    expect(await app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(ROUND_MODEL)})`)).toBe(true);
  });
```

The second opens a menu in the form the case of S21 gives it, has the daemon refuse the read that "Refresh" or a commit asks for, and expects the menu open until it is closed and the refusal drawn after it. The case of S16 moves the worktree away, which makes such a refusal.

```aicd
verdict: fixed 126a82656
answer: Two cases of `workflow-edit.test.ts`: "keeps the keyboard on a menu where a commit changes the file, which is then drawn anew", red with `keepingKeyboard` taken from around `drawFile`, and "keeps an open menu where the daemon refuses a read of the file, and says the refusal in the file's place once the menu closed", red with `fileDraws.draw` taken from around `takeReadRefused`. The first waits for a new text and not for a new head, so a head drawn alone cannot stand in for it. `126a82656` has the second wait until the tree is listed again, without which the case after it failed once.
```

### 4. No case holds the workflow's names where the daemon was given no role bundle

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/inspection-state.ts:86`, `apps/desktop/test/inspection-state.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/inspection-state.ts` with the break of `## Probes`, against six test files: it survived
```

Why it matters: *Scope* item 7 and H6 have a work item carry the workflow its head chooses "whether or not its file reads", and null only where the choice does not read or git could not say. A daemon with no role bundle has a reader that gives null for every work item. Line 86 then reads the names from the head. With that arm giving null, no case of the six files that read this code fails, and the head of a file would say that Owlery cannot read which workflow the work item runs. The builder named this path as one without a case. The code keeps the promise as it stands.

The case stands beside the others of H6, with the reader that gives none:

```ts
  it("names the workflow the head chooses where the reader gives none, as in a daemon given no role bundle (H6 of #350)", async () => {
    const { item, repo } = clearedBranch();
    write(repo, "agentory/config.json", '{ "Workflow": "team" }\n');
    write(repo, "agentory/workflows/team.json", '{ "inspector": "checks" }');
    commitAll(repo, "chore: choose the workflow team");
    expect((await routeAt(item, head(repo), () => Promise.resolve(null))).workflow).toEqual({ name: "team", inspector: "checks" });
  });
```

```aicd
verdict: fixed d147ed4f2
answer: The case "names the workflow the head chooses and its module where the reader gives none, as in a daemon given no role bundle" stands beside the others of H6 in `inspection-state.test.ts`, and is red with the arm of `read === null` giving null. The code is unchanged.
```

## Confirmations

What matched: whether the change does what the issue asks. The refusal stands in the head with its key's line marked before a save, the three values are chosen from menus, and the head says which work items a save changes (`apps/desktop/src/renderer/workflow-edit.ts`, `apps/desktop/src/renderer/view/workflow-edit.ts`). The issue's last item asks that row 4 of `docs/roadmap.md` name the editor. The row of the milestone `workflows: a person's own, and shared` names it, where the owner moved the issue on 2026-12-12, and row 4 does not. The judgment that closes the issue states that reading.

What matched: whether what worked before still works. The composition's end moved into a function that the save and a choice share, with its body unchanged (`apps/desktop/src/renderer/diff-editor.ts:493`). A file that is no workflow file and no module file gets no reading (`apps/desktop/src/renderer/files-view.ts:199`).

What matched: whether the tests protect the change, but for findings 3 and 4. The build's records name a break for the other seams listed from the diff.

What matched: the person's text. A choice finds its place in the text as it stands when it is written, by whole names, the last of two of one name, and writes nothing where the text holds no JSON or the file takes no typing (`apps/desktop/src/renderer/diff-editor.ts:532`, `apps/desktop/src/renderer/view/json-places.ts:131`). In the probe a file with a byte order mark, `\r\n` line breaks and `model` twice in one stage was changed at the last of the two alone, and every other byte stayed. A read that arrives under an open menu is judged against the text the choice left, so a changed disk is said and the text stays.

What matched: the reading in the window and the loaders of the chain. The draft stands in the read of the commit that a stage's start uses, and the refusal is the loaders' own (`apps/desktop/src/daemon/workflow-choice.ts`, `workflowHeldAt`). The window parses the text for the menus and the mark alone, past the one byte order mark the loaders pass too.

One subject: `apps/desktop/src/renderer/index.html` it holds the page's markup and its style with no logic, as its entry in `scripts/file-sizes.mjs` states, and the 20 lines added are the style of this work's rows.

The two lines `case-candidates.mjs --new origin/release/next` prints name no case. `EditView` of `apps/desktop/test/screenshots-edit.ts` types what `editViews` returns, and `VIEWS` of `apps/desktop/test/screenshots.ts` is what the run's list of shots and the type `View` are made from. Both stood before this work, which adds one view to each, so both stand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the system's own menu on macOS stays open through an answer | `gaps.md` `## Not verified`, `apps/desktop/src/renderer/draws.ts:12` | the orchestrator's run before the preflight |
| Whether a person who stands on a menu should get the keyboard back once a session that held the work item ends. The probe shows the keyboard on the page's body from the moment the menus are disabled, and still there after they are enabled. S13 asks that they be disabled and says nothing of the keyboard. | `apps/desktop/src/renderer/workflow-edit.ts`, `fillMenu` | the orchestrator |
| Whether "runs its own copy" may stand for a work item whose branch chooses the workflow by its name and holds no file of it. S25 asks for a work item whose head chooses the name, and H6 does not say whether the file is held. | `apps/desktop/src/renderer/view/workflow-edit.ts`, `savesSays` | the orchestrator |
| Whether the file's place in the Files tab, 54 px wide at a window of 1100 px and 0 px at 900 px by the build's measure, gets an issue. It holds for every file and stood before this work. This round did not measure it. | `trail/phases/phase-4.md` | the orchestrator |
| The whole suite, the lint and the typecheck, labelled `unverified` by the build | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

`test_tmp_round.test.ts` held the setup of `workflow-edit.test.ts` and three cases, in a clone at the target, run in `apps/desktop` with `OWLERY_BACKGROUND=1`. Each `agentic mutate` below ran with `--cwd apps/desktop` and `node scripts/test-in-electron.mjs <the files named> --bail=1` as its tests.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts`, case A: the keyboard on the menu of the inspector module, scrolled in sight, then one empty commit, at three heights | At 1440 by 500 the head's scroll went from 49 px to 0 and the focused menu was out of sight. At 640 and 900 px the head had nothing to scroll. |
| The same run, case B: the keyboard on the round's model through a session that takes and leaves the work item, then on the fact's "Open file" through one commit | The keyboard stood on the body once the menu was disabled, and after it was enabled. It stood on the body after the commit. |
| The same run, case C: a commit that gives the file a byte order mark, `\r\n` line breaks and `model` twice in the first stage, with the keyboard on a menu, then a choice in that stage, saved | The keyboard stayed on its menu. The saved file was the committed one with the last of the two values changed and nothing else. |
| `agentic mutate apps/desktop/src/renderer/files-view.ts`: `keepingKeyboard` taken from around `drawFile`, against `test/workflow-edit.test.ts` | Survived. Case C, run against the same break, showed the keyboard on the body. |
| `agentic mutate apps/desktop/src/renderer/files-view.ts`: `fileDraws.draw` taken from around `takeReadRefused`, against `test/workflow-edit.test.ts` | Survived. |
| `agentic mutate apps/desktop/src/daemon/inspection-state.ts`: the arm of `read === null` in `workflowAtHead` gives null, against `inspection-state`, `daemon-creation-panes`, `daemon-reads-branches`, `daemon-inbox`, `daemon-repositories` and `workflow-choice` of `test/` | Survived. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/src/renderer/index.html` alone, 2097 lines from 2077. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Printed `EditView` and `VIEWS`, each `unreached export`. |
