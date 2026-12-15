# Review round 3: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

```iadd
target: 2d855f01c, fixes 4e319397e..2d855f01c
```

This is a verifying round. It reviewed the branch's commits since round 2's target: `dc1126818`, `3b1cbae81` and `2d855f01c`. Of these, only `3b1cbae81` changes code, and only in two test files. `git diff --quiet 4e319397e 2d855f01c -- apps/desktop/src apps/desktop/build.mjs apps/desktop/package.json apps/desktop/role-bundle` exits 0, so the app, the daemon and the build are the code round 2 reviewed. The base has moved to `671c95094` (#1272), which the branch has not merged. That move changes 20 files, and none of them is a file the branch changes. The round read the whole diff against the base for the record and the two commands below. It reviewed as code only the fix diff.

In this record `<root>` is the branch's worktree, `<clone>` is this round's clone at the target, outside the repository, `<scratch>` is this round's scratch folder, and `<fix scratch>` is the scratch folder of round 2's fix pass. `<name>` is the third field of the constant `QUARANTINE` in `apps/desktop/test/daemon-files-starts.test.ts` at `4e319397e`: the name of another company's product, which this record does not write. The search for it is written so that it reads the name from that commit:

```
git grep -n -i -w -e "$(git show 4e319397e:apps/desktop/test/daemon-files-starts.test.ts | grep -o 'QUARANTINE = "[^"]*"' | cut -d';' -f3)" <commit> -- .
```

Carried from earlier rounds and not established again:
- Where the copy's units stand in `apps/desktop/src/main/daemon-files.ts`.
- The readers of a build, which `frame/design.md` *Grounding* lists under **Read and measured at `6d3193b3c` for round 1's findings**.
- Round 1's break of the reading of `script` in `apps/desktop/src/daemon/discovery.ts`, on which the `paired` line below stands.

Round 1's finding 2 was closed `deferred #1271`. It stands deferred, #1271 holds it, and this round does not write it up again.

## Findings

### 1. The round-2 record names the product that round 2's finding 1 removed from the test

```iadd
severity: must
kind: unforeseen defect
location: `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/rounds/round-2.md:19`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/rounds/round-2.md:22`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/rounds/round-2.md:36`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/rounds/round-2.md:119`
evidence: executed the search of this record's opening at `2d855f01c`, which printed these four lines of `round-2.md` and no other tracked line, and the same at `origin/release/v0.8.0`, which printed nothing; executed `git log --format='%h %s%n%b' origin/release/v0.8.0..HEAD` piped to the same `grep -i -w`, which printed nothing; read `CLAUDE.md` *Framing and research*, the rule that opens "No other product is named in this repository or its tracker"
reopens: round-2#1
```

Why it matters: the close of round 2's finding 1 does not hold for the finding's class. The fix changed the test, and the branch still names the product in four lines of the round-2 record:
- the `evidence:` line of finding 1 (`:19`), whose search command holds the name twice;
- the opening of the grounds (`:22`), which quotes the constant's old value;
- the close's `answer:` (`:36`), which repeats the search command;
- the row of `## Probes` (`:119`), which repeats the command.

`CLAUDE.md` *Framing and research* says that a record describes another product by the job a person does there, "and call it another tool, never by its name". The rule names a record among the texts it binds, and this product is not one Owlery runs or works with. The base names it nowhere, so the branch adds every place that names it.

Round 2's finding asked the fix pass to read the work item's records as well. The close's `answer:` says that this search "prints only round 2's own quotation of the line", so the fix pass saw the instance and left it. The work item's records reach the release branch with the squash merge and stay in its history after the settle removes them. That is why the instance counts as the defect and not as a quotation outside it.

The record does not need the name. A search that reads the name from `4e319397e` finds the same lines, and the record can quote the value with a placeholder. This finding is the second of its chain (round-2#1, then this finding), not the third. It is located in the work item's records alone.

The fix is a new commit that edits `round-2.md`. It adds one sentence to the record's second paragraph, after the sentence that defines `<fix scratch>`:

```
`<name>` is the third field of the constant `QUARANTINE` in `apps/desktop/test/daemon-files-starts.test.ts` at `4e319397e`, the name of another company's product, which this record does not write.
```

It then replaces the name with `<name>` in each of the four lines:
- `:19`: `git grep -n -i -w <name> -- ':!agentory'` and `git grep -n -i -w <name> origin/release/v0.8.0 -- ':!agentory'`;
- `:22`: `"01c1;6b0e4dd7;<name>;1B05CFE4-3B3A-4BC6-81A7-722FAAD761AD"`;
- `:36`: `git grep -n -i -w <name> -- ':!agentory'`;
- `:119`: `git grep -n -i -w <name> -- ':!agentory'`.

Each placeholder stands inside backticks in the middle of its line, so no prose line opens with `<`. After the edit, the search of this record's opening, run at the fix's commit, prints no line. This record writes no instance of the name: its search reads the name from `4e319397e`.

```iadd
verdict: fixed 51eeded0b
answer: The record quoted the product in four lines and in the constant's quoted value; `2b97f0c16` and `51eeded0b` write `<name>` there, with one sentence defining it, and `grep -rn -i <name>` over the work item's directory prints nothing at `51eeded0b`. The change touches the work item's records alone.
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: each row of the `it.each` group of `copyHash` at `apps/desktop/test/daemon-files.test.ts:384-399` builds one stand-in app folder, reads its hash, makes its change, and asserts that the hash now differs. No row asserts anything about a second folder any more. Only the case at `:408` asserts that two folders of the same files at two places give one hash. This is S14's *Verifiable how* cell exactly (`frame/design.md:133`): one case for each kind of difference, one case for `daemon.js`, and one case for two folders.

The row of the symbolic link still holds its fact with one folder. It writes under `base/store`, and `standInApp` links `app/node_modules/ws` there (`:69-77`). `copyHash` follows that link through `statSync` (`apps/desktop/src/main/daemon-files.ts:49`).

The fix replaced no mechanism, the defect is no race, and the finding holds no `recurs:` line. So the close owes none of the lists of a fix's class. The case at `:408` also keeps its assertion of 64 hexadecimal characters, which the case at `apps/desktop/test/daemon-files-app.test.ts:212` makes too. That is one shared assertion inside a case that holds a fact of its own, so the case still covers something its group does not.

Executed: this round broke the seam that the fix narrowed, in `<clone>`. It made `copyHash` hash each member of `dist/` by its absolute path. The case at `:408` failed on that break, and it was the only case to fail (`## Probes`). The fix pass's mutation run printed 7 mutants, 7 red, and none survived (`<fix scratch>/mutate-hash.txt`, read as a claim). Its log names no mutant by its number, so the list of seven in the close is the fix pass's word. The break above re-runs the mutant that bears on the narrowed fact. A mutation score shows the unit is tested, not that it is safe.

What matched: the change still does what the issue asks, and the fix diff takes nothing from it. The app's source, the build script, the package manifest and the role bundle are the bytes round 2 reviewed (the `git diff --quiet` of this record's opening). Executed in `<clone>/apps/desktop` at the target: `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/daemon-files-starts.test.ts test/discovery.test.ts test/daemon-client.test.ts test/daemon-client-reads.test.ts test/daemon-restart.test.ts` ran 6 files and 79 cases, and all passed. `test/daemon-restart.test.ts` among them ran in the `app` layer.

What matched: what worked before still works. The fix diff changes the cases of `copyHash` and the value that the case of S11 writes, and nothing else under `apps/`. The case of S11 writes `QUARANTINE` with `xattr -w` and reads only whether the copy carries the attribute, so the new value holds the same fact. Read: `apps/desktop/test/daemon-files-starts.test.ts:118-128` and `git diff 4e319397e 2d855f01c -- apps/`.

What matched: the tests protect the change at the seam the fix diff touches. The fix splits no module. It narrows each row of `copyHash` by the assertion of two places, and the break above shows that the case at `:408` fails without that fact. The new value of `QUARANTINE` narrows nothing the case reads.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.

What matched: the case candidate `gated` at `apps/desktop/test/daemon-files-starts.test.ts:122`, `it.runIf(process.platform === "darwin")`, stands. The case writes and reads `com.apple.quarantine` with macOS's `xattr`, which only macOS has. The copy that the attribute matters for is made only on macOS.

What matched: the case candidate `paired` of `apps/desktop/test/discovery.test.ts:44` and `:57`, with 14 of 20 title words shared, stands. The first case asserts the three states of the `build` field and never a `script`. The second asserts the three states of the `script` field, with a `build` that does not change. Round 1's break of the reading of `script` failed the second case alone (carried).

## Nits

| What differs | Location |
|---|---|
| The correction made at `dc1126818` for round 2's nit added "as the building machine holds them" and "there". The same sentence still ends "and an app never runs an earlier package's copy whose `daemon.js` happened to match its own". The correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-15 says that two packages built from the same files on one machine share one build where their packager copied the modules differently. So a later app of that kind runs the earlier package's copy, and "never" does not hold there. A reader of the pull request body takes no other step either way. | `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app batch, `OWLERY_BACKGROUND=1 pnpm run test:app`, with the `build.mjs` of `9ef825d30`. No record of the work item shows that batch run since that change. This round judged that it does not need the batch before the broad gate: the fix range changes no file the built app is built from (the `git diff --quiet` of this record's opening), and round 2's run of `test/daemon-files-app.test.ts` already holds the built script's hash. The work item's first broad gate runs every built-app file. | `apps/desktop/build.mjs` | the orchestrator, at its broad gate |
| `pnpm run typecheck` at `3b1cbae81`. The fix pass's output (`<fix scratch>/typecheck.txt`, read) holds the command's header and no error line, and it holds no exit code. Contract rule 2 keeps the run from this round. | `apps/desktop/test/daemon-files.test.ts`, `apps/desktop/test/daemon-files-starts.test.ts` | the orchestrator, at its broad gate |
| Whether the fix pass of round 2 labelled the suite `unverified` in its hand-back. No record of the work item holds the hand-back. | `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/rounds/round-2.md`, the closes of findings 1 and 2 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop/src/main/daemon-files.ts:57`, `add(join(dist, name), name)` replaced by `add(join(dist, name), join(dist, name))` with the `Edit` tool, then `node scripts/test-in-electron.mjs test/daemon-files.test.ts -t copyHash` in `<clone>/apps/desktop`, and the line restored afterwards | Exit 1. 1 case failed, "gives one hash for two stand-in app folders of the same files at two places, as 64 hexadecimal characters", and the 9 other cases of `copyHash` passed. `git -C <clone> status --porcelain` printed nothing after the restore. Output in `<scratch>/break-absolute.txt`. |
| `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/daemon-files-starts.test.ts test/discovery.test.ts test/daemon-client.test.ts test/daemon-client-reads.test.ts test/daemon-restart.test.ts` in `<clone>/apps/desktop` at the target | Exit 0. 6 files, 79 cases passed: `logic` 3 files, `process` 2 files, `app` 1 file. Output in `<scratch>/narrow.txt`. |
| The search of this record's opening, at `2d855f01c` and at `origin/release/v0.8.0` | Four lines at the target, all in `round-2.md` (`:19`, `:22`, `:36`, `:119`), and none at the base (finding 1). |
| `git diff --name-only` of the base's move, from the merge base to `origin/release/v0.8.0`, compared with the files the branch changes | 20 files moved in the base, and none of them is a file the branch changes. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | No file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Two lines: `gated` at `apps/desktop/test/daemon-files-starts.test.ts:122`, and `paired` of `apps/desktop/test/discovery.test.ts:44` and `:57`. Each is judged under `## Confirmations`. |
