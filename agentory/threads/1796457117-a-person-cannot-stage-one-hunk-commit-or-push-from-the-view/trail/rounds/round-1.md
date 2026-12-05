# Review round 1: 1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view

```iadd
target: 294efdbc65830c24bf750537921b0bf2f5a3503d against origin/release/v0.5.0
```

The round read the branch against `origin/release/v0.5.0`, whose tip is the merge base at the target (`4c2fe41b`), so the merge of the release branch at `bbbc7019` brings nothing into the diff. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records and the six committed shots at the target, and the new and changed code and cases whole. This is the first round, so no fact was carried from an earlier one. The implementer's account was read as claims, and each claim the record weighs is set against the code beside it.

Axes named for this change beyond the table: the index as a state three hands share (the person's shell, the agent, the view); what git applies to an entry that is no plain file (a submodule's link, a change of mode, a change of kind, a folder in a file's place); the keyboard's place across a redraw; how a refusal's text is drawn; and what the reloaded window shows after the daemon closes.

## Findings

### 1. A registered submodule's "Stage file" is refused as an unregistered repository, while its "Stage hunk" stages the moved commit

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/index-acts.ts:136-143`, `apps/desktop/test/index-acts.test.ts:139-154`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `apps/desktop` of the round's clone (Probes, row 1); read `apps/desktop/src/daemon/index-acts.ts:140-142`, `apps/desktop/src/daemon/diff-reads.ts:218-224`
```

Why it matters: `gaps.md` names this round to answer a hunk's act on a registered submodule. The probe answers it. git's diff of a submodule whose commit moved is one text hunk, `-Subproject commit <old>` and `+Subproject commit <new>`, so the tab draws both controls. "Stage hunk" applies it, and the index then holds the link at the new commit. "Stage file" is refused with "Nothing was staged: `sub` is a repository of its own inside the worktree, which Owlery does not stage." That sentence is false, because the hunk's control stages the same entry. The claim in `trail/phases/phase-1.md`, that a whole-file stage is refused because `git add` "would record a link to its commit", holds only for a repository no submodule registers. For a registered one, `git add` updates the link the index already holds, which is what the hunk did. Unstaging the file whole returns the old link (executed).

The class is every path where `index-acts.ts:141` reads a folder, built from what `lstat(...).isDirectory()` is true for: an unregistered repository, which the untracked list names as a folder (`diff-reads.ts:218-224`, the refusal the code meant); a registered submodule (executed above); and a folder that now stands where the index holds a file. In the last case the changes not staged list the file as deleted, and "Stage file" is refused with the same false sentence about a repository (read, not run). The snippet decides by what the index holds at the path, so each member gets its own act. The doc comment of `changeIndex` (`index-acts.ts:118-123`), the comment on `changeIndex` in `apps/desktop/src/shared/protocol.ts` and `changelog.md` say that "a repository inside the worktree" is refused. After the fix, each still holds of the repository no submodule registers, so the fix changes none of them.

```ts
  if (hunk === null) {
    const body = await sourceFile(place, { kind: ACT_SOURCE[act] }, path);
    if (body.kind === "gone") throw refused(`${SOURCE_WORDS[act]} no longer hold \`${path}\`.`);
    if (act === "unstage") return run(["reset", "--quiet", "--", path]);
    // What the index holds at the path, as `<mode> <object> <stage>\t<path>`: nothing for a repository inside the worktree that no submodule registers, a link (mode 160000) for a registered submodule, and a file's entry where a folder now stands in the file's place.
    const indexed = ((await gitRead(worktree, ["ls-files", "--stage", "-z", "--", path])) ?? "").split("\0").find((entry) => entry.slice(entry.indexOf("\t") + 1) === path);
    if ((await lstat(join(worktree, path)).catch(() => null))?.isDirectory() === true) {
      // `git add` of a repository no submodule registers would make it a link to that repository's commit.
      if (indexed === undefined) throw refused(`\`${path}\` is a repository of its own inside the worktree, which Owlery does not stage.`);
      // A folder stands where the index holds a file, which the changes not staged list as deleted: the removal is what is staged, and nothing of the folder.
      if (!indexed.startsWith("160000 ")) return run(["rm", "--cached", "--quiet", "--", path]);
    }
    // A registered submodule's link moves to the commit its folder holds, as its hunk's act moves it.
    return run(["add", "--all", "--", path]);
  }
```

The snippet's `gitRead` and `run` add `--literal-pathspecs`, as every call of the file does, and it assumes no other precondition. The case owed in `apps/desktop/test/index-acts.test.ts` makes a submodule with `git -c protocol.file.allow=always submodule add`, moves its commit, stages it whole and reads the link at the new commit. It also replaces a tracked file with a folder, stages the file whole and reads the removal alone in the index.

```iadd
verdict: fixed e918bbe0c
answer: Took the record's form, with `ls-files --stage` read inside the branch of a folder alone, so a path that is no folder runs no git more than before. A folder at which the index holds nothing is refused with the same sentence (the case at `apps/desktop/test/index-acts.test.ts:142-157`), a registered submodule's link is staged by `git add --all`, and a file's entry where a folder now stands is removed by `git rm --cached`. Two cases of `apps/desktop/test/index-acts.test.ts`, the submodule staged and unstaged whole and then its one hunk staged, and the folder in a tracked file's place, were seen red against the old code, each refused as "a repository of its own" (executed, `fix-1/red-1.txt` under the pass's scratch folder), and the file passed 9 of 9 after the fix (executed). `agentic mutate` over the refusal, the removal's branch, the removal turned into an add and the match of the path in git's list: 4 mutants, 4 red (executed). The fix also narrows each sentence that stated the refusal: the doc comment of `changeIndex`, the comment of `changeIndex` in `apps/desktop/src/shared/protocol.ts` and `changelog.md` name a repository that no submodule registers, and the changelog says what a registered submodule and a folder in a file's place stage. `gaps.md` loses its row of a hunk's act on a registered submodule, which this round's probe and the new case answer. `trail/phases/phase-1.md:26` says a whole-file stage of a repository inside the worktree is refused because `git add` would record a link to its commit; that holds now of a repository no submodule registers alone, and the phase record stays as it reads.
location: `apps/desktop/src/shared/protocol.ts`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/changelog.md`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md`
```

### 2. The commit bar and the tab's bar drop every pair of backticks from git's output, so a hook's line is not shown as git printed it

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/commit-bar.ts:35-40`, `apps/desktop/src/renderer/stage-controls.ts:83-86`, `apps/desktop/test/hand-git-view.test.ts`
evidence: read `apps/desktop/src/renderer/commit-bar.ts:37`, `apps/desktop/src/renderer/stage-controls.ts:85`, `apps/desktop/src/renderer/shared.ts:151-166`, `apps/desktop/src/renderer/view/inspection.ts:146-159`
```

Why it matters: acceptance rows 10 and 12 have the view show git's output "as git printed it", and `docs/design.md` *Components and their states*, the row of the commit bar, says git's output stands "with its lines as git printed them". `commit-bar.ts:37` draws every refusal through `withCode`, which `codeParts` cuts at each pair of backticks. Each pair becomes a `code` element, and the backticks are not shown. So a hook whose line reads ``unused variable: `x` `` reaches the person as "unused variable: x". The same happens to git's own words of a failed index act (`stage-controls.ts:85`). The daemon's own sentences mark paths with backticks and want `withCode`. git's output never opens with "Nothing was …:", and every sentence of the daemon's own does (`hand-commit.ts:15`, `hand-push.ts:17`, `index-acts.ts:30`, `daemon-hand-git.ts:49-52`), so the window can tell the two apart. The window's own `UNKNOWN_REQUEST_SAYS` and `NOT_ANSWERED_SAYS` hold no backticks and draw the same either way.

```ts
// apps/desktop/src/renderer/shared.ts, beside `withCode`
/** A refusal of the person's own git acts in a paragraph of `className`: the daemon's own sentence, which opens with what was not done, with its backticks drawn as code; and git's output otherwise, as git printed it, its backticks among it. */
export function refusalOf(className: string, text: string): HTMLElement {
  if (/^Nothing was (?:staged|unstaged|committed|pushed): /u.test(text)) return withCode(className, text, "p");
  const element = document.createElement("p");
  element.className = className;
  element.textContent = text;
  return element;
}

// apps/desktop/src/renderer/commit-bar.ts, `say`
  const said = refused ? refusalOf("hand-said hand-refused", text) : withCode("hand-said", text, "p");

// apps/desktop/src/renderer/stage-controls.ts, `indexSays`
  return refused?.workItemId === workItemId ? refusalOf("index-refused", refused.said) : null;
```

The case owed refuses a commit through a `pre-commit` hook that prints a line holding a pair of backticks, and reads the bar's text with them. That case can be a built-app case of `apps/desktop/test/hand-git-view.test.ts`, or a case of the renderer's words where `refusalOf` stands in a module that draws nothing.

```iadd
verdict: fixed e4233a6e0
answer: Took the record's test of the daemon's sentences, inlined into the two bodies rather than added to `apps/desktop/src/renderer/shared.ts` as `refusalOf`, because the frame holds no such unit and a new one waits for the fold (`skills/implement/fix-pass.md`). `commit-bar.ts#say` draws a refusal that does not open with "Nothing was committed: " or "Nothing was pushed: " as plain text, and `stage-controls.ts#indexSays` does the same for "Nothing was staged: " and "Nothing was unstaged: ". The tab's bar's `.index-refused` also takes `white-space: pre-wrap` in `apps/desktop/src/renderer/index.html`, as the commit bar's refusal has, so git's lines stand as git printed them there too. Two built-app cases of `apps/desktop/test/hand-git-view.test.ts`: a `pre-commit` hook that prints a line holding a pair of backticks refuses a commit, and a required clean filter that prints the same line refuses "Stage file"; each reads the line with its backticks. Both were seen red before the fix, reading the line with the backticks dropped (executed, `fix-1/red-app.txt`). `agentic mutate` (executed, `fix-1/mutate-view.txt`): every refusal drawn through `withCode` again in the commit bar is red, and in the tab's bar both the daemon's sentence drawn as plain text and git's output drawn through `withCode` are red. The case of row 17 for the commit waited for any refusal in the bar, which the hook's case now leaves standing before it; it now waits for the window's sentence itself.
location: `apps/desktop/src/renderer/index.html`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/changelog.md`
```

### 3. A control pressed by the keyboard loses the keyboard when its own answer redraws the tab

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/stage-controls.ts:44-49`, `apps/desktop/src/renderer/diff-view.ts:112`, `apps/desktop/src/renderer/commit-bar.ts:95`, `apps/desktop/src/renderer/commit-bar.ts:99-108`, `apps/desktop/test/hand-git-view.test.ts:64-72`
evidence: read `apps/desktop/src/renderer/diff-view.ts:102-112`, `apps/desktop/src/renderer/diff-view.ts:162-167`, `apps/desktop/src/renderer/stage-controls.ts:44-49`, `apps/desktop/src/renderer/commit-bar.ts:88-108`, `apps/desktop/test/hand-git-view.test.ts:64-72`, `apps/desktop/test/hand-git-view.test.ts:147-153`
```

Why it matters: acceptance row 2 makes every control work from the keyboard. A press of "Stage hunk", "Stage file", "Unstage …" or "Commit" is answered with a read of the tab's source again (`stage-controls.ts:69`, `commit-bar.ts:127`). `showChanges` then replaces the whole tab (`diff-view.ts:112`), and the pressed button with it. So the keyboard falls to the page. The person staging hunk after hunk from the keyboard walks Tab again from the top for each one: the chooser, "Refresh", the field, "Commit", "Push", then the files. The build saw this for the message field and keeps that field's place (`commit-bar.ts:95`, the case at `hand-git-view.test.ts:243-249`). It does not keep the place of a staging control or of "Commit" and "Push". Those buttons are also disabled while their act is on its way (`stage-controls.ts:47`, `commit-bar.ts:105`), and a focused button that becomes disabled loses the keyboard before any redraw. The built-app case cannot see the defect, because `tabTo` puts the keyboard back on the chooser before each walk (`hand-git-view.test.ts:66`).

The fix, in sentences, since the tab draws a file's hunks only once the file's place nears the screen (`diff-view.ts:237`). A press by the keyboard (`event.detail === 0`) on a staging control records the work item, the path and the control's place among the tab's staging controls in `stage-controls.ts`. The control made at that place in the next drawing of that work item's list takes the keyboard, and so does the same file's "Stage file" or the next file's where the pressed hunk left the source. In the commit bar, "Commit" and "Push" wait with `aria-disabled="true"` rather than `disabled`, so a pressed button keeps the keyboard. The press and ⌘↩ ignore a button that waits, and `commitBar` gives the keyboard back to whichever of the bar's elements held it. The snippet below is the bar's half.

```ts
// apps/desktop/src/renderer/commit-bar.ts
// in `made`, each button:
    each.addEventListener("click", () => {
      if (each.getAttribute("aria-disabled") !== "true") pressed(workItemId, act);
    });
// in `made`, the field's ⌘↩:
    if (buttons.commit.getAttribute("aria-disabled") !== "true") pressed(workItemId, "commit");
// in `commitBar`, in place of line 95:
  const holding = document.activeElement instanceof HTMLElement && bar.element.contains(document.activeElement) ? document.activeElement : null;
  if (holding !== null) queueMicrotask(() => holding.focus());
// in `pressed`, in place of `bar.buttons[act].disabled = true;`:
  bar.buttons[act].setAttribute("aria-disabled", "true");
// in `answered`, in place of `bar.buttons[sent.act].disabled = false;`:
  bar.buttons[sent.act].removeAttribute("aria-disabled");
```

`apps/desktop/src/renderer/index.html` then draws `#changes .commit-bar button[aria-disabled="true"]` in the disabled form `docs/design.md` gives a button, 45% of its strength. The cases owed press a staging control and "Commit" by the keyboard, and read `document.activeElement` after the answer without moving the keyboard first.

```iadd
verdict: fixed e4233a6e0
answer: Took the bar's half as the snippet gives it, and built the staging half on the control that holds the keyboard rather than on a press flagged as the keyboard's. A staging control waits with `aria-disabled` and ignores a press while it waits, so the pressed control keeps the keyboard until the tab draws again. `diff-view.ts#askList` reads the staging control that holds the keyboard as its file's path, its place among the file's controls and the files after and before it, in the shape `asked` already holds. `drawList` gives the keyboard to the same file's control, or to the next file's or the one before where the file left, or to the commit bar's field where no file is left, and `drawBody` gives it to the hunk at the same place, or to the file's last, while the keyboard still stands on the file's own control. A press of the pointer moves the keyboard the same way, since the window focuses a clicked button. The waiting buttons take 45% of their strength in `apps/desktop/src/renderer/index.html`, and both editions of `docs/design.md` *Components and their states* say where the keyboard goes, in the rows of the staging control and the commit bar. The replaced lines handled two things, each kept: `disabled = true` at a press, which kept a second press from sending, is now `aria-disabled` with the guard, held by the second ⌘↩ and Enter on "Commit" and the second Enter on a hunk below; and `commitBar`'s focus of the field, widened to every element of the bar, is held by the case that keeps the caret. Built-app cases of `apps/desktop/test/hand-git-view.test.ts`, each seen red before the fix that makes it pass or with that fix's one line removed (executed, `fix-1/red-app.txt` and the mutation files): the keyboard on the next file's control and then on the commit bar's field after the first case's keyboard stages, on two.txt's control after the keyboard unstage, on the hunk nearest the pressed one's place and then on the file before, left on the field where it moved while the file's lines were held back on the page's socket, left on the file's control while its lines were let go off screen and drawn again, and on "Commit" after its answer drew the tab again. `agentic mutate` over `commit-bar.ts`, `stage-controls.ts` and `diff-view.ts` (executed, `fix-1/mutate-view.txt`, `mutate-view-2.txt`, `mutate-view-3.txt`): the first batch left the guard of ⌘↩, both lines of the staging control's wait, the carry of the place across a second read, the clearing of the place in `drawList` and in `drawBody`, and the last hunk's place surviving, with three mutants timed out while the machine's turn was held. Each got a case in `583fd98f1`, or was removed: the carry, since no case could order a second read inside the tab's reading state, and the clearing in `drawList`, which nothing read once the carry was gone. The second batch ran the timed-out mutants and the survivors again with the new cases, and each was red but two: `askList`'s `keep !== null`, removed in `98b2ca8be` as equivalent, since every ask without `keep` follows a press elsewhere and no staging control then holds the keyboard; and `drawBody`'s check that the keyboard still stands on the file's control, which `98b2ca8be`'s case turns red in the third batch. The edge the carry covered is a row of `gaps.md` `## Not done`, for the orchestrator. `81dcd4d18` corrects `askList`'s doc comment to the change. The keyboard's ring on each control in every theme is `unverified`: no committed shot's view changes, since a button waits only while its act is on its way and no shot presses one, so the pass took no screenshot run; the orchestrator answers whether a shot is owed.
location: `apps/desktop/src/renderer/index.html`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/changelog.md`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md`
```

### 4. The frame's `## Rule changes` for `docs/design.md` and `docs/design.ko.md` state a file of two hunks the screenshot scene does not hold, and repeat a paragraph those files already hold

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:145`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:150`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:59`
evidence: executed `git grep -n -F 'a file of two hunks' -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/ docs/`; read `apps/desktop/test/screenshots-scene.ts:305-309`, `apps/desktop/test/screenshots-views.ts:332-355`, `docs/design.md:549`, `docs/design.ko.md:549`, the six shots under `screenshots/`
```

Why it matters: the settle adds each `to` of `## Rule changes` to the named section. Line 145 adds to `docs/design.md` *A pull request that changes the window carries its screenshots* that the view opens "with a file of two hunks, the controls of the file and of each hunk", and line 150 says the same in Korean. The scene's `BY_HAND` (`screenshots-scene.ts:305-309`) writes `avatars.ts` changed in one hunk and an untracked `avatar-cache.ts` of one hunk. The shots `night-watch-dark-staging.png` and `night-watch-light-staged.png` show two files of one hunk each. So the settled rule would state a scene the run does not take. The same section of both files already holds, from this pull request, the views "that work item's Changes tab on the changes not staged with the staging controls and the commit bar, and on the staged changes after one hunk was staged" (`docs/design.md:549`, `docs/design.ko.md:549`). The settle would therefore leave the fact twice in one section. The search printed line 145 alone, since line 150 words it in Korean. The search is a sample, and the round read `## Rule changes` and *Scope* item 11 whole for the fact in other words.

```text
In frame/design.md, ## Rule changes: remove the two entries whose `file:` is docs/design.md with
`section: A pull request that changes the window carries its screenshots`, and docs/design.ko.md with
`section: 창을 바꾸는 PR은 스크린샷을 싣습니다`; docs/design.md:549 and docs/design.ko.md:549 state the
views in this pull request.

In frame/design.md, Scope item 11, replace
  "taken by `pnpm --filter @owlery/desktop run screenshots` and committed under the work item's `screenshots/`, from the scene `## Rule changes` states."
with
  "taken by `pnpm --filter @owlery/desktop run screenshots` and committed under the work item's `screenshots/`, from the scene `docs/design.md` *A pull request that changes the window carries its screenshots* states in this pull request."
```

```iadd
verdict: fixed cbfa66de5
answer: Took the record's form: both entries of `## Rule changes` for `docs/design.md` and `docs/design.ko.md` are removed, and *Scope* item 11 names the section of `docs/design.md` that states the views in this pull request. The frame's policy row of that section (line 16) also sent the shots to `## Rule changes`, and now says that section states their views. `git grep -n -F 'a file of two hunks' -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/ docs/`, run again after the fix at `90843543d`, prints three lines of this record alone, this finding's heading, its `evidence:` line and its paragraph, which stand.
```

### 5. The frame's *Done when* items 4, 5 and 7 still name `daemon-hand-git.test.ts`'s cases `process` cases, which the fold's judgment says it changed

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:73`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:74`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:76`
evidence: executed `git grep -n -F '`process` case' -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/`; executed `head -1` of each new test file; read `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/plan.md:82`
```

Why it matters: claimed, in `frame/plan.md` *Judgments of the run* (line 82): "every place of the frame that called that file's cases `process` cases, or a case that starts a `Daemon` a `process` case, now says `pty`". Found: three places still do. *Done when* 4 (line 73) is shown "by the `process` cases of phases 1 and 2, one for each holder", and every case of a holder stands in `apps/desktop/test/daemon-hand-git.test.ts`, whose first line is `// layer: pty`. *Done when* 5 (line 74) names "acceptance row 13's `process` case", which commits "through the daemon's socket". *Done when* 7 (line 76) names "phase 2's `process` case through the daemon's socket". The search's other lines name cases of `index-acts.test.ts`, `hand-commit.test.ts` and `hand-push.test.ts`, whose first line is `// layer: process`, and stand. The orchestrator writes `pr.md`'s `Part of #63` from this section, and the inspector reads each item against its case. A reader who looks among the `process` files for the holders' cases or the cleared work item's case finds none there. They are in the `pty` file, whose runs take the launcher's turn (`docs/testing.md` *The runs of a work item*). The search is a sample, and the round read the section whole for "case that starts a `Daemon`" in other words.

```text
frame/design.md:73  "shown by the `process` cases of phases 1 and 2, one for each holder"
                 -> "shown by the `pty` cases of `apps/desktop/test/daemon-hand-git.test.ts` in phases 1 and 2, one for each holder"
frame/design.md:74  "acceptance row 13's `process` case commits by hand"
                 -> "acceptance row 13's `pty` case commits by hand"
frame/design.md:76  "shown by phase 2's `process` case through the daemon's socket"
                 -> "shown by phase 2's `pty` case through the daemon's socket"
```

```iadd
verdict: fixed cbfa66de5
answer: Took the record's form for lines 73, 74 and 76. `git grep -n -F '`process` case' -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/`, run again at `90843543d`, prints `frame/design.md` lines 70, 71 and 72 and rows 3 to 6 and 9 to 12 of its acceptance table (lines 95 to 98 and 101 to 104), each naming a case of `apps/desktop/test/index-acts.test.ts`, `apps/desktop/test/hand-commit.test.ts` or `apps/desktop/test/hand-push.test.ts`, whose first line is `// layer: process`; `frame/plan.md:82`, the dated judgment row that made the change; `trail/phases/phase-1.md:9`, the phase record, which stays as it reads; and this finding's own lines. Each stands.
```

### 6. The three row-17 cases of `daemon-hand-git.test.ts` hold nothing the dispatch's own cases do not

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-hand-git.test.ts:213-218`, `apps/desktop/test/daemon-hand-git.test.ts:367-371`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:109`
evidence: executed `grep -ln "does not know the request" apps/desktop/test/*.ts`; read `apps/desktop/test/daemon-handlers.test.ts:16-34`, `apps/desktop/test/daemon.test.ts:66`, `apps/desktop/test/daemon-hand-git.test.ts:213-218`, `apps/desktop/test/daemon-hand-git.test.ts:367-371`
```

Why it matters: each case hands `dispatch` an empty table, `{} as Handlers`, and reads the refusal of a type the table lacks. That holds for any type and for any build of this work. `trail/phases/phase-2.md` says so itself: "no build of this phase can turn them red". The group of `dispatch` already holds it: `apps/desktop/test/daemon-handlers.test.ts:16-34` refuses kinds the table lacks with the same sentence, and `apps/desktop/test/daemon.test.ts:66` refuses `noSuchRequest` through a daemon's socket. Acceptance row 17 is held, and can fail, in the window: `apps/desktop/test/hand-git-view.test.ts:187-197` and `:251-261` rename the request on the page's socket and read the bar's sentence. Three cases of a `pty` file that cannot fail add run time and a claim of coverage they do not give.

```text
Remove apps/desktop/test/daemon-hand-git.test.ts:213-218 and :367-371, and the import of `dispatch` and
`Handlers` the file then no longer uses. In frame/design.md row 17 (line 109), replace "A case of
`apps/desktop/test/daemon-hand-git.test.ts` and the built-app case." with "The cases of `dispatch` in
`apps/desktop/test/daemon-handlers.test.ts` and `apps/desktop/test/daemon.test.ts`, which refuse every
kind a table lacks, and the built-app cases of `apps/desktop/test/hand-git-view.test.ts`."
```

```iadd
verdict: fixed cbfa66de5
answer: Took the record's form: the three cases are gone from `apps/desktop/test/daemon-hand-git.test.ts`, with the imports of `dispatch`, `Handlers` and `ClientMessage` that they alone used, and row 17's cell names the cases of `dispatch` and the built-app cases. That file and `apps/desktop/test/daemon-handlers.test.ts` passed after the removal, 15 cases (executed, `fix-1/pty-6.txt`). `grep -ln "does not know the request" test/*.ts`, run again in `apps/desktop` at `90843543d`, prints `archive-earlier-daemon.test.ts`, `daemon-handlers.test.ts`, `daemon-role-sessions.test.ts`, `daemon.test.ts`, `daemon-restart.test.ts`, `view-issue-field.test.ts` and `view-connection.test.ts`, each the refusal of a request of its own subject, and no longer `daemon-hand-git.test.ts`. `trail/phases/phase-2.md:39` states the two cases of row 17 for the commit and the push, and stays as the phase record reads. The pass's narrow set: the list of `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 294efdbc HEAD -- apps docs` names at `98b2ca8be`, checked not empty (85 files), ran under the launcher's turn, 84 files passed and `role-session.test.ts` skipped its 6 cases, exit 0 (executed, `fix-1/set-run.txt`); `pnpm run typecheck` exit 0 (executed); `hand-git-view.test.ts` 11 of 11 at `98b2ca8be` (executed, `fix-1/green-app-4.txt`). The read of the range: at `98b2ca8be`, the pass's last fix commit, `agentic range agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view --from 294efdbc --out /private/tmp/claude-501/s/176091547912/scratchpad/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/fix-1/range.txt --fix-pass` printed `agentic range: 294efdbc65830c24bf750537921b0bf2f5a3503d..98b2ca8bef57a908a4fb233ae2a3650ff2f41a96`, `wrote: .../fix-1/range.txt, 1780 lines`, `bytes: 368847 in the file, 360674 in its hunks, 7963 in its records`, `bound: 40 lines, printed hunks cut at it: 6`, and `not printed whole:` for `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`, each `since --fix-pass prints it by its hunks`. The read reached line 1780, the file's last. Of lines 1620 to 1744, the hunks of `docs/design.ko.md` and `docs/design.md`, which print up to 40 rows of *Components and their states* around the two changed rows, the read took each context row's first 400 characters, by `sed -n '1629,1747p' range.txt | cut -c1-400`, and the changed lines by `sed -n '1620,1744p' range.txt | grep -n "^[-+@]\|^==>\|^diff" | cut -c1-120`; in their place it read the changed rows whole at HEAD, `docs/design.md:478-479` and `docs/design.ko.md:478-479`. The read found one statement HEAD contradicted in a file the pass writes: `askList`'s doc comment tied the kept place to a read again. `81dcd4d18` corrects it, and `git show HEAD -- apps/desktop/src/renderer/diff-view.ts` printed that hunk after the commit; `90843543d` adds the row of `gaps.md` `## Not done`, and `git show 90843543d --format=` printed its hunk. The sample of the other places stating each fact the pass reworded or removed: `git grep -n -e "repository of its own" -e "repository inside the worktree" -- apps docs agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view`, `git grep -n -e "as git printed" -- apps/desktop/src docs/design.md agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view`, `git grep -n -e "greyed" -e "\.disabled" -- apps/desktop/src/renderer/commit-bar.ts apps/desktop/src/renderer/stage-controls.ts apps/desktop/src/renderer/diff-view.ts docs/design.md`, `git grep -n -F -e "a file of two hunks" -e "## Rule changes\` states" -- agentory docs`, and `git grep -n -e "row 17\|scenario 17\|row-17" -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view`. Statements the read leaves standing: `apps/desktop/src/daemon/diff-reads.ts:170`, `:217` and `:226` say how the untracked list names a repository inside the worktree, which holds; the title of the case at `apps/desktop/test/index-acts.test.ts:142` refuses a repository no submodule registers, which holds; `trail/phases/phase-1.md:26` and `:38` and `trail/phases/phase-2.md:39` are phase records and stay as they read; `frame/plan.md:75` cites row 17, which holds; "never greyed from the window's lists" in `commit-bar.ts` and `stage-controls.ts` and "greyed only while its own act is on its way" in `docs/design.md:478` hold of a button that waits with `aria-disabled` at 45% of its strength; every other line printed names another subject, as a bare store of a source, a worktree's own repository or a heavy run's repository, or stands in another work item's frame. The sample does not reach a sentence that states these facts in other words outside the files the range prints; that part stands for the next round.
```

## Confirmations

What holds, the rows of `gaps.md` `## Not verified` that name this round:

- A hunk's act on a registered submodule's path: executed (Probes, row 1). The hunk stages the moved commit, and the whole-file act is refused falsely, which is finding 1.
- A change of mode alone, and a path whose kind changed: executed (Probes, row 1). A change of mode alone reads as a `text` body with no hunk, so the tab offers the file's control alone. Staging it whole puts `100755` into the index, and unstaging it whole puts back `100644`. A file replaced by a link reads as one body of two hunks. The removal's hunk stages the deletion alone, and the link's hunk then stages the link, `120000`, with status `T`. Both hold as `trail/phases/phase-1.md` claims.
- Acceptance row 17's second half: read. `apps/desktop/src/renderer/view/connection.ts:68-96` arms a wait of `ANSWER_WAIT_MS` (10 s) for each request, but a creation, only against a daemon whose `ready` holds no `answersUnknown`. Its end goes through `apps/desktop/src/renderer/shared.ts:93-99` into the renderer's `error` handler. `apps/desktop/src/renderer/renderer.ts:637-638` gives the request to `stage-controls.ts#takeIndexRefusal` or `commit-bar.ts#takeHandRefusal`, which say `NOT_ANSWERED_SAYS` and let the button go (`commit-bar.ts:110-119`). A daemon of this build holds `answersUnknown`, so the window arms no wait against it and a hook of five minutes is not cut by the window.
- Acceptance row 16's last two sentences: read, and holding by another route than the row names. The row reads the read again on reconnect as `diff-view.ts#showChanges` asking where the work item's key moved. The window does not keep its page across a lost daemon: `apps/desktop/src/renderer/renderer.ts:718-721` reloads the page on the socket's close. The reloaded tab asks its list afresh (`diff-view.ts:102`), so it shows what git holds, and the typed message is gone with the page. An act whose window closed runs to its end: `daemon-hand-git.ts:169-177` queues the act on the worktree's turn with no tie to the socket. `daemon-clients.ts:348-350` hands the answer to `ws`, whose `send` on a closed socket does not throw.
- Acceptance row 7 for the commit under the chain, a headless session and a pane's stage: read. `daemon-hand-git.ts:129` reaches `takes`, whose `owedWaits("route", …)` (`:205`) is the call `changed` reaches at `:221` for staging. The `pty` cases at `apps/desktop/test/daemon-hand-git.test.ts:121-167` run that call under all five holders, and each refusal's `again` is the act's own ("Commit").

What matched, by the round's own reading and runs:

- The push never forces: read. `hand-push.ts:73` runs `git push <remote> <commit>:refs/heads/<branch>` with no option, and the refspec opens with a commit's hex, never `+`. A refspec on the command line puts aside any `remote.<name>.push`. `GIT_TERMINAL_PROMPT=0` is set there. The non-fast-forward cases (`apps/desktop/test/hand-push.test.ts:80`, `apps/desktop/test/daemon-hand-git.test.ts:273-290`) read the remote's branch unmoved, so a `+` added would turn them red. Executed: both files passed at the target.
- An ignored path is refused at staging, at the commit and at the push: executed. The five files below passed, and the probe's row 1 shows a tracked path inside an ignored folder (`secret/`) refused at a whole-file stage, at a hunk's stage and at the commit. The commit reads `git diff --cached --no-renames --diff-filter=d` against `git check-ignore --no-index` (`hand-commit.ts:58-64`). The push reads every commit since `changesFrom`'s merge base (`hand-push.ts:64-66`). A path added and then taken out on the branch is still refused (`hand-push.test.ts:98-107`).
- Each handover was compared word for word. H1's message and answer (`protocol.ts`), the button carrying `data-index-act` in the element carrying `data-path` and on the row carrying `data-hunk` (`stage-controls.ts:40`, `diff-view.ts:193`, `diff-editor.ts:66`). H2's messages and answers, git's error output before its standard output (`worktree-stands.ts` `settle`, `hand-push.ts:77`) cut at its end, the `textarea` with `data-commit-message` and the buttons with `data-hand-act`. H3's element with `data-way-back` after the push button (`commit-bar.ts:74`), with the sentence while the inspection reads `lapsed`. The element stands hidden while it does not, which H3 leaves open. All read, and the built-app cases that pass in the crafter's run read the same attributes.
- Each subject stands where *Scope* items 2 to 8 place it. `daemon.ts`, `daemon-handlers.ts`, `renderer.ts`, `diff-view.ts` and `diff-editor.ts` carry only wiring and the one call each that the `chosen` row gives them. That is read.
- The commit takes the login shell's `PATH` through `CommitBounds.env`, and no commit of Owlery's passes one (`worktree-stands.ts:136`, `daemon-hand-git.ts:130`). The `pty` case at `daemon-hand-git.test.ts:240-271` runs a `pre-commit` and a `pre-push` hook that find a program on that `PATH` alone. That is read and executed.
- The work item's own narrow files pass at the target: executed (Probes, row 2), 47 cases in 5 files.

One subject: `apps/desktop/src/daemon/daemon.ts` it is still the daemon's root that builds each subject and wires them, and this change adds one subject's field, its import and its construction, 13 lines, with no logic of the subject's own; at 981 lines it stands 19 under the limit, so the next subject's wiring is the one that will owe a cut.
One subject: `apps/desktop/src/renderer/index.html` it is still the window's page with its one stylesheet, and the 11 lines this change adds are the rules of the Changes tab's new forms beside that tab's other rules.
One subject: `apps/desktop/src/renderer/renderer.ts` it is still the window's entry that connects to the daemon and hands each message to its handler, and this change adds two imports, three entries of the table and one line of the `error` handler.
One subject: `apps/desktop/test/screenshots-views.ts` it is still the screenshot run's table of views and their leaves, and this change adds the views `staging` and `staged` and the leave of `staged`.

Prose outside the findings: the commit bar keeps one element per work item in `commit-bar.ts:27` for the window's life, and no case or rule reads its removal at an archive or a delete. The page reloads at each lost daemon, which bounds it, so this is no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The commit with the owner's own identity, hooks and signature, and the push to GitHub with their credentials | `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/questions.md` Q1 | the owner, as Q1 names |
| The built-app layer and the screenshot run at the target. The round ran no `app` file and no screenshot run, as its spawn prompt asked. The crafter's phase-2 scratch shows a whole `test:app` run with `hand-git-view.test.ts`'s commit case red, then a run of that file alone, 8 passed, after the fix of the commit bar. No later whole run of the `app` layer is recorded. | `apps/desktop/test/hand-git-view.test.ts`, `apps/desktop/test/screenshots.test.ts` | the orchestrator, in its runs on the real path and its broad run |
| The suite, the lint and the typecheck, labelled `unverified` | the repository | the orchestrator's broad gate |
| Whether the focus fix of finding 3 is drawn by the keyboard's ring in every theme | `docs/design.md` *Components and their states* | the fix pass's screenshot run, where it changes what the window draws |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, in `apps/desktop` of a `git clone --no-local` at the target under the round's scratch folder | 4 cases passed and printed what each act did. A registered submodule whose commit moved reads as one text hunk. "Stage hunk" moved the index's link to the new commit, and the whole-file stage was refused as "a repository of its own inside the worktree". The whole-file unstage put the old link back, and the hunk staged the link again with the submodule's worktree dirty. A change of mode alone read as a `text` body with no hunk, and staged whole to `100755` and unstaged whole to `100644`. A file replaced by a link read as two hunks, which staged the deletion and then the link (`120000`, status `T`). A tracked `secret/key.txt` under an ignored `secret/` was refused at a whole-file stage, at a hunk's stage and at the commit. The probe file stays under the round's scratch folder, and nothing it made is left outside it. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts test/index-acts.test.ts test/hand-commit.test.ts test/hand-push.test.ts test/view-hand-git.test.ts`, the list's file checked not empty (5 lines) first, in the same clone | waited 214 s for the machine's turn, then 5 files and 47 cases passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | named `apps/desktop/src/daemon/daemon.ts` (981, 968 at the merge base), `apps/desktop/src/renderer/index.html` (1614, 1603), `apps/desktop/src/renderer/renderer.ts` (803, 795) and `apps/desktop/test/screenshots-views.ts` (817, 780), exit 0 |
