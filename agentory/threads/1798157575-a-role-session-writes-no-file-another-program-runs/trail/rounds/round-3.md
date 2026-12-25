# Review round 3: 1798157575-a-role-session-writes-no-file-another-program-runs

```aicd
target: 9d5eb392f, fixes 8ad9c1dc0..9d5eb392f
```

A verifying round by the proofer of round 2, resumed. It read the record of round 2 with its closes, then the fix diff of `2ce009b35`, `b9b87b42c` and `44de8998c` with the code it calls, then what the range changed in `frame/design.md`, `frame/plan.md`, `gaps.md` and `changelog.md`. Carried and not established again: where the subject's units stand, and that the launcher runs in a clone whose two dependency folders are copies. Each verdict below was reached at this target.

## Findings

### 1. A path of the index that leaves the folder, by `..` or past a link, has the daemon read a file of the person's own, and the decision says that it changed

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/run-files.ts:198`, `apps/desktop/src/daemon/run-files.ts:172`, `apps/desktop/test/run-files.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_run_files_3.test.ts --reporter=default` and `node scripts/test-in-electron.mjs test/test_tmp_run_files_3b.test.ts --reporter=default`, in `apps/desktop` of the round's clone; `node test_tmp_git_nested.mjs`, case D; `git show 8ad9c1dc0:apps/desktop/src/daemon/run-files.ts`, line 160
recurs: round-2#1
```

Why it matters: the unit is `readRunFiles`, where the first findings of rounds 1 and 2 stood, so this is the third finding there. Row N6 of `frame/design.md` promises that a link which leads outside the worktree and the git folder is read by its text alone, and that what changes behind it is not marked. Both editions of `docs/architecture.md` give the reason: that place can be a folder of the person's own that holds credentials. `follows` keeps that for a link the read meets. The paths git lists are not held to it. `visits` joins each listed path to the folder and reads what stands there (`run-files.ts:150`), and git lists what the index holds, which a crafter's commands write.

Probe P3 took one command git offers: with a real folder `q/.vscode` and a link `q/.vscode/k` to a folder outside the worktree, `git update-index --add --cacheinfo` put the path `q/.vscode/k/credentials` in the index. The read held `q/.vscode/k`, by its text, and `q/.vscode/k/credentials`, by the bytes of the file outside. After that file changed, the decision reads "The build of phase 1 ended with `q/.vscode/k/credentials` changed since Owlery read the worktree before it". Probes P1 and P2 wrote an index by hand whose one path is `x/.vscode/../../../person/secret.txt`: git 2.54.0 lists it as written, and the read and the decision name the file outside, in the worktree's own index (P2) and in the index of a checkout below `.claude/worktrees/` (P1).

So a stage whose commands the sandbox refuses the person's credential places learns from the committed record whether a file there stands and whether it changed between two reads, and the daemon, outside the sandbox, opens that file. The bytes go nowhere but a hash in the run folder. The line of the top-level read stood before this pass, at line 160 of `run-files.ts` at `8ad9c1dc0`, and is the build's; the pass added the second place at `run-files.ts:172`, in the checkout it reads by git's list. No round before this one gave the read such an index.

```ts
// apps/desktop/src/daemon/run-files.ts, beside `listedBy`. The names are the round's.
/** Whether a path git listed in `folder` stands below it by that path: it holds no part `..`, and no folder above the entry is a link. Git lists such a path only from an index entry `git add` would not make. */
async function standsBelow(folder: string, path: string): Promise<boolean> { // NAME NOT IN TREE
  const parts = path.split("/");
  if (isAbsolute(path) || parts.includes("..")) return false;
  // Each folder above is read by `lstat`, which follows no link, so letter case and Unicode form are the volume's to match.
  for (let above = 1; above < parts.length; above += 1) {
    const entry = await lstat(join(folder, ...parts.slice(0, above))).catch(() => null);
    if (entry?.isSymbolicLink()) return false;
  }
  return true;
}

// in `walks`, for a checkout's list:
      for (const from of checkout) if (isRunFile(from) && (await standsBelow(folder, from))) await visits(`${path}/${from}`, `${at}/${from}`, through);
// at the end of `readRunFiles`:
  for (const path of [...listed, ...stood]) if (isRunFile(path) && (await standsBelow(top, path))) await visits(path, path, []);
```

What the lines it changes handle, each kept: a listed path that is itself a link of the class still reaches `follows`, since only the folders above the entry are held; a path of `stood` below a link the earlier read followed is skipped here and is read through that link, which git still lists; a path whose folder is gone is left to `visits`, which holds nothing for it. Such an entry of the index is still named as `staged` by its path, which reads no file. Owed with it: a case of `apps/desktop/test/run-files.test.ts` for the entry past a link, made with `git update-index --add --cacheinfo`, in the worktree and in a checkout below `.claude/worktrees/`, which expects the link alone in the read and no edit once the file behind it changed. The path with `..` needs an index written by hand; the round's probe file holds one.

```aicd
verdict: fixed 4acd7e9f7
answer: `standsBelow` stands as the round wrote it, before both places where a listed path reaches `visits`, and before the paths an earlier read held. Of those, one whose folder became a link that leads outside was read through that link before, and is now named as removed. The other two ways to `visits`, a folder's own entries and what stands behind a link the read follows, take names a folder gives and go through `follows`. An index entry that leaves its folder is named `staged` by its path alone, in the worktree's own index. Cases hold the path with `..` and the path past a link, each in the worktree and in a checkout below `.claude/worktrees/`, and the folder that became a link. Each reads with a bound the file outside would pass, so a read that opened it would fail, and expects no edit once that file changed; each was seen red with the check removed. With the same commit: `GIT_ALLOW_PROTOCOL` with no transport stops the fetch where git does not read `GIT_NO_LAZY_FETCH`, which a case holds; N8 of `frame/design.md` says so in place of the nit's words; and a commit that changed a file's mode alone is no longer said to change the file.
location: `apps/desktop/src/daemon/run-files.ts`, `apps/desktop/test/run-files.test.ts`, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/design.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: round 2's probe ran again at the target. A linked worktree at `.claude/worktrees/a` with a changed source file gives its `.vscode/tasks.json` and the top's `.mcp.json` and no source file, untracked or ignored. With 50,200 files in its `node_modules` the read took 190 ms, where it took 7,003 ms, and the read past the old bound names `.mcp.json`. An entry `.git` that git cannot list by, or by which git reads another folder as its top, sends the read file by file (`run-files.ts:100`), by the case at `run-files.test.ts:264`. A repository at a folder of the class inside the checkout is still read file by file, by `.claude/skills/own/run.sh` of the case at `:247`. The `answer:` lists what the replaced lines handled. Finding 1 names what the fix's own list of paths lets through.

```aicd
confirms: round-2#2
```
What holds: with `runFilesChanged` kept by `withoutLive`, the case "holds neither the files that changed nor those it was allowed to write once a stage that followed a cut one failed" of `chain-run-files-live.test.ts` failed on that field.

```aicd
confirms: round-2#3
```
What holds: with `".zed"` taken out of `RUN_NAMES`, the case "holds the names of the class and no other" failed, on the English edition first.

What matched: git in a checkout a session's command wrote runs no command, with the installed git 2.54.0. The probe set, in such a checkout's own configuration, each key of git's configuration that names a command or a file git writes: `core.fsmonitor` there and through `include.path`, `core.pager`, `pager.ls-files`, `pager.rev-parse`, `core.editor`, `core.sshCommand`, `core.gitProxy`, `core.askPass`, `credential.helper`, `core.alternateRefsCommand`, `diff.external`, the three of `filter.x`, with a `.gitattributes` that names it, two aliases under the commands' own names, `uploadpack.packObjectsHook`, `trace2.normalTarget` and `trace2.eventTarget`, four hooks in the hooks folder and one named by `hook.probe.command`, with the untracked cache and the split index on. The three commands of `checkoutLists` ended with exit 0, no command ran and no trace file stood. A sparse index whose folder's tree is gone, in a checkout whose remote is an `ext::` command, ran nothing under `GIT_NO_LAZY_FETCH`, and the same listing without it ran the remote's command, so the guard is what holds. The list of keys is a sample of git's configuration, made from its manual's keys that name a command.

What matched: what such a checkout lists. A file that stands is in the index, untracked or ignored, and the two listings print all three, so a path the index names beside the files changes nothing: an entry `.git` that names another repository's git folder listed the file that stands and one that does not, and wrote nothing in that folder. A file in a folder the sparse index holds as one entry was listed as untracked. A folder of another name that the checkout's ignore rules name whole is one entry and is not walked, as N8 says of the worktree itself.

A named pipe where git reads holds a command until `GIT_LIMIT_MS`, ten minutes: as the checkout's `config` or `HEAD` it holds `rev-parse`, and as its index, an ignore file or the file `core.excludesFile` names it holds both listings. `checkoutLists` then gives none and the checkout is read file by file, so a stage's reads cost ten minutes each and name what stands. The same pipe as an ignore file of the worktree itself holds the listing the build made, so this is no state the pass opened, and it is in the hand-back.

So no state stands open that the read by git alone makes. Weighed all the same: a walk of the checkout's folders for the names of the class runs no git there, so it reads no configuration, no index and no ignore file, and no pipe holds it. It would name too much, each `.vscode` a package ships in the checkout's `node_modules`, at every install, unless it skips that folder by name, and then too little, whatever is put below a folder of that name. It visits every folder of the dependencies, 14,368 entries in this repository's own worktree, at each read. Finding 1's hold closes what the list lets through at less cost, and the worktree's own list, which the walk would not replace, needs that hold either way.

What matched: the three small changes, each by its case. The index and a commit are read without the mode (`run-files.ts:208`), by the case at `run-files.test.ts:314`; a file is hashed in parts (`:219`), by the same case's file that differs in its last byte; `objects` and `logs` are left out behind a link to the git folder itself and read where a link leads into one of them (`:176`), by the case at `run-files.test.ts:304`.

What matched: the records the range changed. Rows N6, N8 and N10 and the items of `## Rule changes` say what the code does, each `to:` and `check:` stands in its file, and `node scripts/documents-check.mjs` passed. The nits of round 2 are rewritten in place. Row 4 of `gaps.md` names the orchestrator and is open.

One subject: `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/daemon-role-sessions.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/view-line.test.ts` each hold the subject round 2 named for it; this pass changes none of them.

Case stands: `apps/desktop/test/role-session-run-files.test.ts:73`, printed `gated`, and `apps/desktop/test/view-line.test.ts:484`, printed `paired`, each as round 2 judged it; this pass changes neither.

## Nits

| What differs | Location |
|---|---|
| "Git runs there with no command that the checkout's configuration names" holds for a git that reads `GIT_NO_LAZY_FETCH`. In its place, after it: "A git that does not read `GIT_NO_LAZY_FETCH` would still fetch an object the checkout lacks." | `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Which git the daemon runs on a person's machine, and whether each one Owlery supports reads `GIT_NO_LAZY_FETCH`. A git that does not read it runs the remote's command of a checkout that lacks an object, outside the sandbox. The round ran git 2.54.0 alone. | `apps/desktop/src/daemon/run-files.ts:97` | the orchestrator: the oldest git the app supports, and a line of its report |
| Where the installed Claude Code puts a worktree it makes for a session started in a linked worktree. | `apps/desktop/src/daemon/run-files.ts:83` | the orchestrator, as in round 2 |
| The whole suite at the target. | `gaps.md` row 1 | the orchestrator, by the broad run |
| The run on the real path over this pass. | `gaps.md` row 4 | the orchestrator, whose run is under way |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_run_files_3.test.ts --reporter=default`, in `apps/desktop` of the round's clone; the file is kept in the round's scratch folder. It writes an index by hand and calls `readRunFiles`, `runFileEdits` and `runFilesDecision`. | Exit 0. P1, the index of a checkout below `.claude/worktrees/` with the path `x/.vscode/../../../../../../person/secret.txt`: the read holds that path below the checkout, and the decision says it changed. P2, the worktree's own index with `x/.vscode/../../../person/secret.txt`: the same. |
| `node scripts/test-in-electron.mjs test/test_tmp_run_files_3b.test.ts --reporter=default`, the same way. | Exit 0. P3: the read holds `q/.vscode/k` and `q/.vscode/k/credentials`, and the decision reads "The build of phase 1 ended with `q/.vscode/k/credentials` changed since Owlery read the worktree before it". |
| `node test_tmp_git_nested.mjs`, a script of the round's scratch folder with an empty folder there as its one word. It runs the three commands of `checkoutLists` with the installed git, no global and no system configuration, in checkouts it makes. | Exit 0, git 2.54.0. A, the keys the confirmation lists: three exits 0, nothing ran. B, a sparse index with a tree gone and an `ext::` remote: nothing ran, and without `GIT_NO_LAZY_FETCH` the remote's command ran. C, a named pipe as `config` or `HEAD`: no answer from any of the three in 4 s; as the index, an ignore file or the file of `core.excludesFile`: `rev-parse` answered and neither listing did. D, the index written by hand: the listing printed the path with its `..` parts. E, an entry `.git` naming another repository's git folder: the listing printed `.mcp.json` and that repository's `theirs.txt`, and that git folder's listing did not change. |
| In case B's checkout, with `deep/.vscode/tasks.json` made in the folder the sparse index holds as one entry: the two listings of `listedBy` under `GIT_NO_LAZY_FETCH=1`. | The first printed `deep/.vscode/tasks.json`, `.mcp.json` and `tracked.txt`. |
| `git update-index --add --cacheinfo 100644,e69de29bb2d1d6434b8b29ae775ad8c2e48c5391,q/.vscode/k/credentials`, then the first listing of `listedBy`, in a new repository of the scratch folder where `q/.vscode/k` is a link to a folder beside it. | Exit 0, and the listing printed `q/.vscode/k` and `q/.vscode/k/credentials`. |
| Round 2's evidence again, two breaks at once with a case of its own each: `runFilesChanged` kept by `withoutLive`, and `".zed"` taken out of `RUN_NAMES`; then `node scripts/test-in-electron.mjs test/test_tmp_run_files_2.test.ts test/chain-run-files-live.test.ts test/run-files.test.ts --reporter=default`; both lines restored after the run. | Exit 1. Failed: the case of H4 and L7 on `runFilesChanged`; the case of D1; and the case of N8 at `run-files.test.ts:247`, which writes `.zed/tasks.json`. Round 2's probe printed for N1 the checkout's `.vscode/tasks.json` and `.mcp.json` alone, and for N2 a read of 190 ms and no failed read. |
| `python3 -I test_tmp_rule_changes.py`, round 1's script, and `node scripts/documents-check.mjs`, at the clone's top | Each `to:` and `check:` stands and each `from:` is gone; exit 0. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | The six files and the two lines of round 2. |
