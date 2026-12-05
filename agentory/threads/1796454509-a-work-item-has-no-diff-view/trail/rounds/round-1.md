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

```iadd
verdict: fixed d75f195a
answer: `DIFF_OPTIONS` in `apps/desktop/src/daemon/diff-reads.ts` now holds `--no-color`, `--no-ext-diff`, `--no-textconv` and `--no-renames` alone, so the listing of `sourceFiles` and the counts of a file past 2 MiB in `sourceFile` ask git for no patch, and the read of one file's hunks adds `-U3`, `--src-prefix=a/` and `--dst-prefix=b/` in its own arguments, with no new module-level name (the paste-ready fix's `HUNK_OPTIONS` would have been a unit the frame does not hold, so the pass wrote the options into the existing body); `DiffBounds` gains `output`, the bound on git's output, and `sourceFile` takes `bounds` as `sourceFiles` does. The fix replaces what the listing's command asks of git, so the items the replaced options handled, read from `DIFF_OPTIONS` and what git prints for it: the raw and numstat records of each status, added, deleted, modified and an unmerged path left out, and a binary file's dash, kept, held by the existing cases "lists the staged change alone as staged…", "reads an untracked file's list entry and hunks…" and "takes each kind of change as one of the three statuses…" of `apps/desktop/test/diff-reads.test.ts`, which passed before and after; the patch git printed after the list, dropped, the defect; three lines of context and the prefixes `a/` and `b/` in the hunk read whatever the repository's configuration sets, kept, held by the new case "reads a file's hunks with three lines of context and the prefixes a/ and b/, whatever the repository's configuration sets for them" (`diff.context` 0 and `diff.mnemonicPrefix` true on the unstaged source), seen green before the change and red with `-U3` taken out of `DIFF_OPTIONS` and, apart, with the two prefixes taken out; the counts of a file past 2 MiB, kept, held by the case "says a file whose diff passes the bound of 2 MiB is too large…", which now also reads them with `output` at 64 KiB. The new case "lists a source whose files' patches pass the bound on what git prints, since the list asks git for no patch" and the 64 KiB read of the large file's counts were seen red before the change ("The source changed more files than the 20000 the Changes tab lists." and `{ kind: "gone" }`), each with the bound already given to `gitBounded`. `agentic mutate` over `diff-reads.ts` with `node scripts/test-in-electron.mjs test/diff-reads.test.ts`, hash `c94855db` before and after: `-U3` put back in `DIFF_OPTIONS`, `-U3` taken from the hunk read, the prefixes taken from it, and `bounds.output ??` taken from each of the two listings, 5 mutants, 5 red, none survived. The case at `diff-reads.test.ts:120` the finding names stands as it was, and the new cases stand beside it.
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

```iadd
verdict: fixed 0642ca65
location: `agentory/threads/1796454509-a-work-item-has-no-diff-view/changelog.md`
answer: `READ_ONLY` in `apps/desktop/src/renderer/diff-editor.ts`, which every drawing takes, now opens with `EditorState.lineSeparator.of("\n")`, and the first state of `drawHunks` and of `drawText` takes it too, so a document holds one line for each row and a carriage return stays in its line's text; the paste-ready fix's `LINES` would have been a new module-level name, so the pass put the separator in the existing `READ_ONLY` and said so in its docstring. `apps/desktop/test/diff-view.test.ts` commits `progress.txt`, whose first line holds a carriage return, and its first case reads each drawn line's class, text and `data-new` (`[[false, "@@ -0,0 +1,2 @@", null], [true, "progress 10%\rprogress 20%", "1"], [true, "the line after", "2"]]`); the base's `feature.txt` holds a carriage return in its second line, and the finding's case reads the finding's file as three lines with that character kept, which holds `drawText`. Both were seen red before the change, 4 lines for 3 rows and `"A second"` split from `"line"`. `agentic mutate` over `diff-editor.ts` with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/diff-view.test.ts`, hash `b9ad9f56` before and after: the separator taken from `READ_ONLY`, and `extensions: READ_ONLY` taken from the first state of `drawHunks` and of `drawText`, 3 mutants, 3 red, none survived. The range read then renamed the first case to say what it draws (`29b02137`) and rewrapped the file's header (`e7dd2094`). The changelog's line of the drawing now names a carriage return inside a line, at the path this block's `location:` names, in the same commit.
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

```iadd
verdict: fixed 0642ca65
location: `apps/desktop/test/diff-view.test.ts`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/changelog.md`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/screenshots/night-watch-dark-changes.png`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/screenshots/night-watch-dark-finding.png`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/screenshots/night-watch-light-changes.png`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/screenshots/night-watch-light-finding.png`
answer: The rule `#changes .cm-line[data-no-newline]::after` of `apps/desktop/src/renderer/index.html` draws "No newline at end of file" after such a line, `margin-left: var(--space-4)`, in `--font-fact` and `--ink-muted`, and the rows "A file's diff" of `docs/design.md` and `docs/design.ko.md` say so in the same commit, the paste-ready sentence and its Korean. `apps/desktop/test/diff-view.test.ts` commits `ending.txt` at the base with a newline and on the branch without one, and its first case reads the computed `::after` content of the removed line (`none`) and of the added line git's note follows (`"No newline at end of file"`), seen red with the rule taken out of the style, and since `25e91286` that the words' colour is the hunk's head's, the muted ink. `agentic mutate` over `index.html` with the built-app file, hash `4c6bd40b` before and after: the content emptied, the colour made `--ink`, and the selector made one no line matches, 3 mutants, 3 red, none survived; the face and the margin are no case's, read in no shot, since no scene of the screenshot run holds a file that lost its last newline. The screenshot run, `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots caffeinate -s -i pnpm --filter @owlery/desktop run screenshots` at `46f4d351`, exited 0 with 96 shots; the four shots of `changes` and `finding` were opened beside the kept ones, the Changes tab and the finding's view draw what they drew, and the right column now holds the row "Ports" that the merge of the release branch brought, so the four are committed again (`62228fe4`), at the paths this block's `location:` adds. `trail/phases/phase-3.md:9` says the attribute is there for #63 to read, which held at its commit; at HEAD the page also draws it.
```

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

```iadd
verdict: fixed 6b9372c2
location: `apps/desktop/src/daemon/daemon-diffs.ts`
answer: `commitOf` in `apps/desktop/src/daemon/diff-reads.ts` refuses, after git reads the name, a commit whose hash does not open with the name in lower case, with "Git reads `<name>` as a branch's or a tag's name in the worktree <worktree>, and Owlery reads a commit by its hash alone.", as the paste-ready fix writes it; the fix adds a guard to the way that stands and replaces no mechanism. The case at `diff-reads.test.ts:97` gains a branch and a tag of hex digits that the root's hash does not open with, each refused by `sourceFiles` and the branch by `fileAtCommit`, a branch named by the root's own shortened hash, read, and the root's short hash in capitals, read; seen red before the change (the branch's name resolved to a diff). `agentic mutate` over `diff-reads.ts` with `test/diff-reads.test.ts`, hash `b3eca58e` before and after: the guard made `if (false)`, and `toLowerCase()` taken out, 2 mutants, 2 red, none survived. The finding's search, `git grep -n -e "is no hash" -e "no commit's hash" -e "reads no commit" -- apps/desktop/src` run again at `29b02137`, prints `daemon-diffs.ts:125`, `diff-reads.ts:85`, `:87`, `:92` and `:335`, `protocol.ts:153` and `:157`, each of which now names the new refusal or is the refusal's own throw, and `inspection-records.ts:177`, which states a reader of the inspection's records and not this refusal; the comment on `COMMIT_HASH`, which said no name reaches git as a revision of another kind, was corrected in `29b02137`, with the case's name; `daemon-diffs.ts:125` is a path the finding's `location:` does not name, changed in the same commit, which this block's `location:` names. That search is a sample of the fact's wordings.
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

```iadd
verdict: fixed 46f4d351
answer: `apps/desktop/test/themes.test.ts` reads the added line's ground from the page's rule `#changes .cm-line.diff-added`, `color-mix(in srgb, var(--added) 16%, transparent)`, as a layer `--added 16%` its new helper `layer` lays at that share of the token's alpha (a part only the test reads; no token was added, so no table of `docs/design.md` gains one), and the lists of `WORDS` now hold, each over the field's ground, `--ink` on the added line and on `--mark`, `--ink-muted` on the hunk's head (`--hover`), the removed line (`--selected`) and the added line, for the words after a line with no newline too, `--added` on the added line and `--removed` on the removed one (`20baa676`); the bullet of `--added` and `--removed` in both editions of `docs/design.md` names the `+`, the `−` and the added line's ground at 16%. Since a mutant that set the hunk's head in `--ink-faint` survived the lists, which say which word stands on which ground and read no rule, the case also pins the diff's rules the lists stand on, as it pins the age's and the count's (`46f4d351`). `agentic mutate` over `index.html` with `node scripts/test-in-electron.mjs test/themes.test.ts`, hash `4c6bd40b` before and after: the added line's mix at 40% and over `--ground` in place of nothing, the hunk's head in `--ink-faint` and on `--pressed`, the removed line in `--ink-faint`, the `−` and the `+` in `--ink-faint`, the marked line on `--selected`, the selected text on `--hover`, and the no-newline words in `--ink-faint`, 10 mutants, 10 red, none survived; the first run of three, before the pins, left the `--ink-faint` head SURVIVED, which the pins closed. Every pair passed against the themes as they stand, as the round's probe found, so the cases' red was shown through the mutants alone.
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

```iadd
verdict: fixed 751a6332
answer: The built app of `apps/desktop/test/diff-view.test.ts` now starts with `OWLERY_OPENER` naming a stand-in that notes each argument in a file, as `apps/desktop/test/terminal-pane.ts` does, and its user data folder keeps the first editor of the list this Mac holds in `editor.json`, written by the case where the editor's case of `apps/desktop/test/pane-links.test.ts` saves it through the Settings dialog, whose own case that is. A case of its own, after the case of Refresh, which leaves the tab on the work item of 2,000 files, presses "Open in editor" under `zz-big.txt` and reads `[join(large.worktree, "zz-big.txt")]` as what was noted and no `.editor-failed`; it runs only where the Mac holds an editor of the list (`it.runIf`), as the editor's case of `pane-links.test.ts` does, and it ran here (`0642ca65`). Its red was shown by `agentic mutate` over `apps/desktop/src/renderer/diff-view.ts` with the worktree taken out of the path `editorButton` is given, hash `efe3d916` before and after, red on this case. It passed in `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm run test:app` at `46f4d351`, and `gaps.md`'s row of the press is closed by that run (`751a6332`). `trail/phases/phase-3.md:66` says the press was not run, which held at its commit; at HEAD a case presses it.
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

```iadd
verdict: deferred the framer's fold of `frame/plan.md`
answer: The two sentences stand in `frame/plan.md`, the framer's, which this pass does not write, so the fold writes them: *Operational impact*'s first sentence should read "The desktop app gains two dependencies, `@codemirror/view` and `@codemirror/state`, each under MIT, and the renderer's bundle, which the build does not minify, grew by 498,958 bytes, 118,460 gzipped, as `apps/desktop/measurements/diff-view.md` *The renderer's bundle* measured at `6f7b07ea`.", and in the `chosen` cell of the row "Draw each file's git hunks as one read-only CodeMirror 6 document…", "and adds what design *Grounding* G9 measured to the renderer's bundle (G10)" should read "and adds to the renderer's bundle what `apps/desktop/measurements/diff-view.md` *The renderer's bundle* measured (G10)"; the numbers were read from that section's table at `751a6332`. The finding's search, `git grep -n -F "G9 measured" -- .` run again at `e7dd2094`, prints `frame/plan.md:24` and `:76`, which stand until the fold, and `trail/rounds/round-1.md:174`, `:177` and `:185`, this record's own quotes of them; `changelog.md` already says about 500 KB. The account of the pass's read: after the last fix commit the pass ran `agentic range agentory/threads/1796454509-a-work-item-has-no-diff-view --from 5a7b89e7 --out <scratch>/range.txt --fix-pass` at `751a6332`, which printed `agentic range: 5a7b89e7abdde733c7bf6a4cf6929f03487a7440..751a6332fd98239a856dca016b0a5ebcb092ffde`, `wrote: <scratch>/range.txt, 1590 lines`, `bytes: 319824 in the file, 312371 in its hunks, 7243 in its records`, `bound: 40 lines, printed hunks cut at it: 6`, the four shots as `not printed: …, binary`, and `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` each as `not printed whole, since --fix-pass prints it by its hunks`; the range touches none of the four, so none printed a hunk. The read reached line 1590, the last; the long lines of the two editions of `docs/design.md` in lines 1409 to 1552 were read by their changed lines, printed with `sed -n 1409,1552p <scratch>/range.txt | grep -n "^[-+@]"`, whose sentences this pass wrote. It found five statements HEAD contradicted, all in files this pass writes, corrected in `29b02137` and `e7dd2094`, whose hunks `git diff 751a6332 29b02137` and `git diff 29b02137 HEAD` printed after them: the comment on `COMMIT_HASH`, the names of the case of commits in `diff-reads.test.ts` and of the first built-app case, the comment of `themes.test.ts` that said a ground's layers are tokens alone, and the wrap of the built-app file's header. The sample of other places stating the changed facts, `git grep -n -e "No newline at end of file" -- docs apps/desktop/src`, `git grep -n -e "16%" -- docs`, `git grep -n -e "-U3" -e "three lines of context" -- apps/desktop/src docs` and the two searches of findings 4 and 7, printed only places that state the facts as HEAD holds them, but `frame/plan.md:24` and `:76` above; it is a sample, and the part it did not reach is the records of other work items and `docs/` in other words, which the round after reads. The phase records' sentences the fixes made false of HEAD are named in the closes of findings 3 and 6. After `29b02137`, `node scripts/test-in-electron.mjs test/diff-reads.test.ts test/themes.test.ts` (2 files, 30 cases) and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/diff-view.test.ts` (7 cases) passed, under `caffeinate -s -i`; `e7dd2094` changes a comment alone.
```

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
