# Review round 52: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: e69132901, fixes aa55db6b3..e69132901
```

This is a verifying round, run by the proofer that wrote round 51. From round 51 it carries where each subject lives and which readers take a place from a record; each verdict below was reached again at the target. `<scratch>` is this round's scratch directory. Every home named here is made up.

## Findings

### 1. A home written right after a diff's `a`, an underscore, a struck-out text's sign or a coloured search's sign now keeps the account's name

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/machine-paths.ts:118`, `apps/desktop/src/daemon/machine-paths.ts:179`, `apps/desktop/test/machine-paths.test.ts:77`
evidence: executed `node scripts/test-in-electron.mjs test/zz-rule.test.ts test/zz-write.test.ts`, the case "prints", and the same case over the fix below
regression: round-51#2
recurs: round-51#2
```

Why it matters: these texts stayed whole at the target, and the rule of round 51's target changed each of them:

| Text | What prints it |
|---|---|
| `--- a/Users/ada.b/x` and `diff --git a/Users/ada.b/x b/Users/ada.b/y` | `git diff --no-index` over two whole paths |
| `_/Users/ada.b/x_` and `~~/Users/ada.b/x~~` | a path in Markdown's emphasis, or struck out |
| ESC, `[K`, then `/Users/ada.b/x` | a coloured `grep` |
| `\u0027/Users/ada.b/x` and `\x27/Users/ada.b/x` | a program that escapes a quote |

In each the home's path is whole, and only what was put before it ends with a sign that `NAMED` holds. So none of them is the longer path that `docs/architecture.md:473`, the changelog and `gaps.md` say stays, apart from git's `a/`, which reads like one. The first item of the issue's *Done when* asks that such a path does not reach a commit, and a later commit takes none out of the history. It is `should` and no `must` because the texts are rare: of the 82 places where the history of this repository's `agentory/` and `docs/` names the owner's home, the new rule meets all 82.

The fix below was run over the same case and over `test/machine-paths.test.ts` with the two cases it adds, all green. A checkout's path after git's letter keeps its `/`, so `--- a/Users/ada.b/trees/app/src/a.ts` becomes `--- a/src/a.ts` and not `--- asrc/a.ts`. A git letter counts only where a word begins with it, so `/tmp/a,b:c/Users/ada.b/x` and `src/a/Users/ada.b/x` stay. The list of what stands before a path is a sample: `\012`, `-isystem`, `file%3A//` and a host's own name in `file://` stay unmet, and the row of `gaps.md` on a longer path covers them if it says "or after a sign Owlery does not know".

```ts
// machine-paths.ts, BEGINS: two more signs that open a word, git's letter of a side, an escaped sign by its number, and the sign that erases a line.
const BEGINS = `(?:(?<![${NAMED}.]/*)|(?<![${NAMED}./])(?:[-+@_]+|~~|-[A-Za-z])|(?<![^\\s"])[abciow]|\\\\(?:[a-z]|u[0-9a-f]{4}|x[0-9a-f]{2})|\\[[0-9;]*[mK]|://(?:file|localhost)/*)`;

// respelling(), once():
    text.replace(pattern, (met, at: number, whole: string) => {
      if (projects.includes(met)) return HOME_PROJECT_NAME;
      const folder = met.replace(/\/+$/u, "");
      // Git writes a side's letter before the path's own `/`, so a path from the top keeps one.
      const before = /(?<![^\s"])[abciow]$/u.test(whole.slice(Math.max(0, at - 2), at)) ? "/" : "";
      return as.get(folder) ?? `${before}${folder === met ? "." : before === "" ? top : ""}`;
    });

// machine-paths.test.ts, in "names %s and not whose it is":
    ["a home after a side's letter in a diff", `diff --git a${HOME}/x b${HOME}/y\n--- a${FOLDERS.worktree ?? ""}/src/a.ts`, "diff --git a~/x b~/y\n--- a/src/a.ts"],
    ["a home in Markdown's emphasis, and after an escaped quote and a coloured search's sign", `_${HOME}/x_ ~~${HOME}/y~~ \\u0027${HOME}/z \u001b[K${HOME}/w`, "_~/x_ ~~~/y~~ \\u0027~/z \u001b[K~/w"],
```

The comment of `BEGINS` lists what a path begins after and owes the same four.

```aicd
verdict: fixed 300518300
answer: The rule now says what makes a longer path, and not which signs may stand before a path: a name stands before the folder, and a name has two letters or digits, or a `.`, or more of a path before it (`begins`). So signs with one letter or digit at most are no name, whoever wrote them, which covers git's letter, emphasis, an option's letter and a diff's sign. An escape by a letter or a number after `\` or `%`, a terminal's sequence of any letter, and an address of this machine's files (`file://<host>`, `/@fs`) stand for no name either, so the two addresses the round met beside this finding give way too. It differs from the round's fix in two ways: any one letter counts and not six, so a folder of one letter that holds the whole path gives way with it, and a path from the top keeps its `/` after an address as after git's letter. A folder directly below the disk's top is not met after a bare letter, since `a/app/page.ts` is a path of the repository. What stays is in the comment of `begins` and in `gaps.md`: a folder right after a word, an option of more letters or another form of address. The unit's ways in, each with its case of `apps/desktop/test/machine-paths.test.ts`: a folder after nothing or a sign that is no part of a name, "a home after a sign that is no part of a name" and "a home in an address"; after signs, "a home after an option's letter, a diff's sign and the sign of a file given to a program" and "a home in Markdown's emphasis and struck out"; after a bare letter, "a home after a side's letter in a diff, whose path keeps its `/`"; after an escape or a colour, "a folder after a sign a program spells and after a coloured search's"; after an address, "a home in an address of a web development server and of a named machine"; after a name, "a longer path that holds the home's"; a folder at the disk's top, "meets a home at the disk's top, and a program's option like its project's name never". Its ways out: the folder's name and the path from the top in the same cases, and a text that closes up into another path, "leaves a text it gave as it is, where what is left of a path closes up into another". Of 1.2 million made-up texts of such parts none changed at a second pass, and texts of 1 MB took 28 ms at most. Of 25 mutants four survived, a name of more letters, the escape by a letter, a terminal's sequence with a number, and a second `/` after an address; the texts added in 678fc3bae turn each red. The two sentences of `trail/phases/phase-8.md` are mended in bf1f099c6. Cases that drive another program: none in `apps/desktop/test/machine-paths.test.ts`: functions on a text
location: `apps/desktop/src/daemon/machine-paths.ts:124`, `apps/desktop/src/daemon/machine-paths.ts:126`, `apps/desktop/test/machine-paths.test.ts:78`
```

### 2. A write that fails halfway leaves a record with a part of its text twice, and the next commit takes it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-writer.ts:157`, `apps/desktop/src/daemon/whole-file.ts:1`, `apps/desktop/test/record-writer.test.ts:54`
evidence: executed `node scripts/test-in-electron.mjs test/zz-rule.test.ts test/zz-write.test.ts`, the case "full disk, then the next commit"; read `apps/desktop/src/daemon/whole-file.ts:1`
regression: round-51#1
```

Why it matters: with the disk full after the first 20 bytes, the file held `- one ~/a`, `- two ~/b`, an empty line, `- two /Users/ada.b/b` and `- three`, where the session had written three rows. The error was told. The next commit then took that file as it stood, so the branch holds the row `two` twice, and the session's own text stands nowhere. This breaks the second item of the issue's *Done when*: a reader of the record reads another thing than the agent wrote. Until f9c9f17db the record was written beside the file and renamed, and the same failure left the session's text.

The close of round-51#1 lists a reader that meets a half-written file as dropped on purpose. It does not name a write that fails. What the replaced write handled, and what this fix keeps of it: a link, the mode, the second name and the told write stay as the target has them; the text that stood comes back where a write fails; a daemon killed between the write and the cut still leaves the old end below the new text, which no write in place can prevent, and which `gaps.md` *Not done* owes a row. The first comment of `whole-file.ts` still lists each file of a work item's directory as one a reader never finds half-written, so it owes "but a change of one that stands, `record-writer.ts#rewriteRecordFile`".

The fix was run: the same case then left the three rows as the session wrote them, the next commit held each once, and `test/record-writer.test.ts` stayed green. Precondition: what stood took the same blocks a moment ago, so a full disk can refuse the second write too, and then the file stays as the first left it.

```ts
// record-writer.ts, rewriteRecordFile, in place of the loop and the ftruncateSync after it:
    const writes = (bytes: Buffer): void => {
      for (let wrote = 0; wrote < bytes.length; ) wrote += writeSync(at, bytes, wrote, bytes.length - wrote, wrote);
      ftruncateSync(at, bytes.length);
    };
    try {
      writes(after);
    } catch (error) {
      try {
        writes(before);
      } catch {
        // The caller is told why the text was not written, not why what stood could not be put back.
      }
      throw error;
    }
```

The case it owes, in `record-writer.test.ts`: `node:fs` mocked with its own functions but a `writeSync` that writes 20 bytes at its first call, throws `ENOSPC` at its second and writes as before from then on. `rewriteRecordFile` throws `ENOSPC`, and the file holds the text that stood.

```aicd
verdict: fixed e68aaf88f
answer: Taken as the round gives it: where the write fails, the text that stood is written back and what refused the write is thrown. The case "leaves the text that stood where a write fails halfway, tells of no write, and throws what refused it" has the disk refuse the second call, for a shorter text and a longer one, and refuse the text that stood as well, where the first refusal is the one thrown. Without the write back it is red. No mutant survived. The comment of `whole-file.ts` names the change of a record that stands as the exception. `gaps.md` has the row, in bf1f099c6, on a daemon killed between the write and the cut and on a disk that refuses the text that stood too. Cases that drive another program: none in `apps/desktop/test/record-writer.test.ts`: functions on files in the case's own process
location: `apps/desktop/src/daemon/record-writer.ts:159`, `apps/desktop/src/daemon/whole-file.ts:5`, `apps/desktop/test/record-writer.test.ts:82`
```

## Confirmations

```aicd
confirms: round-51#1
```
What holds: the sweep asks `git grep -a` at `apps/desktop/src/daemon/respelled-records.ts:93`. Round 51's case, run again, gives `in ~/a` for the head file under `-diff`, and a file with a null byte keeps its bytes. An appender's text written after the commit is in the file. Finding 2 is about the write that came with this fix and not about the sweep.

```aicd
confirms: round-51#2
```
What holds: round 51's cases, run again with the new field `account`, keep `test/fixtures/Users/ada.b/a.ts:3`, `/Volumes/Backup/Users/ada.b/x` and `https://example.com/Users/ada.b/x` whole, and a finding's place reads the same file before the rule and after it. Of 200,000 made-up texts that can close up into another folder's path, none changed at a second pass. Finding 1 is what the narrower rule now leaves.

```aicd
confirms: round-51#3
```
What holds: `issue.md` of round 51's case says below its first block what stands for each folder, and every sentence of `FOLDERS_SAY` is true of what the rule writes. The round's search, run again at the target, prints no sentence that calls the record what GitHub gave. Without the room held for the sentence, two cases of `test/issue-record.test.ts` fail.

```aicd
confirms: round-51#4
```
What holds: `docs/architecture.md:473` and `docs/architecture.ko.md:473` name the folders Owlery knows and say what stays, and the two editions say the same. The round's search over `docs` prints the row of release 0.10.2 in `docs/roadmap.md` alone, which speaks of a screenshot.

What matched: the fix diff does what the closes say and adds nothing else a person meets, read whole from `aa55db6b3` to the target. A round's text reaches its record with nothing lost: `chain/answers.ts#roundRecordOf` is unchanged, the record is first written whole, and only the rule changes it after that. The prompts, both role definitions, the form of a round record, `docs/aicd.md` and `docs/product.md` with their Korean twins say so and are true. H5 and the frame's two sentences on a commit of records say what the code does.

Cases that drive another program: none in `apps/desktop/test/machine-paths.test.ts`, `apps/desktop/test/machine-paths-readers.test.ts`, `apps/desktop/test/issue-record.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: functions on a text; none in `apps/desktop/test/record-writer.test.ts`: functions on files in the case's own process; none in `apps/desktop/test/respelled-records.test.ts`, `apps/desktop/test/stage-records.test.ts`: functions in the case's own process, and git commands that end before the case reads on

One subject: `apps/desktop/test/build-stages.test.ts` its cases are all over the build's stage and its record's commit, as round 51 found, and this range leaves it alone.

One subject: `apps/desktop/test/cut-commit.test.ts` its cases are all over how a kept commit is finished or taken back, and this range leaves it alone.

One subject: `apps/desktop/test/role-bundle-review.test.ts` its cases are all over the sentences the reviewing roles are given, and the one line added is such a sentence.

The command `case-candidates.mjs --new origin/release/next` printed one line, `paired bodies`, which names "keeps %s" of `apps/desktop/test/machine-paths.test.ts:85` beside cases of other files. It stands: the bodies are one call and one `expect`, and no other file's case calls this rule.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the target, which the broad gate that runs beside this round answers | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/gate.md` | the orchestrator |
| The commits a session makes itself, which phase 9 takes | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/zz-rule.test.ts test/zz-write.test.ts` in the clone, the case "prints": some 70 texts with a sign before the home | the texts of finding 1 stay; a text after `)`, `}`, a quote or a backtick is changed, as is `http://localhost/Users/ada.b/x`, so the name is hidden and the place reads oddly |
| the same case, 1 MB texts made to be walked slowly | each under 20 ms |
| the same files, the case "grown between the read and the write" | what another program appends in the moment between the two is lost, whether the new text is shorter or longer |
| the same files, the case "binary and large" | the sweep took 22 ms over four files of 2 MB with no text, 186 ms with one of 61 MB that holds the home, 168 ms with a line of 60 MB, and changed none |
| both files, and then `test/machine-paths.test.ts` and `test/record-writer.test.ts`, over the two fixes | finding 1's texts changed, finding 2's file whole again, every case green |
| `node scripts/test-in-electron.mjs test/test_tmp_paths.test.ts test/test_tmp_paths2.test.ts`, round 51's probes with the field `account` added | 12 passed; 80 KB of text that closes up took under 1 ms, where round 51 measured 2.7 s; 400 records and 8 MB took 7.0 s and held the thread 51 ms at most |
| a break: the room of `issue.md` not held for its two sentences, and the cut of a shorter text left out, over `test/issue-record.test.ts` and `test/record-writer.test.ts` | 3 failed, 2 of the first and 1 of the second |
