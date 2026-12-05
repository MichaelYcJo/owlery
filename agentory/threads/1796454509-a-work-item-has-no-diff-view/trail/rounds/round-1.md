# Review round 1: 1796454509-a-work-item-has-no-diff-view

```iadd
target: 5a7b89e7 against origin/release/v0.5.0
```

The round reviewed the branch at `5a7b89e7` against `origin/release/v0.5.0` at `72df6b26`, the merge base. The merge `d029ed91` was read with `git show --remerge-diff d029ed91`: it joined one import line of `apps/desktop/src/daemon/daemon-panes.ts`, #59's `WorkItemPorts` beside this work's `AgentEvent`, and keeps both. This is the work item's first round, so no earlier round's coordinate or fact was carried, and every verdict below was reached at the target.

## Findings

### 1. The list of a source's files has git print every file's whole patch, and refuses a large one as "more files than 20000"

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/diff-reads.ts:48`, `apps/desktop/src/daemon/diff-reads.ts:242`, `apps/desktop/src/daemon/diff-reads.ts:243`, `apps/desktop/src/daemon/diff-reads.ts:313`, `apps/desktop/test/diff-reads.test.ts:120`
evidence: executed `git --literal-pathspecs diff --raw --numstat -z --no-color --no-ext-diff --no-textconv --no-renames -U3 --src-prefix=a/ --dst-prefix=b/ 72df6b26 HEAD -- | wc -c` and the same without `-U3 --src-prefix=a/ --dst-prefix=b/`, in a `git clone --no-local` at `5a7b89e7`; executed the same options with `-2` on a scratch repository holding an unmerged path; read `apps/desktop/src/daemon/diff-reads.ts:48`, `:242`, `:243`, `:313`
```

Why it matters: `DIFF_OPTIONS` (`diff-reads.ts:48`) holds `-U3`, and in git `-U<n>` asks for the patch as well. `sourceFiles` passes those options to the listing `git diff --raw --numstat -z` (`diff-reads.ts:242`). So git prints the whole diff of every file of the source after the list, and the daemon buffers it, up to `BRANCH_OUTPUT_BYTES` of 256 MiB. In a clone at the target, the listing of this branch printed 639,433 bytes with 174 hunk heads; without `-U3` and the prefixes it printed 8,426 bytes. The frame rejected "Send a source's whole diff in one answer" (`frame/plan.md` *Alternatives considered*); the answer still carries the list alone, but the daemon now computes and holds every hunk at each list, at each Refresh and at each move of the tab's key.

The read also tells the person something wrong. Where the patch of a source passes 256 MiB, `gitBounded` gives null, and `diff-reads.ts:243` refuses the list with "The source changed more files than the 20000 the Changes tab lists.", whatever the count of its files. One file of a few hundred megabytes of text is enough. The fallback of a file past 2 MiB (`diff-reads.ts:313`) runs the same listing for that one path: where that file's patch passes 256 MiB, the read gives `""`, finds no entry, and answers `{ kind: "gone" }`, which the tab says as "The source no longer changes this file."

A probe also asked whether an unmerged path breaks the order of the raw and numstat records `rawEntries` pairs by index. It does not: git prints a numstat record for the unmerged record too (`0 0 a.txt`, then `4 0 a.txt`), so the counts stay in step.

The fix keeps the hunk options for the one read of hunks and gives the two listings none of them. The fix pass owes a case in `apps/desktop/test/diff-reads.test.ts`, beside the case at line 120, that gives `sourceFiles` a source with a file whose patch is larger than an output bound and whose list is smaller, and expects the list. That needs the output bound to be one of `DiffBounds`, as the bound on the files is, and the snippet adds it.

```ts
/** What the options common to every diff the reads run say: no colour, no external program, no text conversion and no renames. A list of files takes these alone, since `-U3` would have git print every file's patch after the list. */
const DIFF_OPTIONS = ["--no-color", "--no-ext-diff", "--no-textconv", "--no-renames"];

/** What a read of one file's hunks adds, which `diff-text.ts` reads: three lines of context and the prefixes `a/` and `b/`. */
const HUNK_OPTIONS = [...DIFF_OPTIONS, "-U3", "--src-prefix=a/", "--dst-prefix=b/"];

/** The bounds a read keeps, `DIFF_FILES_LISTED` and `BRANCH_OUTPUT_BYTES` where none is given. */
export interface DiffBounds {
  listed?: number;
  /** How many bytes of git's list of a source's files the daemon reads at most. */
  output?: number;
}

// in sourceFiles, line 242:
const printed = await gitBounded(place.worktree, ["diff", "--raw", "--numstat", "-z", ...DIFF_OPTIONS, ...range.revisions, "--"], bounds.output ?? BRANCH_OUTPUT_BYTES);

// in sourceFile, line 311, the read of the hunks:
const printed = await gitBounded(worktree, ["diff", ...HUNK_OPTIONS, ...range.revisions, "--", path], DIFF_FILE_BYTES);
// line 313 keeps DIFF_OPTIONS, which no longer print the patch.
```

### 2. A carriage return inside a line splits it in two in the drawing, and every later line then carries another line's numbers and marks

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/renderer/diff-editor.ts:85`, `apps/desktop/src/renderer/diff-editor.ts:95`, `apps/desktop/src/renderer/diff-editor.ts:102`, `apps/desktop/src/renderer/diff-editor.ts:110`, `apps/desktop/test/diff-view.test.ts:133`
evidence: executed `node test_tmp_cr_lines.cjs apps/desktop/node_modules/@codemirror/state/dist/index.cjs` under the round's scratch folder; read `apps/desktop/src/renderer/diff-editor.ts:49-64`, `apps/desktop/src/daemon/diff-text.ts:80`, `apps/desktop/test/diff-text.test.ts:199`
```

Why it matters: H4 says a drawn line carries `data-old` and `data-new` for its own numbers, and #63 and #65 find a line by them. `drawHunks` joins the rows' texts with `"\n"` (`diff-editor.ts:85`) and then reads row `n` as the document's line `n` (`rowMarks`, `diff-editor.ts:52`, and the gutters, `:90`). CodeMirror splits a document at `"\r\n"`, `"\r"` and `"\n"` unless `EditorState.lineSeparator` says otherwise. The daemon keeps a carriage return in a line's text, as `diff-text.test.ts:199` pins. The probe built rows of a hunk's head, a line holding `"progress 10%\rprogress 20%"` and two more, and got 5 document lines for 4 rows. Document line 3 held "progress 20%" where row 3 was "a removed line". So from that line on, each drawn line carries the class, the `data-old`, the `data-new` and the numbers of the row before it, and the last row's marks fall on a line that is not its own. A file with CRLF line ends gets one extra empty line at the end of each drawing, and its lines lose the carriage return from the drawn text, which acceptance row 14 asks to keep character for character. `drawText` (`:102`) splits a finding's file the same way, so a finding's line number then marks another line.

With `"\n"` as the only separator the probe's document held 4 lines for 4 rows. The fix pass owes a line of a file in the scene of `apps/desktop/test/diff-view.test.ts` that holds a carriage return, and a read of the `data-new` of the line after it.

```ts
/** A drawing's lines are split at "\n" alone, as git and the daemon split them, so a carriage return a line holds stays in its text and the document holds one line for each row. */
const LINES = EditorState.lineSeparator.of("\n");

// drawHunks, line 85 and line 95:
const state = EditorState.create({ doc: rows.map((row) => row.text).join("\n"), extensions: [LINES] });
const view = new EditorView({ parent, state: EditorState.create({ doc: state.doc, extensions: [LINES, ...READ_ONLY, numberOn("old"), numberOn("new"), EditorView.decorations.of(rowMarks(rows, state))] }) });

// drawText, line 102 and line 110:
const state = EditorState.create({ doc: text.endsWith("\n") ? text.slice(0, -1) : text, extensions: [LINES] });
const view = new EditorView({ parent, state: EditorState.create({ doc: state.doc, extensions: [LINES, ...READ_ONLY, lineNumbers(), EditorView.decorations.of(marks.finish())] }) });
```

### 3. A change of a file's last newline alone draws a removed and an added line of the same text, with nothing that says why

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/diff-editor.ts:60`, `apps/desktop/src/renderer/index.html:549`, `docs/design.md:476`, `docs/design.ko.md:476`
evidence: read `apps/desktop/src/renderer/diff-editor.ts:57-61`, `apps/desktop/src/daemon/diff-text.ts:116-119`; executed `grep -n "no-newline" apps/desktop/src/renderer/index.html`, which printed nothing
```

Why it matters: where a file gains or loses the newline at its end and nothing else, git prints `-a`, `\ No newline at end of file`, `+a`. The daemon reads git's note into `noNewline` (`diff-text.ts:116-119`), and the page puts it on the line as `data-no-newline` (`diff-editor.ts:60`). Nothing draws it: no rule of `index.html` reads the attribute, and the row "A file's diff" of `docs/design.md` names no mark for it. The person sees a removed line and an added line that read the same, and cannot tell what changed. The phase 3 record says the attribute is there for #63 to read, and the builder's hand-back names this gap. Muted ink is used here because the floor case of `apps/desktop/test/themes.test.ts` holds no word in faint ink on a selected ground.

```css
/* A line after which git notes that the file ends with no newline says so after its text, so a change of that newline alone reads as one. */
#changes .cm-line[data-no-newline]::after { content: "No newline at end of file"; margin-left: var(--space-4); font-family: var(--font-fact); color: var(--ink-muted); }
```

The row "A file's diff" of `docs/design.md` gains, after "and no line is red.": "A line after which git notes that the file has no newline at its end ends with \"No newline at end of file\" in `--font-fact` and `--ink-muted`.", and the row of `docs/design.ko.md` gains the same sentence in Korean, in the same commit. A case of `apps/desktop/test/diff-view.test.ts` reads the words after such a line.

### 4. A commit named by four or more hex digits that are also a branch's or a tag's name reads the branch, not the commit

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/diff-reads.ts:84-91`, `apps/desktop/src/shared/protocol.ts:153`, `apps/desktop/src/shared/protocol.ts:157`, `apps/desktop/test/diff-reads.test.ts:97`
evidence: executed `git branch 1234 HEAD~1` and `git rev-parse --verify --quiet '1234^{commit}'` in a scratch repository, which printed the branch's commit `aaaa359b...` and exited 0; read `apps/desktop/src/daemon/diff-reads.ts:45`, `:84-91`
```

Why it matters: H1 says a `commit` source names "the commit's hash, whole or shortened, of 4 to 64 hexadecimal digits, and any other name, a branch's or `HEAD`, is refused", and H2 names `readFileAt`'s `commit` the same way. `commitOf` checks the name against `COMMIT_HASH` (`diff-reads.ts:45`) and then asks `git rev-parse --verify --quiet <name>^{commit}`. Git reads a name shorter than a whole hash as a ref first. In a scratch repository with a branch named `1234`, `1234^{commit}` gave the branch's commit. So a branch or a tag named only with hex digits, such as an issue's number, passes as a hash, and the answer echoes `commit: "1234"` over another commit's diff or file. The phone and #65's comment, which H2 names as readers, then name a commit that is not the one drawn.

The statements of the refusal stand at `diff-reads.ts:83`, `:328`, and in the comments of `readDiffFiles` and `readFileAt` in `protocol.ts:153` and `:157`, found with `git grep -n -e "is no hash" -e "no commit's hash" -e "reads no commit" -- apps/desktop/src`. That search is a sample of the fact's wordings. Each comment gains "a name git reads as a branch's or a tag's". The case at `diff-reads.test.ts:97` gains a branch named by hex digits and expects the refusal.

```ts
/** The commit a client's hash names in the worktree, whole. It throws the sentence a name that is no hash, one git reads no commit at, and one git reads as a branch's or a tag's name, is refused with. */
async function commitOf(worktree: string, name: string): Promise<string> {
  if (!COMMIT_HASH.test(name)) throw new Error(`\`${name}\` is no commit's hash.`);
  let commit: string;
  try {
    commit = (await git(worktree, ["rev-parse", "--verify", "--quiet", `${name}^{commit}`])).trim();
  } catch {
    throw new Error(`Git reads no commit at \`${name}\` in the worktree ${worktree}.`);
  }
  // Git reads a branch's or a tag's name before a shortened hash, so a commit whose hash does not open with the name was read from a ref.
  if (!commit.startsWith(name.toLowerCase())) throw new Error(`Git reads \`${name}\` as a branch's or a tag's name in the worktree ${worktree}, and Owlery reads a commit by its hash alone.`);
  return commit;
}
```

### 5. The case of the contrast floors holds none of the grounds the diff draws its words on

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/themes.test.ts:219-235`, `docs/design.md:70`, `docs/design.ko.md:70`
evidence: executed `node test_tmp_contrast.mjs <clone>` under the round's scratch folder, which computed each pair below in each of the six theme blocks with the test's own way of laying grounds; read `apps/desktop/test/themes.test.ts:200-235`, `apps/desktop/src/renderer/index.html:545-551`
```

Why it matters: `docs/design.md` *Principles* item 9 holds every word at 4.5 to 1 against the ground drawn under it, and its `check:` is `apps/desktop/test/themes.test.ts`. That file says which word stands on which ground in its own lists (`WORDS`, line 219), since no style sheet says it in a form a text reads. The diff draws words on grounds no list holds: `--ink-muted` on `--ground-sunken` under `--selected` (a removed line) and under `--hover` (a hunk's head), `--removed` on `--ground-sunken` under `--selected`, `--ink` on `--ground-sunken` under `--mark` (a marked line and the selected text), and `--ink` and `--added` on `--ground-sunken` under `--added` at 16%. The probe computed each of them: every one passes today, the lowest being `--added` on its own 16% ground in Register light and Desk light, 4.55 to 1. So nothing fails now, but a later change of a theme's value can take any of these under the floor and no case would see it.

The added line's ground is `color-mix(in srgb, var(--added) 16%, transparent)`, which no token holds and which the test's `laid` cannot read. The fix pass owes either a token for it, named in both editions' tables, in `themes.css` and in the bullet of `docs/design.md:70`, or a reading of that mix in the test. The snippet covers the grounds that are tokens. The bullet at `docs/design.md:70` and its Korean edition name what `--added` and `--removed` draw, and do not yet name the lines of a file's diff.

```ts
/** The grounds of a file's diff in the Changes tab that set words in the muted ink, over the field's ground: a hunk's head on `--hover` and a removed line on `--selected`. */
const MUTED_IN_A_DIFF = [[FIELD, "--hover"], [FIELD, "--selected"]];
/** The ground of a marked line of a finding's file and of the selected text, over the field's ground, whose words are in the page's ink. */
const MARKED_IN_A_DIFF = [[FIELD, "--mark"]];

// in WORDS:
"--ink": [...AT_REST, ...UNDER_THE_POINTER, ...SELECTED, ...PICKED_IN_THE_COLUMN, ...MARKED_IN_A_DIFF],
"--ink-muted": [...AT_REST, ...UNDER_THE_POINTER, ...SELECTED, ...PICKED_IN_THE_COLUMN, [FIELD, "--badge"], ...MUTED_IN_A_DIFF],
// The counts of lines added and removed stand on these, the lines a plan of the shared workflows' dialog adds and removes stand on the dialog's raised ground, and a removed line's mark in a file's diff on the selected ground over the field's.
"--removed": [[WINDOW], [COLUMN], [CARD], [FIELD, "--selected"]],
```

### 6. The press of "Open in editor" was owed on the real path and not run, though the repository's built-app cases press the same opener through a stand-in

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/diff-view.test.ts:226`, `apps/desktop/test/diff-view.test.ts:70`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:9`
evidence: read `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/plan.md:58`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:9`, `apps/desktop/src/main/openers.ts:134-158`, `apps/desktop/test/pane-links.test.ts:173-190`, `apps/desktop/test/pane-links.test.ts:525-550`, `apps/desktop/test/terminal-pane.ts:81`
```

Why it matters: phase 3's *Verified by* cell (`frame/plan.md:58`) gives acceptance row 12 on the real path to the build: the built app, pressed through the page. Acceptance row 12 says "Open in editor" opens the worktree's file in the person's editor. The build claimed (`gaps.md:9`) that its case "reads the button under the file's sentence and does not press it, since a press opens an editor on the machine that runs the case", and handed the run to the orchestrator. The code says otherwise: `openInEditor` runs the program the start's `OWLERY_OPENER` names in the editor's place, with the file and its place as one argument (`openers.ts:148`), and an app started with `OWLERY_BACKGROUND=1` and no stand-in opens nothing (`openers.ts:149`). `apps/desktop/test/pane-links.test.ts:525-550` presses a link through that stand-in and reads the place it was handed. So the run was within the build's reach, and the path `` `${workItem.worktree}/${place.entry.path}` `` that `diff-view.ts:223` builds is pinned by no case.

The fix starts the app of `apps/desktop/test/diff-view.test.ts:70` with `OWLERY_OPENER` naming a program that notes its argument, as `apps/desktop/test/terminal-pane.ts:81` does, and with an editor of the list kept in `editor.json` of the app's user data folder, as `apps/desktop/test/pane-links.test.ts` does through the Settings dialog. The case at line 226 then presses the button under `zz-big.txt` and expects the noted line to be the worktree's path of that file. The row at `gaps.md:9` is then marked `closed`.

```ts
// In the case at line 226, after the large file's sentence is read:
await app.click(`#changes [data-path="${BIG}"] .file-body button`);
expect(await opened(1)).toEqual([join(large.worktree, BIG)]); // NAME NOT IN TREE in this file: `opened`, as `apps/desktop/test/pane-links.test.ts:177` defines it over the file the stand-in notes in
```

### 7. The plan says the renderer's bundle grows by what the frame's probe measured, about 278 KB, where it grew by 499 KB

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/plan.md:76`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/plan.md:24`
evidence: executed `git grep -n -F "G9 measured" -- .` at the target, which printed `frame/plan.md:24` and `frame/plan.md:76`; read `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:30`, `apps/desktop/measurements/diff-view.md` *The renderer's bundle*
```

Why it matters: *Operational impact* is copied into the pull request's body by `agentic pr-body`, and the person who merges weighs the cost by it. It says the bundle "grows by what design *Grounding* G9 measured of them". G9 measured three CodeMirror packages, `@codemirror/merge` among them, minified, at 278,029 bytes. The build bundles the renderer unminified, and `apps/desktop/measurements/diff-view.md` measured the gain at 498,958 bytes, 118,460 gzipped, 469,797 of them CodeMirror's. The `chosen` row at `plan.md:24` says the same of G9, as what the work concludes. `changelog.md` already says "about 500 KB". The search on "G9 measured" is a sample of the fact's wordings.

Line 76, the first sentence, becomes:

```markdown
The desktop app gains two dependencies, `@codemirror/view` and `@codemirror/state`, each under MIT, and the renderer's bundle, which the build does not minify, grew by 498,958 bytes, 118,460 gzipped, as `apps/desktop/measurements/diff-view.md` *The renderer's bundle* measured at `6f7b07ea`.
```

In line 24's `chosen` cell, "and adds what design *Grounding* G9 measured to the renderer's bundle (G10)" becomes "and adds to the renderer's bundle what `apps/desktop/measurements/diff-view.md` *The renderer's bundle* measured (G10)".

## Confirmations

What matched, the handovers, word for word: H1's five sources are `rangeOf` in `apps/desktop/src/daemon/diff-reads.ts:94-131`, `branch` from `changesFrom` (`apps/desktop/src/daemon/branch-since-base.ts:244-254`), `staged` as `--cached HEAD`, `unstaged` as `-2` with each untracked file added, `turn` between the two snapshot trees or the worktree's snapshot at the read, and `commit` against its first parent or the empty tree git names for the repository's own hash; finding 4 is the one place H1 does not hold. H2's messages, `source` echoed with no extra field (`apps/desktop/src/daemon/daemon-diffs.ts:28-34`), the whole sides, the refusal of a path with an empty, `.` or `..` part (`daemon-diffs.ts:37-39`), `fileAt`'s null text beside its two flags (`diff-reads.ts:331-346`), and a gone worktree refused for every source (`daemon-diffs.ts:116`, `diff-reads.ts:96`, `:332`), read. H3's options at `diff-reads.ts:48` and the four kinds of path read otherwise, read, with the table of `trail/phases/phase-1.md` matching the code. H4's places, `data-path`, `data-hunk`, `data-old`, `data-new`, `data-no-newline`, `.tab.changes` in `#place-tabs` and both strips in `#tab-strip`, read at `apps/desktop/src/renderer/diff-editor.ts:49-64`, `apps/desktop/src/renderer/diff-view.ts:173`, `apps/desktop/src/renderer/tabs.ts:267` and `apps/desktop/src/renderer/index.html:966-969`; finding 2 is where they fail. H5's `TurnInfo`, `pane` read at each read with the start's name for a closed pane, `lateStart` by the daemon's clock, and `beside`, read at `apps/desktop/src/daemon/turn-bounds.ts:84-127`.

What matched, the `chosen` rows: CodeMirror 6 with `@codemirror/view` and `@codemirror/state` at exact versions and no `@codemirror/merge` (`apps/desktop/package.json:39-40`); the prompt's hook held in `apps/desktop/src/daemon/hooks.ts` until what the listener gave settles, with the relay's `nc -U -w 2` written from `HOOK_WAIT_MS` (`hooks.ts:42`, `:65`, `:372-374`); a running turn read to a snapshot at the read (`turn-bounds.ts:124`); the branch and the view's column read from the shared commit (`apps/desktop/src/daemon/daemon-reads.ts:309-312`); and a finding opened at its round's `target:` commit (`apps/desktop/src/renderer/view/diff.ts:158-174`). Each new subject stands in the module *Scope* items 2 to 10 name. What the diff added elsewhere is wiring: the panes hand the turns their events (`daemon-panes.ts`, `turnBound`), the sheet hands a pressed place to `openFinding` (`apps/desktop/src/renderer/sheet.ts`, `openPlace`), and `shared.ts` makes the rows buttons, as *Scope* item 9 places them.

What matched, the merge: the remerge diff of `d029ed91` keeps `type AgentEvent` and `WorkItemPorts` in the two import lines, and no other file conflicted.

What matched, the promises: acceptance rows 1, 2, 4, 10, 11, 12 (but the press of finding 6) and 14 are held by the built-app cases of `apps/desktop/test/diff-view.test.ts:133-278`, read; rows 3 and 5 by `apps/desktop/test/diff-reads.test.ts:52-96` and the `pty` cases of `apps/desktop/test/daemon-diffs.test.ts:77-106`, read; rows 6 to 9 by `apps/desktop/test/turn-bounds.test.ts:60-454`, whose real-path cases run the relay of `hooks.ts#hookSettings` as written, read; row 15 by `apps/desktop/measurements/diff-view.md`, read. Whether each case can fail is the builders' mutation tables in `trail/phases/phase-1.md` to `phase-4.md`, read as claims; this round ran no mutation.

The claims the builders and the framers left to this round, judged:

- Claimed: a change of a file's last newline alone reads as two equal lines. Found so; it is finding 3.
- Claimed: each read of a running turn writes a snapshot, and the tab reads the list and every file near the screen again at each move of `changesKey`, so a running "Last turn" writes many trees. Found so: `DiffsSubject.placeFor` calls `TurnBounds.read` for the list and for each file (`daemon-diffs.ts:101`, `:117`), and each read of a running turn writes one more snapshot outside the worktree's order (`turn-bounds.ts:124`). The `chosen` row "Read a running turn to a snapshot of the worktree written at the read" accepts that each read writes one, and *Scope* item 6 places it outside the order. A snapshot of a worktree that did not change writes the same tree and no new object (`apps/desktop/test/worktree-snapshot.test.ts:58`, read), so the repeated reads cost each one `git add --all` and add objects only for content that changed. No finding.
- Claimed: the tab strip overflows with three tabs at the scene's width, "Claude C" cut. Found so in `screenshots/night-watch-dark-changes.png`: the strip scrolls, as `#tab-strip` (`index.html:432`) and #560 made it. `docs/design.md` states no width the tabs must fit and no form that a scrolled strip breaks. No finding.
- Claimed: in light an added line's ground is close to a removed line's. Found so in every theme: the probe of finding 5 gives the two grounds a ratio of 1.04 to 1.16 to each other, 1.044 in Night watch light. `docs/design.md` *Principles* item 4 asks that no state be told by colour alone, and the lines are told apart by the `+` and `−` marks and by which number column each holds, as `screenshots/night-watch-light-finding.png` shows. No principle sets a floor between two grounds. No finding beyond finding 5.
- Claimed: thirty seconds after the tab leaves the front the renderer holds about 175 MB more until a garbage collection. Found so in `apps/desktop/measurements/diff-view.md`. `docs/architecture.md` *Memory design* asks that a feature let go of what it holds when it closes, and the tab does: `dropChanges` destroys every drawing, disconnects the observer and empties its place (`diff-view.ts:292-299`), and the probe launch held one element more than before the tab opened. When the page collects is the browser's, and the section publishes such a number and limits no feature by it. No finding.
- Claimed: the renderer's bundle grew about 499 KB with CodeMirror. Found so in the measurement; the plan states it otherwise, finding 7.
- Claimed: the press of "Open in editor" was not run. Found so; the build could have run it, finding 6.
- Read in the screenshots against `docs/design.md`: the changes and finding views in dark and light draw the rows "The Changes tab" and "A file's diff" as written, the finding's file above the fix's diff with each half scrolling, the marked line on `--mark`, and the Korean file's lines as the file holds them.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds one subject, the daemon's root that builds each subject, hands it the state and the acts of the others and waits for each at the close, and the 19 lines this work added are the diffs' and the turns' construction, their fields, their handler entry and their waits at the close, with no logic of either subject.

One subject: `apps/desktop/src/renderer/index.html` still holds one subject, the window's page, its markup and its style with no logic, as its entry in `scripts/file-sizes.mjs` says, and the 48 lines this work added are the style of the Changes tab, the place for its section and the strip of the places' tabs.

The suite's label is honest: `gaps.md` names the whole suite, the typecheck and the documents' leg at the inspection's head as the orchestrator's broad gate, and no phase record calls the suite passed. When the findings above are closed, what comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Claude Code pane waits at its prompt for the start snapshot, and whether its last turn then holds a committed and an uncommitted file (acceptance rows 6 and 7 with a real `claude`) | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q1 | The owner |
| Whether each prompt's wait for the start snapshot is acceptable | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q2 | The owner |
| The Changes tab's words for a commit git cannot read and against a daemon of an earlier build, in the built app (acceptance row 13); the daemon's refusals ran in `apps/desktop/test/daemon-diffs.test.ts:107`, and the page says every refusal through `takeChangesRefusal` (`apps/desktop/src/renderer/diff-view.ts:253-265`), read | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:10` | The orchestrator, as the row names |
| The memory of the Changes tab at a person's start of the app | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:11` | A person, or the orchestrator who names one, as the row says |
| The whole suite, the typecheck and the broad gate at the inspection's head; this round ran no test file of the suite | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:7` | The orchestrator |
| Whether the cases the builders' mutation tables name each go red without their guard; this round ran no mutation | `agentory/threads/1796454509-a-work-item-has-no-diff-view/trail/phases/phase-1.md`, `phase-2.md`, `phase-3.md`, `phase-4.md` | The orchestrator, where it wants a probe before the inspection |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree | Exited 0 and named `apps/desktop/src/daemon/daemon.ts` (905 lines, 886 at the merge base) and `apps/desktop/src/renderer/index.html` (1524, 1476) |
| `git --literal-pathspecs diff --raw --numstat -z` with `--no-color --no-ext-diff --no-textconv --no-renames -U3 --src-prefix=a/ --dst-prefix=b/`, `72df6b26 HEAD --`, piped to `wc -c`, in a `git clone --no-local` at `5a7b89e7`; then without the last three options; then the first form piped to `grep -ac '^@@ '` | 639,433 bytes with `-U3`, 8,426 without; 174 hunk heads in the first |
| A scratch repository with `a.txt` unmerged and `b.txt` changed, `git diff --raw --numstat -z ... -U3 ... -2 --` | Raw records `U a.txt`, `M a.txt`, `M b.txt`, then numstat `0 0 a.txt`, `4 0 a.txt`, `2 1 b.txt`, then the patch; the records stay in step |
| The same repository, `git branch 1234 HEAD~1`, then `git rev-parse --verify --quiet '1234^{commit}'` | Printed `HEAD~1`'s commit, `aaaa359b...`, and exited 0 |
| `node test_tmp_cr_lines.cjs <@codemirror/state's index.cjs>` | 4 rows joined with `"\n"`, one holding a lone `"\r"`, made 5 document lines, and line 3 held "progress 20%" where row 3 was "a removed line"; with `EditorState.lineSeparator.of("\n")`, 4 lines; 2 rows each ending in `"\r"` made 3 lines |
| `node test_tmp_contrast.mjs <clone>` | Every pair of finding 5 at 4.55 to 1 or more in all six blocks; the lowest, `--added` on its 16% ground, 4.55 in Register light and Desk light and 4.65 in Night watch light; the added and removed grounds 1.04 to 1.16 to 1 apart |
