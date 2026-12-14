# Phase 2: 1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft

## What this phase found

**The frame holds for this phase.** Each path, file and handover of `frame/design.md` and `frame/plan.md` that phase 2 builds on stood as written: `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/main/links.ts` and the window's `openLink`, the fields of H1 on `Repository` as phase 1 sent them, and the scene's `apps/desktop/test/fixtures/sample-gh/gh`. `frame/plan.md` *Judgments of the run* holds no correction row. No statement of `routing.md` or of a frame line HEAD contradicts. Judged against `frame/design.md` *Grounding* and `frame/plan.md` *Technical context*, read at the spawn.

**Left to the build.**

- *Alternatives considered* row 11, the words. The group's head is "Draft releases" with the number of rows as its count (`DRAFTS_HEAD` of `apps/desktop/src/renderer/view/drafts.ts`). A row's first line is the title, or the tag where GitHub gave none, and its age; its second line is the tag and the repository's name, so the tag stands where a title was empty too. A press says "Opens the draft on GitHub, where it is edited and published" to a pointer. The sentence of a failed read is "GitHub was last read for <repository> <age> ago, and the latest read failed: <the daemon's clause>." Both editions of `docs/design.md` hold them under the rows *A group's head* and *A row of a list of records*. Judged against `docs/design.md` *The voice of the window's words*: whole sentences, sentence case, no first person. Reader: the round, against the shots.
- Row 13, the shot. The group stands after twenty-two work items' groups, so the existing view `inbox` never shows it. I added a view of its own, `drafts`: it opens the inbox, waits for the three rows and scrolls the list to the group (`apps/desktop/test/screenshots-views.ts`, with a leave that scrolls it back). `apps/desktop/test/screenshots-views.ts` grew from 978 to 993 lines, under the limit of 1,000. The shots of the view `inbox` are drawn as before, since the group is out of sight there. Reader: the round, by the committed shots.
- Row 10 was phase 1's.

**Gaps of the frame filled.**

- The built-app case of D1, D2, D3, D5 and D7 needs a `gh` that answers the read by the repository it runs in, so that two repositories give two answers. The frame names none. `apps/desktop/test/chain-run.ts#ghStandIn` and `apps/desktop/test/github-stand-in.ts#githubStandIn` answer every folder alike, so `apps/desktop/test/draft-releases-view.test.ts` writes a stand-in of its own, `standIn(...)`, that reads one file of answers for each repository's folder name. Reader: the proofer.
- The daemon's `draftsFailure` is a clause that may open with `gh`. `view/words.ts#asSentence` would write "Gh". The window therefore puts the clause after its own words ("..., and the latest read failed: ") and adds a full stop where there is none. Where `draftsReadAt` is absent, the sentence leaves the time out. Reader: the proofer.
- The frame's *Scope* item 4 names no stylesheet. The page's styles stand in `apps/desktop/src/renderer/index.html`, which grew by ten lines to 1,762, past its guide of 800 (1,752 at the merge base): the rows `.draft` and the sentence `.draft-note`, at the place of `.list-empty`. Reader: the proofer, by `node scripts/file-sizes-notice.mjs --grew <base>`; the file still holds the page's one subject.
- The scene's stand-in answers `api graphql` (`apps/desktop/test/fixtures/sample-gh/gh`), so the check of `apps/desktop/test/screenshots.test.ts` that every call of `gh` came to it and was a read lists `api graphql ` among the reads. `apps/desktop/test/screenshot-command.test.ts` counts the added view in each appearance (414 shots of three themes). Reader: the proofer.
- A change that adds a view to the run adds it to the list of `docs/design.md` and `docs/design.ko.md` (*A pull request that changes the window carries its screenshots*), and a paragraph of the same sections says what the stand-in answers. Written in this phase, since `docs/design.md` *Principles* item 8 gives them to the pull request.

**Departures from the frame:** none beyond the gaps above. `apps/desktop/src/daemon/github.ts` stays at 804 lines, as phase 1 left it: this phase did not touch it.

**Mutation claims** (`agentic mutate`, each run after a commit, in `apps/desktop`; the command as typed, then the last line it printed).

```
agentic mutate src/renderer/view/drafts.ts --replace <12 pairs> --tests "node scripts/test-in-electron.mjs test/view-drafts.test.ts --bail 1"
agentic mutate: 12 mutants, 10 red, 2 SURVIVED, 0 with no verdict (12.0s)
```

One survivor was `a.at ?? 0` in place of `a.at ?? Number.NEGATIVE_INFINITY` in the order: it differs only for a time before 1970, which GitHub does not give, so no case holds it. The other was the sentence without its time where `draftsReadAt` is absent; a case was added, and that mutant then ran red:

```
agentic mutate src/renderer/view/drafts.ts --replace 'repository.draftsReadAt === undefined ? "" :' 'false ? "" :' --tests "node scripts/test-in-electron.mjs test/view-drafts.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (1.6s)
```

```
agentic mutate src/renderer/drafts.ts --replace <5 pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail 1"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (67.8s)
```

The survivor gave the row the class `line` beside `draft`: no case asserts that a row is no `.line`, and the shots show the rows as drawn, so the proofer reads it.

```
agentic mutate src/renderer/list.ts --replace <2 pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (68.3s)
```

```
agentic mutate src/daemon/main.ts --replace 'draftReleases: true,' 'draftReleases: false,' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (36.8s)
```

The last run closes phase 1's open row on the daemon's entry: the built-app case now fails without the switch.

**Suites** (each `executed`, from the worktree's `apps/desktop`).

- The test files `node apps/desktop/scripts/tests-reading.mjs <the paths this phase changed>` printed, 57 files, ran once with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <those files>`: 49 files passed, 7 were skipped by their own switch (`editor-measurement`, `editor-typed`, `launch`, `memory`, `pane-session`, `role-session`, `screenshots`), and one failed, `test/screenshot-command.test.ts`, on the count of shots, which the added view changes. The count was corrected and that file ran again with `test/draft-releases-view.test.ts` and `test/view-drafts.test.ts`: 3 files, 21 cases passed.
- `test/draft-releases-view.test.ts` slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts`: 4 cases passed. `test/view-drafts.test.ts` is of the layer `logic`, which the slowed run does not touch.
- `pnpm run typecheck` printed no error, run before the last two commits, which changed test files and records only.
- `node scripts/documents-check.mjs` passed.
- No lint or format tool stands in this repository.

**Screenshot run** (`executed`). `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots2 pnpm --filter @owlery/desktop run screenshots` in the worktree, at 50cf6a1f2, ended with `exit 0`: 1 test passed in 162 s and wrote 138 files, each view in Night watch's dark and light appearance. I looked at `night-watch-dark-drafts.png` and `night-watch-light-drafts.png`, which are committed in `screenshots/` of this work item: the head "Draft releases" with the count 3 stands after "Asleep", in the form of the other groups' heads; the three rows stand newest first, "Release 0.3.0" with "v0.3.0 project" and "2 days", "v0.2.1" (the release with no title, named by its tag) and "Release 0.2.0"; no row is selected and the first work item's line stays selected in the preview. I also looked at `night-watch-dark-inbox.png`: it draws as before, since the group is below the list's fold there, so no shot of the view `inbox` is committed. The other themes were not run to the end: a first run of `desk,register` (three themes, 414 shots) passed 68 shots of the first theme in about 95 s and was stopped by me with `TaskStop` before the case's own limit of 300 s, which it would have reached at about 215 shots, so its files are not committed. A later run of `register` alone, which draws 276 shots, I stopped with `TaskStop` after 52 shots, since the machine took about 1.4 s a shot and the case's limit is 300 s; no shot of Register or Desk is committed.

**Run on the real path** (`executed`). The built app was started as the screenshot command starts it, by `BuiltApp.start` of `test/built-app.ts` in a probe `test_tmp_drafts_real.test.ts`, with the person's own `gh` (`/opt/homebrew/bin/gh`) and no stand-in. Its daemon, started by the entry with the switch on, kept a clone of this repository (`git clone --no-checkout --shared`, its `origin` set to the GitHub address of the main checkout's `origin`) from a `repositories.json` the probe wrote, and the window's inbox was captured to `<scratch>/phase-2/real-inbox.png`. The inbox drew the group "Draft releases 4" with the rows "Owlery 0.7.0" (`v0.7.0`, 14 h 55 min), "Owlery 0.6.1" (2 days), "Owlery 0.6.0" (4 days) and "Owlery 0.5.0" (6 days), each with its `untagged-` page address. `gh release list --json name,tagName,isDraft,createdAt`, run in the main checkout right after, listed the same four tags as drafts, with the same names and times. The probe file was removed from `test/` after the run, and the clone stays at `<scratch>/phase-2/clone`. What this run did not show: a press on a row on the real path, which `test/draft-releases-view.test.ts` holds with a stand-in for the opener.
