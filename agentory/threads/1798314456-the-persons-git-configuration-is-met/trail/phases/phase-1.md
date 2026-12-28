# Phase 1: 1798314456-the-persons-git-configuration-is-met

## What this phase found

### Departures from the frame

- **`renamed-branch.ts` is a further caller that held its own copy of the rule's options.** It merged after the frame was drawn, so R1 and *Removes* do not name it. Its `--no-show-signature` went with the others. Judged against *Scope* item 4.
- **`merge-resolution.ts#resolutionDiff` asks for `-U3` itself, beyond the three reads *Scope* item 3 names.** Its text goes into a prompt too, and with `diff.context` at 0 it lost its lines around a change.
- **Code that read a rename in a list which now never holds one went.** That is the handling of `R` and `C` entries in `commit-reads.ts#uncommittedPaths`, and of entries of type `2` in `chain-command-drops.ts`. *Removes* names neither. Judged against H1, by which such a list names both paths.
- **`changedOutside` gives its text with `--no-renames`, as before this phase**, so a moved file is a removal and an addition there. H1's "a diff's text shows it as one move" holds for the texts of `roundChanges` and `diffBetween`, whose callers ask for no other form.
- **A case of `branch-since-base.test.ts` went.** It held `log.showSignature` for one reader, and the case of A1 in `git-past-settings.test.ts` reads that reader and the others under the setting.

### Choices the plan left to the build

- The rule's options stand directly after the command's name, before those of `submodule-pointers.ts` and the caller's own. A caller's later option wins, so a reader that needs another form asks for it.
- `settle.ts#git` and `github.ts#gitOut` apply this rule alone, and not the submodule rule. Neither reads a path from its `log`.
- The callers' `--no-renames` went from the lists and the statuses. It stays on `diff-tree` and `diff-index`, which the rule gives nothing, on the texts that show a move as two files, and in `merge-resolution.ts#COMMAND`, whose words then match the check's command and the one `docs/aicd.md` states.

### What the rule gives no option for

- `trailer.separators` has no option in git, so a `log` whose format holds `%(trailers` is started with `-c trailer.separators=:`.
- `--no-relative` and the encoding of `blame` change no reader's output today and stand for the next reader, since every reader starts at the worktree's top and the reader of `blame` takes ids. The encoding of `rev-list` keeps the subjects that `submodule-look.ts#commitsHeld` prints with it; the other readers of `rev-list` take ids, parents and counts. The case of the arguments holds these options, and no case over a repository does.
- `branch-rename.ts#renameBranch` looks in git's log of the rename for one whole line. A signature's check stands on lines of its own there, so `--no-show-signature` changes no answer of it, and the encoding does where the new name is outside ASCII.
- `merge-resolution.ts#COMMAND`'s `--no-renames` repeats what the rule gives, so no case can fail without it.

- A probe started the commands of the daemon's readers with the rule, in a repository whose configuration held 290 settings one at a time, each at up to 39 values. Eight settings still changed what a command printed. Six are of the kinds the frame leaves to the person, or change only what no reader takes: `core.abbrev`, `diff.<driver>.binary`, `core.bigFileThreshold`, `core.quotePath` in a text, `mailmap.file` and `blame.showRoot`. `diff-text.ts` reads the seventh, `diff.suppressBlankEmpty`, both ways. The eighth is `versionsort.suffix`, which orders `git tag` and stands outside the rule's commands: `earlier-releases.ts` gives its own value, and a person's value is added to it.

### What the next phase needs

- A `git log`, `show`, `diff`, `status`, `rev-list` or `blame` that phase 2 adds goes through a start that applies `pastSettings`. The header of `git-past-settings.ts` names the five.
- `apps/desktop/test/daemon-run.ts#watchedGit` counts a command whatever options stand before its name. A stand-in that matches git's arguments by position misses a `log` with trailers, whose first argument is `-c`.

### The cases shown able to fail

A10, A11 and A12 were seen red with the daemon's source and the check's module as they stood before the phase. The two files' other four cases hold in both.

```
agentic red --from 4a1eef8a9 --timeout 900 --tests "node apps/desktop/scripts/test-in-electron.mjs test/pr-check-moved-files.test.ts test/chain-command-drops.test.ts" apps/desktop/src/daemon pr-check/lib/merge_resolution.py
agentic red: red (exit 1 with the paths as 4a1eef8a9 holds them, exit 0 at HEAD afe88fc00; 0 of 2 paths did not stand at 4a1eef8a9, and 1 files of HEAD's were taken out; 16.3s): a file HEAD holds under the paths did not stand at 4a1eef8a9, so a case that loads one fails at its import whatever the change did; read the failing line above
```

Each option of the rule was taken out alone under the case of A1 to A8. Three of the 16 changes survived.

```
agentic mutate apps/desktop/src/daemon/git-past-settings.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace '"--no-color", ' '' --replace '"--no-ext-diff", ' '' --replace '"--no-textconv", ' '' --replace '"-O/dev/null", ' '' --replace '"--src-prefix=a/", "--dst-prefix=b/", ' '' --replace '"--inter-hunk-context=0", ' '' --replace ', "--no-relative"' '' --replace '["--no-show-signature", UTF8,' '[UTF8,' --replace 'UTF8, "--root"' '"--root"' --replace '"--root", ' '' --replace '"--no-follow", ' '' --replace ': "--find-renames"' ': "--no-renames"' --replace '? "--no-renames"' '? "--find-renames"' --replace 'return ["--no-renames"]' 'return []' --replace '["-c", "trailer.separators=:"]' '[]' --replace '? [UTF8] : []' '? [] : []'
agentic mutate: 16 mutants, 13 red, 3 SURVIVED, 0 with no verdict (114.2s)
```

The survivors were `--no-relative`, `--no-follow` and the encoding of `rev-list` and `blame`. The repository of the case then gained a record that a commit moved in, and `--no-follow` fails it. The case of the arguments fails without the other two.

```
agentic mutate apps/desktop/src/daemon/git-past-settings.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace '"--no-follow", ' ''
red: the cases failed against the mutation (exit 1) (12.5s)
```

```
agentic mutate apps/desktop/src/daemon/git-past-settings.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'directly after'" --replace ', "--no-relative"' '' --replace '? [UTF8] : []' '? [] : []'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

The logs of `build-stages.ts#droppedBy` and `branch-rename.ts#renameBranch` joined the case after the inspection. The first change of the first run takes the signature's option from the log of a merge's message, and it is red. The first change of the second run takes the encoding from the log of the rename, and it is red. The second change of each takes the signature's option from the log of the rename. It survived, and it is equivalent: the check's lines never equal the one line looked for, and a log with no entry prints no check.

```
agentic mutate apps/desktop/src/daemon/git-past-settings.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace '...toldOf(command, own),' '...toldOf(command, own).filter((arg) => arg !== "--no-show-signature" || !own.includes("--format=%B")),' --replace '...toldOf(command, own),' '...toldOf(command, own).filter((arg) => arg !== "--no-show-signature" || !own.includes("--format=%gs")),'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (23.8s)
```

```
agentic mutate apps/desktop/src/daemon/git-past-settings.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace '...toldOf(command, own),' '...toldOf(command, own).filter((arg) => arg !== UTF8 || !own.includes("--format=%gs")),' --replace '...toldOf(command, own),' '...toldOf(command, own).filter((arg) => arg !== "--no-show-signature" || !own.includes("--format=%gs")),'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (20.2s)
```

Each start of git without the rule:

```
agentic mutate apps/desktop/src/daemon/bounded-git.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace 'pastSettings(namingPointers(args))' 'namingPointers(args)'
red: the cases failed against the mutation (exit 1) (11.3s)
```

```
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace 'pastSettings(args)' 'args'
red: the cases failed against the mutation (exit 1) (13.1s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace 'pastSettings(args)' 'args'
red: the cases failed against the mutation (exit 1) (12.3s)
```

```
agentic mutate apps/desktop/src/daemon/release-close-github.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace 'pastSettings(namingPointers(args))' 'namingPointers(args)'
red: the cases failed against the mutation (exit 1) (75.2s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-drops.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-command-drops.test.ts" --replace 'pastSettings(namingPointers(' '((x: string[]) => x)(namingPointers('
red: the cases failed against the mutation (exit 1) (20.8s)
```

Each `-U3`, and the check's `--no-renames`:

```
agentic mutate apps/desktop/src/daemon/commit-reads.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace 'git(worktree, ["diff", "-U3", ...range]' 'git(worktree, ["diff", ...range]' --replace 'git(worktree, ["diff", "-U3", ...args]' 'git(worktree, ["diff", ...args]'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (103.5s)
```

```
agentic mutate apps/desktop/src/daemon/round-commits.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace '"-p", "-U3",' '"-p",'
red: the cases failed against the mutation (exit 1) (20.6s)
```

```
agentic mutate apps/desktop/src/daemon/merge-resolution.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts -t 'under each setting'" --replace '"--format=", "-U3"]' '"--format="]'
red: the cases failed against the mutation (exit 1) (19.3s)
```

```
agentic mutate pr-check/lib/merge_resolution.py --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/pr-check-moved-files.test.ts" --replace '    "--no-renames",
' ''
red: the cases failed against the mutation (exit 1) (28.2s)
```

### The runs

`node apps/desktop/scripts/tests-reading.mjs <the changed paths>` names 624 of the 906 test files for `git-past-settings.ts`, and every one for `scripts/suite-reads.mjs`, where this phase added one name. The files of the first list and the readers of the check, under the four layers below `app`, ran in two batches with `node scripts/test-in-electron.mjs <files>`, and the built-app files with `OWLERY_BACKGROUND=1 pnpm run test:app`. The 273 files below `app` that only the second listing names did not run.

- The first batch, 151 files, failed in three cases, in `branch-since-base.test.ts`, `chain-start.test.ts` and `daemon-reads-branches.test.ts`. Each counted or held git by the place of an argument, and the options now stand there. After the repair the three files ran again in the second batch, and the files that import the changed helper `watchedGit` and count a command by it ran there too.
- The second batch, 394 files, ended with 0: 389 passed and 5 skipped as a whole.
- The built-app files ended with 0: 84 passed and 13 skipped as a whole.

Cases that drive another program:

- `apps/desktop/test/chain-branch-name.test.ts` "waits for a session that began to work once the chain's turn had opened": the start of the proofer's session at line 163 stands on the chain's turn past its check of the sessions, shown reached by the hold at its read of the head's routing, line 162; the read of the commits at line 166 stands on the chain's answer that a session works, line 165; the read of the first stage's commits at line 169 stands on the chain at rest, line 168
- `apps/desktop/test/chain-gate.test.ts` "starts no command where the head moved": the commit or the loose file at line 529 stands on the gate's turn past its read of the head, shown reached by the hold at its read of the commits after the round, line 528; the read of the stages and of the runs at lines 532 and 533 stands on the chain stopped, line 531
- `apps/desktop/test/chain-pull-request.test.ts` "sends no merge from a read of the watch that took the head before the person's change of the route was committed": the hold of `gh` at line 935 stands on the change's commit under way, shown reached by the hook's file, line 933; the hook's release at line 939 stands on the watch's read held at `gh`, line 936; the reads of the head and of the merges at lines 941 to 946 stand on the start held at its count, line 940, and on the answer to the lists' read, line 945; the release of the inspector at line 950 stands on the second inspection's start, line 949
- `apps/desktop/test/chain-route-change.test.ts` "commits nothing in a turn past its read of the head": the change of the route at line 102 stands on the turn past its read of the head, shown reached by the hold at round 1's list of paths, line 100; the read of the stages and the commits at lines 108 and 109 stands on the chain at rest, line 107
- `apps/desktop/test/chain-route-left.test.ts` "is not committed by the chain until that act ends": the push at line 162 stands on the chain at its last read before the commit, shown reached by the hold, line 161; the release of that read at line 164 stands on the push holding the worktree's turn, line 163; the reads at lines 171 and 172 stand on the push's answer, line 170, and the chain stopped, line 171
- `apps/desktop/test/chain-start.test.ts` "reads the branch again once the chain rests": the daemon's close at line 169 stands on the read of the branch after the chain's rest, shown reached by the hold at its `log`, line 167
- `apps/desktop/test/chain-start.test.ts` "commits no person's word by itself while the chain runs and a round comes next": the reversal at line 367 stands on the chain's turn in round 1 with no session at work, shown reached by the hold at round 1's list of paths, line 365; the reads of the commits from line 376 on stand on the chain at rest, line 375
- `apps/desktop/test/chain-start.test.ts` "writes the row of a framer's answer the record owes": the write of the person's answer at line 407 stands on the same hold, line 405; the reads of the commits from line 410 on stand on the chain at rest, line 409
- `apps/desktop/test/chain-word-during-build.test.ts` "given between two builds is committed alone": the person's word at line 177 stands on the chain's turn after phase 1's record, shown reached by the hold at its read of the head's routing, line 175; the reads of the commits at lines 180 and 181 stand on round 1's record, line 179
- `apps/desktop/test/chain-word-during-build.test.ts` "is committed, and the build starts, only once that session": the start of the session at line 224 stands on the turn past its question whether a session works, shown reached by the hold at its read of the head's record, lines 222 and 223; the read of the prompts at line 227 stands on the chain's answer that a session works, line 226; the read at line 230 stands on round 1's record, line 229
- `apps/desktop/test/chain-word-during-build.test.ts` "holds the chain in no loop": the person's word at line 240 stands on the chain's start under way, shown reached by the hold `duringStart` waits for, line 105; the read of the commits at line 242 stands on round 1's record, line 241
- `apps/desktop/test/daemon-archive.test.ts` "reads a work item's record while an archive that removes its folder": the write of the block at line 115 stands on the archive before its store, shown reached by the hold at its count, line 114; the read at line 119 stands on the archive's answer, line 118
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused while the archive": the person's words at line 301 stand on the archive under way, shown reached by the hold, line 300; the restore from line 305 on stands on the archive's answer, line 304
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused where the archive begins while git is asked where the worktree stands": the archive at line 334 stands on the press at its question to git, shown reached by the hold, line 333; the press's release at line 336 stands on the archive at its copy, line 335; the second press at line 341 stands on the archive's answer, line 339
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused for a batch that names the work item while the archive": the batch at line 387 stands on the archive under way, shown reached by the hold, line 386; the second batch at line 391 stands on the archive's answer, line 390
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused for a batch whose second work item's archive begins": the archive at line 408 stands on the batch at its question to git, shown reached by the hold, line 407; the batch's release at line 410 stands on the archive at its copy, line 409
- `apps/desktop/test/daemon-hand-save.test.ts` "refuses a save that arrives while a chain's start reads whether the chain can start": the save at line 200 stands on the start inside its checks, shown reached by the file `heldStatus`'s monitor writes, line 199; the release of the start at line 203 stands on the save asked, shown reached by the answer to the lists' read, line 202
- `apps/desktop/test/daemon-line-comments.test.ts` "holds a send that comes while a chain's start makes its checks": the send at line 455 stands on the start inside its checks, shown reached by the hold at its count, line 453; the start's release at line 458 stands on the send behind it in the worktree's turn, line 457
- `apps/desktop/test/daemon-open-pull-request.test.ts` "has a press asked for during a chain's start wait for the start's checks": the press at line 344 stands on the start inside its checks, shown reached by the hold at its read of the paths no commit holds, line 343; the start's release at line 346 stands on the press queued in the worktree's turn, shown reached by `queuedIn`, line 344; the reads at lines 351 and 352 stand on the chain at rest, line 350
- `apps/desktop/test/daemon-pull-request-retry.test.ts` "starts no stage, no role session and no gh": the commit at line 183 stands on the press judged and the start inside its check, shown reached by the hold at its count, line 181; the reads from line 187 on stand on the chain at rest, line 186
- `apps/desktop/test/daemon-reads-build-commits.test.ts` "sends the count of a head that moved only with the reading of that head": the pin at line 310 stands on the read of the new head under way, shown reached by the hold at the walk of the count, line 309; the read at line 315 stands on the lists' answer, line 314
- `apps/desktop/test/daemon-reads-build-commits.test.ts` "tells every client at once of a count of every commit that changed while the head stayed": the end of git's refusal at line 334 stands on the first reading with no count, shown reached by the wait at line 333; the read at line 336 stands on the message that holds a count, line 335
- `apps/desktop/test/daemon-word.test.ts` "commits nothing where the worktree leaves its branch after a word was written": the detaching of the head at line 262 stands on the word written and its commit under way, shown reached by the hold at its read of the record, line 260; the reads from line 269 on stand on the daemon's words about it, line 267, and on its close, line 268
- none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/chain-command-drops.test.ts`, `apps/desktop/test/git-past-settings.test.ts`, `apps/desktop/test/merge-drops.test.ts`, `apps/desktop/test/pr-check-moved-files.test.ts`: git, a function of the daemon or the chain command, each read after it returned; `apps/desktop/test/daemon-branch-facts.test.ts`, `apps/desktop/test/daemon-reads-build-commits.test.ts`'s other changed cases: a daemon whose answer to a read of the lists each assertion waits for; `apps/desktop/test/daemon-run.ts`: a helper that counts the git commands a stand-in noted
