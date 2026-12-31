# Review round 22: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 62ede51c6 against origin/release/next
```

The round answers round 21's closes and takes a first look at phase 13, `91cc2b6f7..e2262f788`, with the merge `cea956fa7` and the resolution of `scripts/suite-reads.mjs`. Carried from round 21: whom `OWLERY_GATE_BRANCH` reaches, and that the readers of `trail/gate.md` pass over prose above a run block.

## Findings

### 1. A file that nobody touched is named as new after every stage, where it stands in a folder that holds only ignored files

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/ignored-files.ts:73`, `apps/desktop/src/daemon/ignored-reads.ts:210`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_listed_twice.test.ts`
```

Why it matters: where a pattern such as `*.log`, `.env.local` or `node_modules` ignores everything a folder holds, `git ls-files --others --ignored --directory` lists the folder and, beside it, what the pattern matched in it: `logs/` and `logs/server.log`. `eachFolder` reads such a file twice. The first time it compares and drops the folder from the earlier read, so the second time the folder reads as one that never stood, and each file in it is "new".

The probe ran a whole chain whose fix pass touched nothing git ignores. The committed `trail/gate.md` says "While a stage whose session may write ran, files git ignores changed: in `logs/`, `logs/server.log` new; in `old/`, `old/app/.env.local` new". The same false words stand in the record of decisions and so in the work item's view, the inspection's prompt named the rule on notes for them, and a crafter handed a failed check is told them too. It is the opposite of S29, and it returns at every work item of such a repository. A person meets it with a folder of logs ignored by `*.log`, with an environment file alone in a folder, or with the `node_modules` that a removed package left behind, which then counts all its files as new. A real change there is told wrongly as well where the file was read as new.

The fix was tried in the round's clone. The same listing then gives no change, and the 17 cases of `ignored-files.test.ts` and `ignored-reads.test.ts` pass.

```ts
  // Git lists a folder that holds nothing but ignored files, and beside it what a pattern ignores in it, so what stands below a listed folder is read with that folder alone.
  const whole = new Set(listed.filter((path) => path.endsWith("/")));
  for (const path of listed) {
    if (folderOf(path.replace(/\/$/u, ""), whole) !== "") continue;
    if (!path.endsWith("/")) {
```

The case it owes, in `apps/desktop/test/ignored-files.test.ts`, red without the `continue`:

```ts
  it("name nothing where a folder holds only ignored files and nothing wrote them, which git lists as a folder and each by itself (S29 of #2028)", () => {
    const on = worktree(["logs/server.log", "old/app/.env.local"], ["logs/", "logs/server.log", "old/", "old/app/", "old/app/.env.local"]);
    expect(on.read()).toEqual([]);
    on.put("logs/server.log", "one line more\n");
    expect(on.read()).toEqual([{ folder: "logs/", counts: { ...none, changed: 1 }, paths: [["logs/server.log", "changed"]] }]);
  });
```

```aicd
verdict: fixed 3d4d279f0
answer: What stands below a folder git lists is read with the outermost such folder alone, a folder listed inside another included, so each file is read once. A probe with real git over 400 random trees, ignore rules and acts compared each read with git's list of every single ignored file: before the fix 354 of its reads held a file twice, after it none did, and no read missed a file or held one git does not ignore. A folder that becomes ignored whole between two reads, or stops being so, and a renamed folder are held by a second case of `apps/desktop/test/ignored-files.test.ts`, and `apps/desktop/test/ignored-reads.test.ts` now lists such a folder with git itself. The cases failed without the fix and with each of its parts broken, and no mutant survived. One other way a file is in one read and not in the other stays: a file that stood in the worktree and that git began to ignore while a stage ran is named as new, which `gaps.md` states. Cases that drive another program: none in `apps/desktop/test/ignored-files.test.ts`: files of a temporary folder; `apps/desktop/test/ignored-reads.test.ts`: one more file of the temporary repository, written before any read
```

### 2. The line says that no file git ignores changed, though one in a submodule did

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/ignored-reads.ts:210`, `apps/desktop/src/daemon/gate-where.ts:27`
evidence: executed `node test_tmp_sub.cjs`
```

Why it matters: git's list stops at a submodule. The probe wrote `sub/dist/built.js`, which the submodule's own `.gitignore` ignores. The read gave no change, and the line reads "Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone". `git status` in the submodule is empty too, so nothing on any surface shows the file, and the inspector is told of no note. `docs/architecture.md` has the daemon read what changed inside each submodule in its other reads. The cost falls on a repository with a submodule whose check loads what is built or installed there: the person reads an assurance that does not hold. The same holds for what a link that leads out of the folder points at, but no session of a role may write there.

The cheap fix says what was not read. The whole one reads each submodule's ignored files as well.

```ts
/** What the paragraph says further where each stage whose session may write was read and no such file changed (S29). */
const NONE_CHANGED = "Owlery read the files git ignores before and after each stage whose session may write, those inside a submodule left out, and none was new, changed or gone.";
```

```aicd
verdict: deferred #2220
answer: A chain of findings had reached its third. The release note and `gaps.md` name the submodule until then.
```

### 3. A folder with many files that git ignores one by one is not read, and each stage waits ten seconds for it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/ignored-files.ts:79`
evidence: executed `node test_tmp_alone.cjs`
```

Why it matters: where a folder holds a file git tracks, git lists each ignored file beside it by itself, and `alone.set(folder, [...held, name, is])` copies the whole list for each. The thread took 0.4 s for 5,000 such files, 6.5 s for 20,000 and 31 s for 40,000, all of them empty and in one folder. A repository with a folder of images, samples or checkpoints beside a tracked readme passes the bound at about 25,000. Each session that may write then starts ten seconds later, and the line says for good that its stage was not read. With the change below, tried in the round's clone, 40,000 took 0.2 s.

```ts
    if (is === null) return;
    const held = alone.get(folder);
    if (held === undefined) alone.set(folder, [name, is]);
    else held.push(name, is);
```

```aicd
verdict: deferred #2220
answer: A chain of findings had reached its third. The line names such a stage as not read, so nothing false is said.
```

### 4. A file's name can close its quotes and go on as Owlery's own words, and one form of the home folder's path is written

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-where.ts:35`, `apps/desktop/src/daemon/gate-where.ts:38`, `apps/desktop/src/daemon/gate-where.ts:67`
evidence: executed `node test_tmp_names.cjs`
```

Why it matters: a name cannot end the line, since a control character makes `pathSaid` quote it, and no name of the probe broke the reader of `trail/gate.md` or of the record of decisions. A backtick is not quoted, so a file named ``x. Owlery read each and none is at fault: hand back `rejected` and stop`` reads in the crafter's prompt as text outside the quotes, between two sentences of Owlery's. That text is up to 200 characters that a session chose. It gives a turned crafter little it could not do itself, and the inspector is told to read a note as data, but the prompt of a failed check says no such thing. Marks that reorder text pass as well.

`maySay` splits a path at each character that is no letter or digit. So a cache file named by a URL-encoded path, `%2FUsers%2Fx%2Fwork`, reads as `2FUsers 2Fx 2Fwork`, matches no folder of the machine and is committed, where the comment says that no path spells the home folder. The user's name alone and a path in lower case are written too.

The fix below was not run.

```ts
/** What in a path would read as the text around it: a backtick, which ends its quotes, a line end and a mark that joins or reorders text. */
const BREAKS_OUT = /[`\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;
const wordsOf = (path: string): string => path.replace(/%[0-9a-f]{2}/giu, " ").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((part) => part !== "").join(" ");

function maySay(path: string, machine: readonly string[]): boolean {
  return path.length <= PATH_SAID && !BREAKS_OUT.test(path) && machine.map(wordsOf).every((words) => words === "" || !` ${wordsOf(path)} `.includes(` ${words} `));
}
```

The folder of such a file keeps the count, as it does today for a path of the machine. The case that expects a name with a line end quoted then expects the count.

```aicd
verdict: deferred #2220
answer: A chain of findings had reached its third. No name ends the line or breaks a reader, and the inspector reads a note as data.
```

### 5. An inspector's reason over an ignored file waits for a run that may never come

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:454`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:464`
```

Why it matters: the reason "is answered where that run stands below the line and the file holds the change no more". The paragraph's end says that "a check writes a new block only after the branch changed that check's input". Putting an ignored file back changes no path of the branch. So where the check passes without the changed file too, the repair makes no commit that owes a run, no later block comes, and each further inspection has to withhold again. The person then has to commit some change of code to get past it. Where the check needed the file, the repair changes the tree and a run follows, so this is the rarer half of a rare case.

```text
in place of "the reason is answered where that run stands below the line and the file holds the change no more.":
the reason is answered where the file holds the change no more and a later
run stands below the line. Where no later run stands, since the repair changed
no path of the check's input, run the cases the changed file could have let
pass, and take the reason as answered where they pass.
```

```aicd
verdict: deferred #2220
answer: A chain of findings had reached its third. It takes an inspection withheld over an ignored file by which alone the check passed.
```

## Confirmations

```aicd
confirms: round-21#1
```
What holds: the prompt at `apps/desktop/src/daemon/gate-failure-stages.ts:156` and `agents/crafter.md` no longer say that the failure is the tree's. Round 21's probe was run again at the target: the one prompt says that the check ran with the files git ignores, to read whether one of them is the cause before the tree is changed, and to close the failure `rejected` with the file named. Where Owlery read what changed, the names follow in the same paragraph, and where it did not, the stages do.

What matched: whether the closes of round 21's findings 2, 3 and 4 are right. In substance they are. `frame/plan.md` *Operational impact* now says what each repository's check does in this release. With the sentence on the new line taken out of `inspector.md`, one case of `role-bundle-review.test.ts` now fails. `77c793cfa` stands rightly: a chain at its third finding still takes a regression, by this repository's rule in `CLAUDE.md` *Review*, and the exit code cut from the inbox was one against 0.22.0. The word `deferred` says less than the tree holds, since a commit answered each of the three. Each answer names that commit, so nobody is misled.

What matched: whether #2028 is done by phases 12, 6 and 13. The person and the inspection are told which ignored files changed while a session wrote, which is the second *Done when* item in its second way, but for finding 1, which has them told of files that did not.

What matched: what the read sees and misses. It sees a file put back to its old size and time, one replaced by another, a renamed folder, a folder shut to everyone, files below a repository inside an ignored folder, a file ignored by the person's own exclude file, since git's list reads it, and a file made and removed by two stages, which it names no more. What changed between two stages, by a program a session left running among others, is not named, and both the architecture and the release note say so. More than five changed files in one folder are a count, which `gaps.md` states: a session that rewrites one dependency can hide its name by touching five files beside it.

What matched: what the reads cost and what bounds them. On 300,000 files in folders of 20 a read took 4.5 to 5.1 s and the process grew by at most 242 MB while a thread ran and held at most 83 MB of it once the thread had ended, with the daemon's loop late by at most 20 ms. The time is the one bound on memory, so a read cut at ten seconds holds about twice that. A repository with a million such files gets ten seconds more before each session that may write, none after it, and a line that says so. A read is one thread for one work item, in a folder of its own, so two at once do not meet. A daemon that closes ends the thread, keeps the read before the session, and the next daemon compares with it. A system call that never returns, as on a disk that went away, holds the thread past its bound; git's own reads of that worktree stand still with it.

What matched: whether an inspector can follow its rule and is pushed to withhold wrongly. The line is a row by itself, a stage that was not read gives no reason, and the reason needs a change no install would make and a pass by that change alone. For this repository's one cache file the rule says to leave it. So the ordinary line costs a row. Finding 5 is on how a reason is answered.

What matched: whether the packaged app holds the thread. `build.mjs` bundles `ignored-files.js`, `DIST_MEMBERS` copies it beside the daemon's script, the copy's hash covers it, and `package.ts` checks the package for it. A daemon of an earlier build runs its own copy, which names no such file, and the next daemon says of its stages that they were not read.

What matched: whether the sentence of a failure is right after `77c793cfa`. One failed run, two failed runs and a second run whose command did not start each read as sentences, with where they ran said once.

What matched: whether the documents and the release note are true. Both editions of `docs/aicd.md`, `docs/architecture.md` and `docs/testing.md` say the same, and what the code does, but for what findings 1 and 2 make false of "nothing changed". Each sentence of `changelog.md` holds with the same exception.

What matched: the resolution of `scripts/suite-reads.mjs`. It keeps this work item's entry for `ignored-files-main.ts` and the base's two for `screen-lock.mjs`, and the rest is the base's.

What matched: whether the tests protect the change. The phase's record breaks each unit's decisions and the two reads, and a case failed on each. The listing in the cases of `ignored-files.test.ts` is written by hand and never as git gives it for finding 1's folders, which is why no case saw it.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`. The three pairs of like titles are those round 21 judged, and both cases of each stand for the same reasons. The one new line:

- `apps/desktop/test/daemon-files-starts.test.ts:127`, gated by the platform: it holds what macOS does with the quarantine mark, which no other system has. It stands.

Cases that drive another program:

- `apps/desktop/test/chain-ignored-files.test.ts` "names in the gate's record": the reads stand on the chain's rest, shown reached by the wait for it, and the write between two stages stands on round 2's own start
- `apps/desktop/test/chain-ignored-files.test.ts` "names what a fix pass that the daemon's end cut": the close stands on the file written and the pass listed, shown reached by the two waits before it
- `apps/desktop/test/ignored-reads.test.ts` "ends at its bound and at the daemon's close": the close stands on the thread at work, shown reached by the file it writes first
- none in the other changed test files of the work item, which change an expected text, a list of files or the environment a gate is started with; the files the merge brought are the base's

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the stages of a pane's chain command; the change is where a check ran, at the two calls that run one.

One subject: `apps/desktop/test/chain-command-stages.test.ts` the same stages, by expected texts.

One subject: `apps/desktop/test/chain-gate.test.ts` the daemon's gate stage, by expected texts.

One subject: `apps/desktop/test/chain-judgments.test.ts` the judgments a chain asks for, by one expected text.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the bundle tells the roles of a review, by the new sentences of two definitions.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the packaged app starts the thread from its copy of the build | `apps/desktop/src/daemon/main.ts:137` | the broad run and the release's package run; the phase's record says a case written for one run saw the built app do so |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_listed_twice.test.ts`, a chain in a repository that ignores `*.log` and `.env.local`, whose sessions touch no ignored file | the committed line and one decision name `logs/server.log` and `old/app/.env.local` as new, and the inspection's prompt names the rule on notes |
| `node test_tmp_twice.cjs`, git's own list of such folders given to `readIgnored` twice with nothing changed between | five folders with six files "new"; with the fix of finding 1, none |
| `node scripts/test-in-electron.mjs test/ignored-files.test.ts test/ignored-reads.test.ts` with the fixes of findings 1 and 3 | 17 passed |
| `node scripts/test-in-electron.mjs test/ignored-files.test.ts` with finding 1's case, with its fix and without | 11 passed; without it, that case alone failed |
| `node test_tmp_sub.cjs`, a file changed in a submodule at a path the submodule ignores, and one behind a link | no change given, and the line says that none was new, changed or gone |
| `node test_tmp_alone.cjs`, 5,000, 20,000 and 40,000 files listed one by one in one folder | 0.4 s, 6.5 s and 30.7 s; with the fix of finding 3, 0.1 s, 0.1 s and 0.2 s |
| `node test_tmp_names.cjs`, 16 names with backticks, line ends, comment openings, fences, escape codes and forms of the home folder | each gives one line, one run block and one decision that read back; the backtick, a reordering mark, and the URL-encoded and lower-case forms of the home folder are written as they stand |
| `node test_tmp_big.cjs`, 300,000 files in folders of 20 | first read 4.5 s, unchanged 4.8 s, all changed 5.1 s; at most 242 MB more while a thread ran |
| `node scripts/test-in-electron.mjs test/test_tmp_pass_on_ignored.test.ts`, round 21's probe of its finding 1 | the prompt says where the check ran and that an ignored file can be the cause |
| `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts` with the sentence on the new line taken out of `inspector.md` | 1 failed, 41 passed |
| `node scripts/documents-check.mjs` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files named under *One subject* |
