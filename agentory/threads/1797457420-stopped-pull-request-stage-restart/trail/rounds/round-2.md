# Review round 2: 1797457420-stopped-pull-request-stage-restart

```iadd
target: c22d46d17, fixes 58c9706f2..c22d46d17
```

This is a verifying round. The round before it left one `should` open and one nit, and fix pass 1 closed both (`58c9706f2`, docs and changelog, then the orchestrator's fold in `c22d46d17`). The fix diff holds no code: `docs/design.md`, `docs/design.ko.md`, `changelog.md`, `frame/design.md`, `frame/plan.md` and the round-1 record. So no unit is new, and no seam of code is touched. The round carried, and did not re-establish, the build's account of the code of phases 1 to 3, which round 1 reviewed and the fix diff does not touch.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: both editions now say twenty-four (`docs/design.md:576`, `docs/design.ko.md:576`), and `WORK_ITEMS` of `apps/desktop/test/screenshots-scene.ts` holds 24 entries at the target (`sed -n 81,128p apps/desktop/test/screenshots-scene.ts | grep -c 'title:'` printed 24). The enumeration of each edition now names the work item resting on the usage limit: `HELD` (`apps/desktop/test/screenshots-scene.ts:40`, `:118`, stored with no events and a chain that rests on the limit, whose view the `Start now` script of `apps/desktop/test/screenshots-held.ts:23-39` opens). The clause stands once in each edition (`grep -o` of the clause counted 1 in `docs/design.md` and 1 in `docs/design.ko.md`), and no other statement of the old count stands (`git grep -n -F 'twenty-three' -- docs apps/desktop/test apps/desktop/src` and the same for 스물세 and twenty-two printed no line about the scene's work items). The count of the enumeration is a sample of the scene by hand, as it was named in round 1; the count itself is the member of the list that the scene's own comment (`screenshots-scene.ts:73`) and the test's check (`apps/desktop/test/screenshots.test.ts`) keep.

```iadd
confirms: round-1#1
```
What holds: the frame's `## Rule changes` `to` texts. The four `to` lines in `frame/design.md:148-168` read twenty-four (스물네 개) and carry the `HELD` clause. Each equals the text now standing in its document at `docs/design.md:576` and `docs/design.ko.md:576`, once. The correction row at the foot of `frame/plan.md` *Judgments of the run* opens with the correction row's words, "Which frame statement this corrects:", names the statements it replaces and gives its grounds and its coordinate. So the frame is read as the row corrects it, and the build follows the corrected sentence.

What matched: the changelog nit of round 1. `changelog.md:5` now says the chain rests "saying that pull request #N carries the inspection at the cleared commit where the pull request stood, or that pull request #N is open where the press opened it". `apps/desktop/src/daemon/daemon-pull-request.ts:284` gives `pullRequestOpenSays(viewed.number)` where the stage opened the pull request and `pullRequestCarriesSays(viewed.number, step.at)` otherwise, and `apps/desktop/src/daemon/chain/says.ts:128-135` words them "Pull request #N is open." and "Pull request #N carries the inspection at <commit>." The sentence matches both.

What matched: whether what worked before still works and whether the change does what the issue asks. The fix diff changes no code, so the code answers of round 1 stand at this target, which differs from round 1's target in records and documents only. `git diff --stat 58c9706f2~1 c22d46d17` lists six files, none under `apps/`.

What matched: the seams the diff touches. The fix diff touches no code, so it breaks no seam and owes no break.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it grew by the mode's type and its docstring and still holds the chain's run loop.

One subject: `apps/desktop/src/renderer/index.html` it grew by the new control's element and its style rules and still holds the window's one page.

One subject: `apps/desktop/src/renderer/renderer.ts` it grew by the dispatch of the new control's two answers and still holds the root's dispatch of the daemon's messages.

One subject: `apps/desktop/test/screenshots-views.ts` it grew by the script of one view and a scroll before another view's press and still holds the scripts of the screenshot run's views.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, names no case to remove: `VIEWS` is read by `shots` in its own file (`apps/desktop/test/screenshots.ts:44`) and only its `export` keyword goes unimported, which the diff leaves as it stood.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `sed -n 81,128p apps/desktop/test/screenshots-scene.ts \| grep -c 'title:'` | 24, the count both editions now state |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` | named four files, judged under Confirmations as `One subject:` lines |
