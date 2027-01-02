# Review round 51: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: aa55db6b3 against origin/release/next
```

This is the first round of phase 8. The work item's other parts hold the lower numbers on branches of their own, and none of them was read. `<scratch>` is this round's scratch directory. Every home named here is made up.

## Findings

### 1. After a stage whose session may write, a record that git's attributes give no diff still names the home at the head

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/respelled-records.ts:92`, `apps/desktop/test/respelled-records.test.ts:160`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_paths2.test.ts`, its case "a head file that git's attributes give no diff"
```

Why it matters: S26 promises H5's spelling in every text file of the work item's directory at the head, one the session committed itself among them. `docs/architecture.md` promises "every line of each text file". `respelledHead` finds the files with `git grep -I`. Git takes a file for binary there where the repository's attributes say `-diff` or `binary`, whatever its bytes are. A repository that writes `agentory/** -diff`, so that its pull requests fold the records, gets no look over the head at all. In the probe the crafter's record kept the home at the head and on the disk, the commit held `gaps.md` alone, and nothing said so.

The flag decides nothing that the code after it does not decide. `respelledEntry` reads each file git names and leaves what is no UTF-8 or holds a null byte (`textOfBytes`). With `-a` in its place the same probe gave `in ~/a`, kept the file with a null byte as it was, and `test/respelled-records.test.ts` passed. No case holds the attribute. The line below, put into the case it names, turned that case red with `-I` and green with `-a`.

```ts
// respelled-records.ts, respelledHead: git's attributes can call a text binary, and `respelledEntry` leaves what is none.
const { code, stdout, stderr } = await gitWith(worktree, ["grep", "--no-recurse-submodules", "--no-color", "-a", "-l", "-z", "-F", ...searched.flatMap((each) => ["-e", each]), "HEAD", "--", `:(literal)${directory}`], "");

// respelled-records.test.ts, in "leaves no text file of the work item's directory …", before its `on.session()`:
on.write(".gitattributes", "agentory/** -diff\n");
```

```aicd
verdict: fixed f9c9f17db
answer: `git grep` reads each file with `-a`, and `respelledEntry` decides what is text, as before. The sweep's case has the repository's attributes say `agentory/** -diff`, and was seen red with `-I`. The other git calls of the phase were read for the same: `cat-file`, `ls-tree` and `hash-object --stdin` with no path ask no attribute, filter or setting; `git add` runs a filter the attributes name, and what follows from it stands in `gaps.md` *Not done*. The same commit takes two limits of the round. A respelled file is now written into the file that stands (`record-writer.ts#rewriteRecordFile`), so a program that holds it open to append loses nothing; the case "stay the files that stand" was red with the file replaced. What the replaced write handled: a link at or above the path is refused, kept by "changes no file through a link above it"; the write is told to `onRecordWrite` and the mode stays, kept by "changes the text of a file that stands in the file itself"; a second name of the file is not written through and a file its owner cannot write is changed, kept by "puts another file in the place of one that has a second name"; what another program wrote while git answered stays, kept by "keep what another program wrote while git read the head's text"; a reader never meets a half-written file, dropped, since the read and the write stand in one turn of the daemon's thread and the loss of a program's text weighs more. A program that writes at a place of its own instead of the file's end still leaves null bytes, which `gaps.md` names with the staged change. No mutant of this fix survived. Cases that drive another program: none in `apps/desktop/test/respelled-records.test.ts`, functions in the case's own process, a file the case holds open itself, and git commands that end before the case reads on; none in `apps/desktop/test/record-writer.test.ts`, functions in the case's own process
location: `apps/desktop/src/daemon/respelled-records.ts:93`, `apps/desktop/src/daemon/record-writer.ts:141`, `apps/desktop/test/respelled-records.test.ts:199`, `apps/desktop/test/record-writer.test.ts:54`
```

### 2. A path that holds the home's path further in is cut in two, so a finding's place names a file that is not there

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/machine-paths.ts:125`, `apps/desktop/test/machine-paths.test.ts:83`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_paths.test.ts test/test_tmp_paths2.test.ts`, the cases "lookalikes" and "a place by its whole path, before the rule and after it"
```

Why it matters: the issue's second *Done when* item asks that the change of the text does not make a record's reader read another thing than the agent wrote, and S27 asks for the same file and line. `found` asks that a path opens there only of a folder directly below the disk's top. Every other folder is met wherever its letters stand. With the home `/Users/ada.b` the rule gave:

- ``location: `test/fixtures/Users/ada.b/a.ts:3` `` became `test/fixtures~/a.ts:3`. The reader takes it with no refusal, and the crafter is sent to a file the repository does not hold.
- `https://example.com/Users/ada.b/x` became `https://example.com~/x`, another address.
- `/Volumes/Backup/Users/ada.b/x` became `/Volumes/Backup~/x`. By the same lines a file of the worktree on such a disk loses the `/` too, and reads `/Volumes/Backupsrc/a.ts`.

It comes seldom: the repository, an address or another disk has to hold the account's own folder by its full path. The severity is the one a *Done when* item that is not met takes.

The fix below gave all three back as written and still met `-I/Users/ada.b/x`, `file:///Users/ada.b/x`, `HOME=/Users/ada.b`, `host:/Users/ada.b/x` and `(/Users/ada.b)`. `test/machine-paths.test.ts`, `test/machine-paths-readers.test.ts` and `test/respelled-records.test.ts` passed with it. It has one price: a copy of the home on another disk then keeps the account's name, as every folder Owlery does not know does. macOS also reaches the home itself as `/System/Volumes/Data/Users/<account>`, so the fix adds that spelling to the folder list. With the whole fix in place `test/machine-paths.test.ts` fails in one case alone, "is in each text the rule changes", whose list of `searchedFor` gains the new spellings and is written again with the fix.

```ts
// machine-paths.ts
/** What finds one spelling, where a path opens: not inside a longer one, such as `src/app` or `test/fixtures/Users/ada`, but after an option's one letter, as in `-I/Users/ada`. */
function found({ folder, as }: Spelling): string {
  const starts = `(?<![${NAMED}.])`;
  const opens = folder.lastIndexOf("/") === 0 ? starts : `(?:${starts}|(?<=${starts}-[A-Za-z]))`;
  return `${opens}${escaped(folder)}${ENDS}${as === null ? GOES_ON : ""}`;
}

// machine-paths.ts, spellings(): macOS shows the disk of the homes at a second place.
for (const each of [resolve(folder), real(resolve(folder))]) if (each !== "/") for (const at of [each, `/System/Volumes/Data${each}`]) if (!found.has(at)) found.set(at, as);

// machine-paths.test.ts, a row of "keeps %s":
["a longer path that holds the home's", `test/fixtures${HOME}/a.ts:3, https://example.com${HOME}/x and /Volumes/Backup${HOME}/x`],
```

```aicd
verdict: fixed e050b5283
answer: Every folder is met only where a path begins with it, by a rule on what stands before it: no sign of a file's name and no `.`, with any `/` between passed over. A path also begins after a run of `-`, `+` or `@` that opens a word, an option's one letter, an escaped sign such as `\n`, a terminal's colour, and the host of an address that names a file of this machine, so the fix is wider than the one the round gives. `/System/Volumes/Data` before a folder is known. The price stands in `gaps.md`, in the changelog and in `docs/architecture.md`. The same commit takes two limits of the round: the home the system holds for the account is known beside `HOME`, and a text is walked three times at most. What the replaced loop handled: what is left of a path that closes up into another folder's gives way too, kept by "leaves a text it gave as it is". The cost is held by "walks a text the same few times", which counts the signs handed to `String.replace` and no time, and was red with the loop put back. Of 16 mutants one survived, the account's home left out where Owlery's own two folders stand in it; the line added in 0053a16d3 to "writes Owlery's own two from the home where they stand in it" turns it red. Two sentences of `trail/phases/phase-8.md` are false of HEAD since this commit: "Without `HOME` it takes the account's", where HEAD knows both, and "A home directly below the disk's top, such as `/root`, is met only where a path opens", where HEAD asks that of every folder. Cases that drive another program: none in `apps/desktop/test/machine-paths.test.ts`, `apps/desktop/test/machine-paths-readers.test.ts`: functions on a text
```

### 3. `issue.md` names files that do not exist while the prompts call it the issue as GitHub gave it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/stages-before-build.ts:213`, `apps/desktop/src/daemon/issue-record.ts:86`, `apps/desktop/src/daemon/issue-record.ts:144`, `apps/desktop/src/daemon/chain/prompts.ts:567`, `apps/desktop/role-bundle/agents/inspector.md:56`, `docs/aicd.md:107`, `docs/aicd.ko.md:107`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_paths2.test.ts`, its case "the record of an issue at the work item's creation"; executed `git grep -nE "issue.{0,60}(as it stood|as GitHub gave|as .gh. gave)|holds as it stood then" aa55db6b3 -- docs apps/desktop/src apps/desktop/role-bundle`
```

Why it matters: an issue that says "The log is /Users/ada.b/.claude/projects/-Users-ada-b-code-app/x.jsonl" is committed as `~/.claude/projects/-home-code-app/x.jsonl`. An agent can read `~`, and it cannot read `-home-code-app`: no such folder stands. A file of the main checkout and the same file of the worktree both become `src/a.ts`, so an issue that compares the two says nothing. The pane's agent is told "The issue as GitHub gave it" and the inspector "as `gh` gave it", and nothing in the file says that Owlery wrote it another way. So an agent that follows the issue looks for a file that is not there, and nothing tells it why.

`gaps.md` *Not done* names the change and gives no reason the harm is accepted. Owlery already has the way for such a change: where a character of GitHub's text gives way to a sign, the record says once what the sign stands for (`SIGN_SAYS`, `docs/architecture.md` *What each session loads*). With one such sentence in the file the prompts can stay as they are. The search is a sample: a sentence in other words escapes it. It also printed `apps/desktop/src/daemon/chain/routing.ts:180`, whose "as it stood then" speaks of the time and can stay.

The fix was not run. The bytes of the sentence count against the record's limit as those of `SIGN_SAYS` do.

```ts
// issue-record.ts
/** What the record says once where the rule of the machine's folders changed the title, the body or a comment it keeps. */
export const FOLDERS_SAY =
  "Owlery wrote the folders of the person's machine another way in this record. `~` stands for the home, and `-home` for the home's name in a project's folder of Claude Code. A path in the worktree or in the main checkout stands from the repository's top, and `$OWLERY_WORKTREES` and `$OWLERY_RUN_DIR` stand for Owlery's own two folders. The issue's page holds each path as it was written.";

// issueRecordText takes the rule as a last parameter, `respell: Respell = (text) => text`, and gives it the title,
// the body and each comment before `seenText`. Where one of the texts it keeps comes out changed, `FOLDERS_SAY`
// stands after `SIGN_SAYS`' place, and `room` counts its bytes wherever any shown text changes.

// stages-before-build.ts#recordIssue
[record, issueRecordText(issue, now, REPOSITORY_FILE_BYTES, recordRespelling(worktree))]

// docs/aicd.md, the row of `issue.md`, after "with a sign in the place of what a person cannot see (…)":
// ", and the folders of the person's machine written as docs/architecture.md *Records are committed to the repository* states, which the record then says". The same in docs/aicd.ko.md.
```

```aicd
verdict: fixed 984ec5d8c
answer: The record says once, below its first block and after the sentence on signs, what stands for each folder (`FOLDERS_SAY`), where the title, the body or a comment it keeps named one, and the sentence counts against the record's limit. It says that `-home` is the home in the name Claude Code gives a project's folder. The pane and the inspector are told "as it stood" and that the file says where Owlery wrote a part of it otherwise. The rows of `docs/aicd.md` and its Korean twin followed in 587734e2c, and `docs/product.md` and its twin in 24f55b36c. The round's search, run again at 24f55b36c over the tree, prints `issue-record.ts:9`, `daemon-creation.ts:270` and `chain/routing.ts:180`, which speak of the time; `issue-record.ts:154`, `chain/prompts.ts:567` and `docs/aicd.md:107`, which are the new words; `release-take-on.ts:54`, which speaks of a milestone; and `daemon-chain-run.ts:612`, which speaks of a release. An `issue.md` of an earlier version and the record of a batch of comments follow the rule and do not say so, which `gaps.md` names. No mutant of this fix survived. Cases that drive another program: none in `apps/desktop/test/issue-record.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`: functions on a text; none in `apps/desktop/test/stage-records.test.ts`, `apps/desktop/test/respelled-records.test.ts`: functions in the case's own process, and git commands that end before the case reads on
location: `apps/desktop/src/daemon/stages-before-build.ts:214`, `apps/desktop/src/daemon/issue-record.ts:32`, `apps/desktop/src/daemon/issue-record.ts:151`, `apps/desktop/src/daemon/chain/prompts.ts:567`, `apps/desktop/role-bundle/agents/inspector.md:56`, `docs/aicd.md:107`, `docs/aicd.ko.md:107`, `docs/product.md:78`, `docs/product.ko.md:78`
```

### 4. The policy's sentence says a commit names no folder of the machine, and a folder Owlery does not know stays

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:473`, `docs/architecture.ko.md:473`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_paths2.test.ts`, its case "an unknown folder stays"; executed `git grep -n "names no folder of the person's machine\|folder of the machine" aa55db6b3 -- docs`
```

Why it matters: the paragraph opens with "names no folder of the person's machine in a line it adds to a record". `/Volumes/clients/acme/notes.md` and `/USERS/ADA.B/x` both stay in such a line. The changelog and `gaps.md` name both limits, and this paragraph, which outlives them, lists what stays and leaves these out. A later change that reads the policy takes the records as free of every folder and builds on that. The search found the sentence in this paragraph alone of the English documents, and the Korean edition states the same.

```text
docs/architecture.md, the first sentence:
**A commit of Owlery's that records a stage or a person's word names none of the folders Owlery knows of the person's machine in a line it adds to a record: the home, the repository's checkouts and Owlery's own two.**

and after "and a path that only begins like one of them stays.":
So does a folder Owlery does not know, such as one on another disk, and a folder in another spelling, such as in letters of another case or with each `/` escaped.

docs/architecture.ko.md, the first sentence:
**단계나 사람의 말을 기록하는 Owlery의 커밋은 기록에 더하는 줄에서 사람의 컴퓨터에 있는 폴더 가운데 Owlery가 아는 것을 말하지 않습니다. 홈, 저장소의 체크아웃, Owlery의 두 폴더입니다.**

and after "그 폴더와 앞부분만 같은 경로는 그대로 둡니다.":
다른 디스크의 폴더처럼 Owlery가 모르는 폴더와, 대소문자가 다르거나 `/`를 이스케이프한 것처럼 다르게 적힌 폴더도 그대로 둡니다.
```

```aicd
verdict: fixed 587734e2c
answer: The lead sentence names the folders Owlery knows, as the round gives it, and the paragraph says that an unknown folder, another spelling and a longer path that holds a known folder stay, and that the last still names the account. The round's search, run again at 24f55b36c over `docs`, prints `docs/roadmap.md:83` alone, the row of release 0.10.2, which speaks of a screenshot. The read of the range found one more sentence that phase 8 had made false: that Owlery writes a proofer's answer unchanged. 24f55b36c corrects it in both editions of the document, in the prompt of a round, in the proofer's definition, in `the-round-record.md` and in two comments of the code. Cases that drive another program: none in `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: functions on a text
location: `docs/architecture.md:473`, `docs/architecture.ko.md:473`, `docs/architecture.md:467`, `docs/architecture.ko.md:467`
```

## Confirmations

What matched: whether the change does what the issue asks, in the cases its words cover, but for findings 1 to 3. A path under the home, in the worktree, in the main checkout and in Owlery's own two folders gives way in a stage's answer, a file a session left, a file a session committed itself, a word of the person's, a comment batch, a kept commit and a commit in a checkout.

What matched: whether every commit of a record by Owlery is reached. The list was made from the commands that make a commit (`"commit"` and `commit-tree` as git arguments in `apps/desktop/src`), and from each caller of `commitPaths`, `commitRecords`, `commitSwept`, `commitRecord` and `judgmentCommit`. `worktree-stands.ts#commitPaths` and `release-settle-worktree.ts#judgmentCommit` hold every commit of a record's text. The others are the setup, the move from an earlier form, an adoption, the person's own commit and save, two settles that remove records or move versions, the merge of the base in `take-base.ts`, and the unpushed `shared-state.ts`.

What matched: whether what worked before still works. No session's answer is compared with a raw text after the change: the store, the question, the step, the kept commit and the record hold one spelling (`daemon-chain-stage.ts:487`, `stage-commit.ts:212`, `chain-command-left.ts:91`). The inspector's question is known by a hash of `inspection.md` that is taken from the text as committed. A place by the worktree's whole path was refused before and reads now, as the build says. A place by another path of the home, such as `~/notes.md:3`, now reads too, where its whole path was refused. It names no file of the repository, and a relative path that stands nowhere was read before as well.

What matched: whether the tests protect the change. The build's breaks cover each place the rule is called from, one break each. The one seam with no case is `git grep`'s `-I`, in finding 1.

What matched: whether a file somebody writes at that moment keeps its text. The read, the check and the write stand in one turn of the thread, and a change made while git answered is read again. Loose text of the person's in a swept file stays on the disk. The one exception is a program that holds the file open and goes on appending: the write replaces the file, so what the program adds later goes to the old one. See the probes. A daemon's stage starts its commit once its session has ended, so this needs a program left running in the background.

What matched: what the rule costs. 15 MB of text took 40 ms, and 10 MB that names no folder 3 ms. A head of 400 records and one of 15 MB, each naming the home, took 7 s, two git processes a file, and held the thread for 41 ms at most. That look comes once, since the next one finds nothing.

What matched: the changelog's sentences hold against the code, its title with its limits under *What to know*, but for findings 1 and 2.

The case candidates of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each line judged:

- `paired`, 15 tokens, "keeps %s" of `apps/desktop/test/machine-paths.test.ts` beside cases of other files: it stands. The pair is the shape "a call gives the expected text". Each case is over another function, and this one alone holds what the rule leaves.
- `paired`, 43 tokens, the cases at lines 99 and 112 of `apps/desktop/test/machine-paths.test.ts`: both stand. The first holds that a home directly below the disk's top is met only where a path opens, and the second that the rule runs until nothing changes. Read against the rule, each fails with its own part taken out and the other kept.

One subject: `apps/desktop/test/build-stages.test.ts` its cases are all over the build's stage and its record's commit, and the ten lines added hold the commit of a build's questions.

One subject: `apps/desktop/test/cut-commit.test.ts` its cases are all over how a kept commit is finished or taken back, and the change extends one of them.

Cases that drive another program:

- `apps/desktop/test/chain-machine-paths.test.ts` "name no folder of the machine once the stage $is is committed": the reads at lines 110 to 114 stand on the chain at rest, shown reached by `ended` at line 109
- `apps/desktop/test/chain-machine-paths.test.ts` "name none in the commit of what a build left that failed": the reads at lines 121 and 122 stand on the failed stage's commit, which is made before the stage is listed as failed, shown reached by `chain(1, "stopped")` at line 120
- `apps/desktop/test/chain-machine-paths.test.ts` "name none where the daemon's end cut the commit": the reads at lines 127 to 130 stand on the first daemon closed, shown reached by `chain(1, "stopped")` and `close()` in `cutAt`; the reads at lines 134 to 137 stand on the chain at rest, shown reached by `ended` at line 133
- `apps/desktop/test/daemon-route-commit.test.ts` "writes `routing.md` back as it stood where the commit fails": the read of the routing between two tries stands on a try held before it writes, shown reached by `waiting()`; the read of the new grounds stands on the commit made, shown reached by the count of commits before it
- `apps/desktop/test/daemon-wait-word.test.ts` "leaves both files as they stood where git refuses the commit": the reads of both files stand on the word refused and on the word done, shown reached by each answer awaited right before
- none in `apps/desktop/test/machine-paths.test.ts`, `apps/desktop/test/machine-paths-readers.test.ts`: functions on a text; `apps/desktop/test/respelled-records.test.ts`, `apps/desktop/test/machine-paths-commit.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/merge-pass-stages.test.ts`, `apps/desktop/test/release-settle-worktree.test.ts`: functions in the case's own process, and git commands that end before the case reads on

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this target | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator's broad run |
| Whether a path reaches a commit a crafter's session makes itself, the rest of the issue's first *Done when* item | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` *Phases*, row 9 | the round of phase 9 |

## Probes

Each command ran in `apps/desktop` of a clone under `<scratch>`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_paths.test.ts`, "attributes": a head with `agentory/** -diff` and `*.txt binary`, then `commitSwept` | both records still name the home at the head, and git lists no change |
| the same, "lookalikes": the rule over paths that hold or resemble the home | `test/fixtures~/x.ts:3`, `/Volumes/Backup~/x` and `https://example.com~/x`; `/Users/Shared`, `/root/x` and a sibling worktree's own name stay |
| the same, "staged and loose": a person staged one change of a record at the head and made another, then `commitSwept` named another file | the disk keeps both changes by the rule; the head holds its own line respelled; the staged change is no longer staged and stands on the disk |
| the same, "appending": a program holds a record open to append while `commitSwept` runs | what it wrote before the commit stays; what it wrote after is not in the file |
| the same, "crlf": `core.autocrlf` is `true` and the record has `\r\n` | the head holds `\n`, the disk `\r\n`, and git lists no change |
| the same, "cost" | the figures of the confirmation above; a text made so that each pass closes one path into the next took 9 ms at 5 KB, 154 ms at 20 KB and 2.7 s at 80 KB, and needs the worktree's path to be known to its writer and short |
| the same, "another home": `HOME` names another folder than the account's | the rule takes `HOME`'s alone, so a path under the account's own home stays |
| `node scripts/test-in-electron.mjs test/test_tmp_paths2.test.ts` | a place by the worktree's whole path: refused before the rule, `src/a.ts:3` after it; `recordIssue` commits `-home-code-app` and no sentence that says so; `/Volumes/clients/acme/notes.md` stays |
| the same with `-a` in place of `-I` and the opening of finding 2, beside `test/machine-paths.test.ts`; then `test/respelled-records.test.ts test/machine-paths-readers.test.ts` | the record reads `in ~/a`, the three paths of finding 2 stay, and every case passed |
| `node scripts/test-in-electron.mjs` over two files at a time, for what reads the sources the last two commits of the source changed: `machine-paths` `respelled-records`, `cut-commit` `machine-paths-commit`, `chain-machine-paths` `worktree-stands`, `chain-stage-cut` `chain-build-cut`, `session-commits` `stage-commit-kept`, `chain-session-records` `chain-session-commits`, `build-stages` `merge-pass-stages`, `chain-build` `chain-inspection`, `session-record` `round-commits`, `chain-judgments` `chain-start`, `gate-failure-stages` `chain-command-comments`, `pr-check-records` `left-steps` | each run exited 0 |
| `node scripts/test-in-electron.mjs test/respelled-records.test.ts -t "leaves no text file"` with `agentory/** -diff` in the case's repository | with `-I` the case fails at `frame/design.md`, which still names the home; with `-a` it passes |
