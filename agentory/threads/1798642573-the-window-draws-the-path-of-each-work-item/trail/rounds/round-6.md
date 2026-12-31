# Review round 6: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 7202459e6493fc10383587ee5e55c33ed753ac55 against origin/release/next
```

The round takes the first look at phase 3, the path in a pull request's body, over `8fecae302..7202459e6`. The code of the phase holds: no text of a record was found that acts, breaks the drawing or hides a section, and the body gives the path way first. Two findings are open, both in the cases. One makes the suite fail at the target.

## Findings

### 1. The suite fails: a test file stands four lines past the 1,000 the repository allows

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/chain-command-stages.test.ts:277`
evidence: executed `node scripts/test-in-electron.mjs test/file-sizes.test.ts`, which fails with "apps/desktop/test/chain-command-stages.test.ts: 1004 lines, past the limit of 1000"
```

Why it matters: `docs/architecture.md` *Overall layout* allows no file of the two folders more than 1,000 lines. The file held 999 before the phase, and `9ef81cf5b` added five. The broad run would fail on it. `phase-3.md` names `github.ts` as close under the limit, and does not name this file.

`apps/desktop/test/shot-links.test.ts` already reads the same body, written by the same `body` command, and compares it whole but for the path. So it can hold the one new fact, and the other file goes back to what it was.

```diff
--- a/apps/desktop/test/chain-command-stages.test.ts
+++ b/apps/desktop/test/chain-command-stages.test.ts
(as `8fecae302` holds it: `git checkout 8fecae302 -- apps/desktop/test/chain-command-stages.test.ts`)
--- a/apps/desktop/test/shot-links.test.ts
+++ b/apps/desktop/test/shot-links.test.ts
-import { commandOn } from "./chain-command-run";
+import { BRANCH as COMMAND_BRANCH, commandOn } from "./chain-command-run";
-import { PATH_OPEN } from "../src/daemon/path-section";
+import { pathSection } from "../src/daemon/path-section";
+import { readWorkPath } from "../src/daemon/work-path-reads";
-    // The path's section stands below them (`path-section.test.ts`).
-    const text = readFileSync(file, "utf8");
-    expect(text.slice(0, text.indexOf(`\n${PATH_OPEN}`))).toBe(`${[inspectionSection(records), backSection(back, COMMAND_DIRECTORY), sectionAt(at, COMMAND_DIRECTORY, [shot])].join("\n\n")}\n`);
+    // The path of the work stands last, read at the head against the base the pane names (#724, H4).
+    const path = pathSection(await readWorkPath({ branch: COMMAND_BRANCH, baseBranch: "main", baseCommit: null }, { folder: on.repo, directory: join(on.repo, COMMAND_DIRECTORY) }));
+    expect(path).toContain("<summary>The path of this work: 1 review, no problem found, inspection cleared</summary>");
+    expect(readFileSync(file, "utf8")).toBe(`${[inspectionSection(records), backSection(back, COMMAND_DIRECTORY), sectionAt(at, COMMAND_DIRECTORY, [shot]), path].join("\n\n")}\n`);
--- a/docs/architecture.md and b/docs/architecture.ko.md, line 477
-check: … apps/desktop/test/chain-command-stages.test.ts
+check: … apps/desktop/test/shot-links.test.ts
```

With the change the three files pass, and `shot-links.test.ts` fails where the pane's `body` writes no path, as the case taken out did.

```aicd
verdict: fixed 051dc783b
answer: The round's change stands as it is given. `chain-command-stages.test.ts` is back at 999 lines, as `8fecae302` holds it, and the case of `shot-links.test.ts` on the pane's `body` compares the whole file with the path last; its title says so. Both editions of the rule name `shot-links.test.ts` in their `check:` line. The class is every file under `apps/desktop/src` and `apps/desktop/test`: `test/file-sizes.test.ts` counts them all and passes at the last fix commit. Two rows of `gaps.md` said that the check of the file sizes ran, and they no longer do. Seen red: with the pane's `body` made to write no path, `agentic mutate` over `chain-command-stages.ts` ends "red: the cases failed against the mutation (exit 1) (11.7s)", at the comparison of the whole file. `phase-3.md` still names the case of `chain-command-stages.test.ts` that this commit takes out, as its phase found it. Cases that drive another program: `apps/desktop/test/shot-links.test.ts` "writes the section of the screenshots' links after the two others, and the path's section last": the read of the file stands on the command's end, shown reached by `on.said(["body"])`; none in `apps/desktop/test/chain-command-stages.test.ts`: the case is as it was before phase 3
location: `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/shot-links.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md`
```

### 2. The case of the short form passes where no drawing is written at all

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/path-section.test.ts:105`
evidence: executed `node scripts/test-in-electron.mjs test/path-section.test.ts test/pull-request-sections.test.ts` with `pathSection` made to give null where the whole drawing passes GitHub's limits: 54 passed
```

Why it matters: the case says that a path too large to draw whole "is drawn in its short form". It asks only that the drawing has fewer than 16 and 40 lines, and its helper reads a missing section as no lines. A change that drops the section from such a pull request would pass the suite. The code at the target is right.

```diff
--- a/apps/desktop/test/path-section.test.ts
     expect(drawn(wide).length).toBeLessThan(16);
+    expect(drawn(wide)[0]).toBe('s1["Plan: 1 phase"]');
     expect(drawn(tangled).length).toBeLessThan(40);
+    expect(drawn(tangled)[0]).toBe('s1["Plan: 1 phase"]');
```

With the two lines the case passes at the target and fails with the break.

```aicd
verdict: fixed 5955bb6df
answer: The round's two lines stand as they are given. Each is seen red by a break of its own: with no short form past the viewer's limits the first line fails, and with none for the path of many lines alone (`nodes.length === 41`) the second does. The other case that counts lines, on 60 steps, reads a line of the short form already. Cases that drive another program: none in `apps/desktop/test/path-section.test.ts`: calls and texts in the case's own process
```

## Confirmations

Round 5 left no finding, so no close is confirmed here.

**A text of someone's own.** What matched: the sections composed for the 417 merged works, 0 of them with a line outside the grammar of nodes and edges, a reference, a mention, an address or an empty label. The summary line holds counts and fixed words alone. By reading, each sign Mermaid, Markdown or HTML would take is an entity, the colon before a letter among them, so no word closes an issue in a squash message either: `issuesClosed` gives nothing over the whole bodies.

**When it is written.** What matched: these bodies, given to `withSections`:

| The body the person left | What comes of it |
|---|---|
| Unchanged, the same path | the same body, byte for byte |
| With CRLF ends | one section, no bare line feed |
| The section moved to the top | replaced there, the person's line kept |
| Words written inside the section | gone at the next write, as in Owlery's other sections |
| One mark deleted, words after a mark on its line, or a second mark, in a fence too | refused, naming the mark, and held for the person |
| Both marks deleted, the drawing left | the old drawing stays as the person's text, and a new section is added |

**A long body.** What matched: at 65,536 characters the path stays. One character more and the path alone goes. The list of the sheet's findings gives way only where the body without the path passes the limit too.

**One commit.** What matched: the path and the inspection's section are composed at the same head, by `pull-request-send.ts#clearedBody` and by the pane's `body`. The base's branch is read at that moment, as the other sections read it.

**The failure.** Leaving the section out is the right side to fail on, and so is taking the older one out: its drawing would speak of another commit under an inspection of this one. Only the daemon's log learns of it. No reader of the pull request and no person at the window is told. The same silence holds where the section is left out for its length.

**The words.** "Phases", "reviews", "problems found" and "inspection cleared" are true of the 417. The number of problems counts one again where a later review found it again. "Route: Whole Owl Chain" stands in 402 of them and says nothing to a stranger, and "same place" (37) and "changed since" (28) are terse. None is false. One is worth the caller's look: 133 of the 417, all merged, say "(no answer yet)" at a question, 199 times. That is what the frame fixes (`frame/design.md` H2), and it is true, since nobody answered. In the window the whole line beside it goes on to name the option for when nobody answers. In a body nothing does, so a stranger may read a finished work as waiting. `no answer, default “…”` in the section alone, where a default is named, would say it.

**The two numbers.** 80 and 40 stand in `path-section.ts:38` and in `renderer/view/path.ts:54` with the same meaning. They agree. Their home is `src/shared/path-words.ts`, beside `shortened`, which both already import. It is no finding.

**The documents.** Both editions of the new rules say one thing. The Korean sentence the builder mended, at `docs/architecture.ko.md:600`, said that only the inspection's section changes, which the English never said. It now says what the English does.

**Breaks by hand** that the two files see: the closings not handed on at a rewrite, the short form listing its steps, an answer on a line into "Order unknown", the problems of no known order left out of the count. Two they do not see, each small, and no finding: "same place" said only where both links name one review, and "1 record" for any number of unread records. `test/shot-links-stage.test.ts` sees the path put above the screenshots' links.

The lines of `case-candidates.mjs --new ce19a4626` are the eight of round 3, each judged there, and one more, which stands: `path-section.test.ts:108` shares with `paths.test.ts` the form of three `expect(…).toBe(…)`, over two functions that share nothing. One subject: of the seven files `file-sizes-notice.mjs --grew ce19a4626` names, `chain-command-stages.test.ts` is finding 1, `github.ts` (990) composes the body and has the section's own logic in `path-section.ts`, `chain-command-stages.ts` (845) gains one call, and the four others are those of round 3.

`node scripts/file-sizes.mjs`, which rounds 3 to 5 list with exit 0, judges nothing: it is the module the case reads, and exits 0 on any tree. Counted by hand, no file but the listed `index.html` stood past the limit at `8fecae302`.

Limits, which are no findings:

- A part of the record above the path that leaves a fence or an HTML comment open, such as `changelog.md` with a lone "<!--" on a line, hides the path below it on the page. Owlery still finds its marks.
- A question or an answer made of nothing but signs that are taken out would give an empty label, which Mermaid may refuse. None of the 417 holds one, and it was not given to GitHub.
- `github.ts` has ten lines left. The next section of a body needs `withSections` and the marks moved to a module of their own first.

Cases that drive another program:

- `apps/desktop/test/chain-pull-request.test.ts` "writes the back of the inspection below the inspection section": the read of the body and of the path stands on the chain's end, shown reached by `c.chain(a.id, "rested")`
- `apps/desktop/test/chain-pull-request.test.ts` "updates the open pull request of a branch cleared again": the read of both stands on the chain's end after the edited body, shown reached by `again(c, a.id, "rested")`
- `apps/desktop/test/chain-command-stages.test.ts` "writes the pull request body's inspection section, the back's section and the path's section": the read of the file stands on the command's end, shown reached by `on.said(["body"])`
- `apps/desktop/test/shot-links.test.ts` "writes the section of the screenshots' links after the two others": the read of the file stands on the command's end, shown reached by `on.said(["body"])`
- `apps/desktop/test/shot-links-stage.test.ts` "opens the pull request with a body that links each screenshot": the read of the rewritten body stands on the chain's end, shown reached by `c.chain(a.id, "rested")`
- none in `apps/desktop/test/path-section.test.ts` and `apps/desktop/test/pull-request-sections.test.ts`: calls and texts in the case's own process
- none in `apps/desktop/test/work-path-reads.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts` and `apps/desktop/test/pull-request.test.ts`: gits and a stand-in for `gh` the case starts and waits for

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| How the mail GitHub sends shows the section | `frame/plan.md` *Judgments of the run* | nobody yet, as that row says |

## Probes

| Command | Result |
|---|---|
| the section composed for the 417 merged works, each line held against a grammar of nodes and edges | 417 sections, 0 bad lines, the longest 1,732 characters |
| `node scripts/test-in-electron.mjs test/test_tmp_body.test.ts`, the bodies above | as said above |
| `node scripts/test-in-electron.mjs test/file-sizes-notice.test.ts test/file-sizes.test.ts` | 1 failed, 16 passed: finding 1 |
| `node scripts/test-in-electron.mjs test/path-section.test.ts test/pull-request-sections.test.ts`, once for each of eight breaks by hand | four red, four stood, one of them finding 2, one seen by `test/shot-links-stage.test.ts` |
| `node scripts/test-in-electron.mjs test/work-path-reads.test.ts` | 21 passed |
| `node scripts/test-in-electron.mjs test/shot-links.test.ts test/file-sizes.test.ts` with the change of finding 1 | 16 passed |
| the same change, with the pane's `body` made to write no path: `test/shot-links.test.ts` | 1 failed, 6 passed |
| `test/chain-command-stages.test.ts` as `8fecae302` holds it and `test/path-section.test.ts` with the two lines of finding 2 | passed |
| `node apps/desktop/scripts/case-candidates.mjs --new ce19a4626` | exit 0, nine lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew ce19a4626` | exit 0, seven files, judged above |
| `node scripts/documents-check.mjs` | exit 0 |
