# Review round 53: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: e1e30531f, fixes e69132901..e1e30531f
```

This is a verifying round, run by the proofer that wrote rounds 51 and 52. From them it carries where each subject lives; each verdict below was reached again at the target. Every home named here is made up.

## Findings

### 1. A path on a disk whose name ends with a lone digit, such as `Backup 1`, is cut in two and names a file that is not there

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/machine-paths.ts:124`, `apps/desktop/src/daemon/machine-paths.ts:126`, `apps/desktop/test/machine-paths.test.ts:94`
evidence: executed `node scripts/test-in-electron.mjs test/zz-rule.test.ts test/zz-write.test.ts`, the case "prints", and the same case with `test/machine-paths.test.ts` over the fix below
regression: round-52#1
recurs: round-52#1
```

Why it matters: a name may now be one letter or digit long and still count as none, and what stands before it is read back to the last space only. So these longer paths change, and round 52's rule met none of them:

| Text | What the rule writes |
|---|---|
| `/Volumes/Backup 1/Users/ada.b/x` | `/Volumes/Backup 1~/x` |
| `file:///Volumes/Backup%202/Users/ada.b/x` | `file:///Volumes/Backup%202~/x` |
| `/Volumes/Backup 1/Users/ada.b/trees/owlery/greet/src/a.ts:3` | `/Volumes/Backup 1/src/a.ts:3` |

macOS puts such a digit after a space when it mounts a second disk of one name. `gaps.md` and the changelog give a copy of the home on another disk, `/Volumes/Backup/Users/…`, as the example of a path that stays whole, so both are false of the same disk mounted second. The comment of `begins` names a folder of one letter that holds the whole path, and not the last word of a longer name. The name of the account is hidden in each, so the harm is a place a reader cannot open, which is why this is `should`. It is the defect of round-51#2 in a narrower text.

No tool the rule was widened for puts a digit there: git's side, an option and Markdown's emphasis take a letter or none. The percent escape is always two signs, and the rule reads up to four, which is how `%202` passes. The fix takes the digit out of both patterns and holds the percent escape to two signs. It was run: the three texts stay whole, every other text of the case comes out as at the target but `foo%20ba/Users/ada.b/x`, which stays whole too, and `test/machine-paths.test.ts` with the two added texts is green. Without the fix those two are changed, as the table shows. What it leaves is a disk whose name ends with a lone letter, such as `/Volumes/Disk B`, which reads like git's side; the comment of `begins` and the row of `gaps.md` on a longer path owe it a word.

```ts
// machine-paths.ts
const begins = (side: boolean): string => `(?:(?<![${NAMED}.]/*)|(?<![${NAMED}./])(?:[-+@_]${side ? "*" : "+"}\\p{L}?|~~)|\\\\(?:[a-z]|[ux]?[0-9A-Fa-f]{2,4})|%(?:[a-z]|[0-9A-Fa-f]{2})|\\[[0-9;]*[A-Za-z]|${ADDRESS}/*)`;
const PARTED = new RegExp(`(?<=(?<![${NAMED}./\\\\%]|\\u001b\\[)\\p{L}|${ADDRESS})`, "uy");

// machine-paths.test.ts, at the end of the text of "a longer path that holds the home's":
//   , /Volumes/Backup 1${HOME}/x and file:///Volumes/Backup%202${HOME}/x

// The comment of begins: "a name has two letters or digits" becomes "a name has a digit, or two letters",
// "after signs with one letter or digit at most" becomes "after signs with one letter at most", and its last sentence reads:
//   What it takes with the rest is a folder whose name, or whose name's last word, is one letter.
```

```aicd
verdict: deferred #2006
answer: It is the third finding of one chain (round-51#2, round-52#1), and from there a fix pass takes the open `must` findings alone. No person has met it, the account's name stays hidden, and the cost is a path in a record that leads nowhere, so it is a line of #2006 and no issue of its own. `gaps.md` and `changelog.md` now say what happens on such a disk.
```

## Confirmations

```aicd
confirms: round-52#1
```
What holds: every text of round 52's table now gives way, and so do `/@fs` and a named host in `file://`. Of 300,000 made-up texts of such parts, none held a home that round 52's rule met and this one leaves, and none changed at a second pass. Texts of 1 MB took 19 ms at most. A path of the repository after git's letter or an address keeps its `/`. Git's path in a folder at the disk's top, `a/app/page.ts`, stays where the home or the checkout is `/app`. Finding 1 is what the one digit takes with it.

```aicd
confirms: round-52#2
```
What holds: round 52's case, run again, leaves the three rows as the session wrote them after the refused write, and the next commit holds each once. The caller gets the first refusal, also where the write back fails, and no write is told. A cut that fails after a whole write is put back the same way. Beside the two ways `gaps.md` names, a commit can take a mixed text only where the daemon is killed inside one write, or where a program of the person's own adds the file to a commit in that moment.

What matched: the fix diff does what the closes say and nothing else, read whole from `e69132901` to the target. The sentences changed in `trail/phases/phase-8.md`, `record-writer.ts` and `whole-file.ts` are true. Those of `gaps.md` and `changelog.md` are true but for finding 1's disk.

Cases that drive another program: none in `apps/desktop/test/machine-paths.test.ts`: functions on a text; none in `apps/desktop/test/record-writer.test.ts`: functions on files in the case's own process, with the system's write stood in for

One subject: `apps/desktop/test/build-stages.test.ts` its cases are all over the build's stage and its record's commit, as round 51 found, and this range leaves it alone.

One subject: `apps/desktop/test/cut-commit.test.ts` its cases are all over how a kept commit is finished or taken back, and this range leaves it alone.

One subject: `apps/desktop/test/role-bundle-review.test.ts` its cases are all over the sentences the reviewing roles are given, and this range leaves it alone.

The command `case-candidates.mjs --new origin/release/next` printed one line for the branch's cases, `paired bodies`, which names "keeps %s" of `apps/desktop/test/machine-paths.test.ts:89` beside cases of other files. It stands, as round 52 found: no other file's case calls this rule.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the target, which the broad gate answers | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/gate.md` | the orchestrator |
| The commits a session makes itself, which phase 9 takes | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/zz-rule.test.ts test/zz-write.test.ts` in the clone, with round 52's rule beside the target's | some 90 texts printed, the 300,000 compared, and the refused write of round 52 |
| the same case over a checkout at `/app` and at `/root` | `a/app/p.ts` stays; `+b/app/p.ts`, `@a/app/p` and `[a/app/p.ts](x)` lose the folder's name, which the rule of round 52 left; no folder on a person's Mac that Owlery works in stands there by default |
| `node scripts/test-in-electron.mjs test/zz-rule.test.ts test/machine-paths.test.ts` over finding 1's fix | 40 passed; the texts that came out otherwise are the three of the finding and `foo%20ba/Users/ada.b/x` |
