# Phase 4: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### Departures and choices

- **`daemon-made-accounts.test.ts` is unchanged, where *Scope* item 4a of `frame/design.md` and row 4 of `frame/plan.md` *Phases* ("six test files") count it among the files that fail on a slow machine.** Its three reads of an added account stand after the message that the sign-in ended. `apps/desktop/src/daemon/daemon-accounts.ts#endAdd` sends that message on the same connection, after the lists that carry the account, so the sign has already come. A wait there would hide a daemon that sends the two the other way round, which `#endAdd` promises not to do. The file passed with the lists of a handed-over folder sent 2 s late, and failed with the lists of an ended sign-in sent 50 ms late. So the phase mends five test files.
- **`daemon-record-reads-pane.test.ts` read too early at two more places than *Scope* item 4c names.** The daemon reads git after a client's hello and can send lists for it, and the case counted them among the lists the decision sent, so it now waits for that read first. The daemon also reads git every 3 s, and those lists carry the decision too: with the send in `apps/desktop/src/daemon/daemon-record.ts#decided` taken out, the case still passed. It now holds that read off for its length with `commitPollMs: 60_000`, as the comment over `apps/desktop/test/daemon-run.ts#parkedByHand` says to, and fails without the send.
- **The signs taken for 4a and 4c**, which `frame/plan.md` *Alternatives considered* left to the build: in 4a the first list that holds the account, which each read had already named; in 4c the release of the stand-in session by the case, after its reads.
- **`apps/desktop/test/remove-folder.ts#removeFolder` takes the removal as a second parameter**, which only its own cases give. The writer of the case that stood before cannot be made to write again into a file that stood, at the moment between the removal's reading of a folder and its end.
- **What a mark is.** A path that stood before is named where its inode changed, or, for anything but a folder, the time it was written. The time of a folder changes with each entry the removal itself takes out, so for a folder the inode alone counts.
- **`apps/desktop/test/worktrees-listed.ts` and its test file are the files of the branch `test/2067-the-built-app-cases-wait-for-what-they-read`, byte for byte.** Whichever of the two pull requests merges second finds them standing.

- **After the rounds, two waits of `daemon-ready-worktree.test.ts` for one ready worktree to go use `untilWorktreesHold` of `worktrees-listed.ts`**, so a wait that runs out names what git listed or said last. It looks for the line `worktree <folder>`, its line end with it, which no other entry holds. The other five polls stay, since the message of each names what did not come.
- **After the rounds, the two cases of a child left running read the record's sentence through `apps/desktop/test/left-child.ts#aboveRunBlock`.** The merge of the base left `apps/desktop/test/chain-command-stages.test.ts` at 1001 lines, one past the limit `file-sizes.test.ts` holds, and the lines this work item added there stood a second time in `chain-gate.test.ts`.

### What stays

- **git's list fails in three ways while another git adds or removes a locked worktree.** In 15,955 lists read beside one, 28 failed with "Invalid path", 7 on `commondir`, and 1 with `fatal: failed to read '.git/worktrees/<name>/locked': No such file or directory`. `apps/desktop/test/worktrees-listed.ts` takes each of them as no reading, so a poll asks again. The list of its sentences is a sample, as its head says, and a sentence it does not hold still fails the case.
- A program that writes into a folder during its removal and takes its file away again leaves no name. The error now says that nothing it wrote stands there.

### Runs

`<scratch>` is a folder outside the repository. `node scripts/test-in-electron.mjs` in `apps/desktop` ran each time.

- The changed files, with `ready-worktree-removal`, `ready-worktree-approval` and `ready-worktree-person`, which read through `ready-keeper.ts`, and `daemon-made-accounts`: 12 files, 150 cases, passed.
- The other files that read what changed and those that read the whole tree, `accounts`, `citations`, `claude-accounts-calls`, `claude-accounts`, `daemon-accounts-panes`, `file-sizes`, `reader-rows`, `layers`, `load-rule`, `repository-gate`, `waits-calls`, `tests-reading`, `limits`, `import-closure`, `built-app-stop` and `built-app-user-data`: 16 files, 174 cases, passed. They were found with `apps/desktop/scripts/tests-reading.mjs`, which names nearly every test file for `remove-folder.ts`; the broad gate runs those.
- The changed files under `OWLERY_TEST_SLOW=1`: 9 files, 117 cases, passed. It slows the built app's page alone, and none of these files starts it. `daemon-record-reads-pane` and `chain-gate` ran under it once more after their last change, and passed, with `file-sizes`, `layers`, `waits-calls`, `load-rule` and `citations`.
- `pnpm run screenshots`, once, for phase 3's change of `apps/desktop/src/shared/machine.ts`: 3 cases passed. The picture of the Machine dialog scrolled to its foot lists under "What ran" the memory of three commands, "7.9 GB", "4.1 GB" and "not read". Its top names "36 GB of memory" and "679 MB an agent". No memory reads "0 GB". No shot is committed.
- `node scripts/documents-check.mjs` passed, and so did `npx tsc --noEmit -p .` in `apps/desktop`.

In the blocks below the second line is the verdict the command printed. A command that broke the tree on purpose to hold a sign back is meant to say `SURVIVED` for the file as this phase leaves it. The files `test/test_tmp_*.test.ts` are the same files as the base `b6afd097b` holds them, copied for the run and removed after it.

**4a.** The lists of a handed-over folder sent 2 s late, over the file now and then over the file as it was, which is seen red:

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --timeout 600 --out <scratch>/m-a-late-new --replace '        this.broadcastAccounts();
        return;
      }
      const { cols' '        setTimeout(() => this.broadcastAccounts(), 2000);
        return;
      }
      const { cols' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-accounts.test.ts test/daemon-made-accounts.test.ts'"'"''
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (84.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --timeout 600 --out <scratch>/m-a-late-old --replace '        this.broadcastAccounts();
        return;
      }
      const { cols' '        setTimeout(() => this.broadcastAccounts(), 2000);
        return;
      }
      const { cols' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test_tmp_accounts.test.ts'"'"''
red: the cases failed against the mutation (exit 1) (54.8s)
```

The name not taken from the login, the login's state dropped, and the lists not sent:

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --timeout 600 --out <scratch>/m-a-breaks --replace 'addHanded(login?.name ?? (basename(path) || path)' 'addHanded((basename(path) || path)' --replace 'adapter.name, login ?? { signedIn: null, loginEndsAt: null }' 'adapter.name, { signedIn: null, loginEndsAt: null }' --replace '        this.broadcastAccounts();
        return;
      }
      const { cols' '        return;
      }
      const { cols' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-accounts.test.ts -t "names an account handed over by the email"'"'"''
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (45.1s)
```

The lists of an ended sign-in sent after its end, seen red in `daemon-made-accounts.test.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --timeout 600 --out <scratch>/m-a-order --replace '    if (accountId !== null) this.broadcastAccounts();' '    if (accountId !== null) setTimeout(() => this.broadcastAccounts(), 50);' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-made-accounts.test.ts'"'"''
red: the cases failed against the mutation (exit 1) (17.2s)
```

**4b.** The first list each repository's poll asks git for failed with git's own words. The files as they were are seen red at each of the seven polls:

```
agentic mutate apps/desktop/test/repositories.ts --timeout 600 --out <scratch>/m-b-each-new --replace '/** Runs git in a temporary repository, never in Owlery'"'"'s own. */
export function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" });' 'const meanwhile = new Set<string>();
/** Runs git in a temporary repository, never in Owlery'"'"'s own. */
export function git(cwd: string, ...args: string[]): string {
  if (args[0] === "worktree" && args[1] === "list" && (new Error().stack ?? "").includes("waits.ts") && !meanwhile.has(cwd) && meanwhile.add(cwd)) throw new Error(`Command failed: git worktree list --porcelain\nfatal: Invalid path '"'"'${cwd}/.git/worktrees'"'"': No such file or directory\n`);
  return execFileSync("git", args, { cwd, encoding: "utf8" });' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts test/ready-worktree.test.ts test/ready-worktree-ports.test.ts'"'"''
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (30.1s)
```

```
agentic mutate apps/desktop/test/repositories.ts --timeout 600 --out <scratch>/m-b-each-old --replace '/** Runs git in a temporary repository, never in Owlery'"'"'s own. */
export function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" });' 'const meanwhile = new Set<string>();
/** Runs git in a temporary repository, never in Owlery'"'"'s own. */
export function git(cwd: string, ...args: string[]): string {
  if (args[0] === "worktree" && args[1] === "list" && (new Error().stack ?? "").includes("waits.ts") && !meanwhile.has(cwd) && meanwhile.add(cwd)) throw new Error(`Command failed: git worktree list --porcelain\nfatal: Invalid path '"'"'${cwd}/.git/worktrees'"'"': No such file or directory\n`);
  return execFileSync("git", args, { cwd, encoding: "utf8" });' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test_tmp_one.test.ts test/test_tmp_two.test.ts test/test_tmp_three.test.ts'"'"''
red: the cases failed against the mutation (exit 1) (45.8s)
```

Breaks of the keeper: a dropped ready worktree not removed, and none made. Then, for the polls of `daemon-ready-worktree.test.ts` that those two do not reach, none removed with its repository, and git never asked to remove one:

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --timeout 900 --out <scratch>/m-b-breaks --replace '    await this.removeReady(repo, standing.folder);
' '' --replace 'refused = await runAdd(repo, folder, [' 'refused = await Promise.resolve("no"); if (this.closed) await runAdd(repo, folder, [' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts test/ready-worktree.test.ts test/ready-worktree-ports.test.ts'"'"''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1016.7s)
```

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --timeout 900 --out <scratch>/m-b-polls --replace '    await this.removeReady(repo, standing.folder);' '    if (next !== null) await this.removeReady(repo, standing.folder);' --replace '    if (own !== undefined) {' '    if (own !== undefined && this.closed) {' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts'"'"''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (188.8s)
```

**4c.** The decision made 2 s later. The file as it was, with that same pause written into it, failed at the reading of the session at work:

```
agentic mutate apps/desktop/test/daemon-record-reads-pane.test.ts --timeout 600 --out <scratch>/m-c-held-new --replace '    const decision = d.decided(a.id, DEFAULT);
' '    await new Promise((resolve) => setTimeout(resolve, 2000));
    const decision = d.decided(a.id, DEFAULT);
' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-record-reads-pane.test.ts'"'"''
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (22.4s)
```

The wait for the lists of a hello taken out of the daemon, so they come later. The file as it was is seen red with two lists where one is expected:

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --timeout 600 --out <scratch>/m-c-hello-old --replace 'this.options.readyWaitMs ?? 500' 0 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test_tmp_hello.test.ts'"'"''
red: the cases failed against the mutation (exit 1) (16.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --timeout 600 --out <scratch>/m-c-hello-new --replace 'this.options.readyWaitMs ?? 500' 0 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-record-reads-pane.test.ts'"'"''
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (22.3s)
```

The lists not sent, and sent twice:

```
agentic mutate apps/desktop/src/daemon/daemon-record.ts --timeout 600 --out <scratch>/m-c-breaks --replace '    if (id === undefined) return undefined;
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.decisions' '    if (id === undefined) return undefined;
    return this.recordsRead.get(workItemId)?.decisions' --replace '    if (id === undefined) return undefined;
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.decisions' '    if (id === undefined) return undefined;
    this.broadcastInbox();
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.decisions' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-record-reads-pane.test.ts'"'"''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (60.7s)
```

**4d.** The two new cases, seen red with the helper as the base holds it:

```
agentic red --from b6afd097b --timeout 300 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/remove-folder.test.ts'" apps/desktop/test/remove-folder.ts
agentic red: red (exit 1 with the paths as b6afd097b holds them, exit 0 at HEAD d6fb1ab0f; 0 of 1 paths did not stand at b6afd097b, and 0 files of HEAD's were taken out; 10.8s)
```

The mark without the time, a folder's mark left out, a folder's mark with the time, a path compared by its name alone, the arm for no path left out, another error code taken, and a path that went while it was read not passed over:

```
agentic mutate apps/desktop/test/remove-folder.ts --timeout 600 --out <scratch>/m-d-breaks --replace ' ${String(stat.mtimeNs)}' '' --replace '[[path, String(stat.ino)], ' '[[path, ""], ' --replace '[[path, String(stat.ino)], ' '[[path, `${String(stat.ino)} ${String(stat.mtimeNs)}`], ' --replace 'before.get(path) === mark' 'before.has(path)' --replace 'written.length === 0' false --replace '!== "ENOTEMPTY"' '!== "ENOENT"' --replace 'if (code === "ENOENT" || code === "ENOTDIR") return undefined;
' '' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/remove-folder.test.ts --bail 1'"'"''
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (39.7s)
```

**4e.** The daemon's sentence worded otherwise. The failure's first line now opens with the whole sentence, with why the process was not ended. The assertion as it was, run in the same way, cut its first line after "ended, t" and gave the sentence only within the whole record printed under it:

```
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --timeout 600 --out <scratch>/m-e-line --replace '  return `Once its command had ended, ${whose} left ' '  return `Once its command had ended, ${whose} kept ' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-gate.test.ts -t "a child the command.s program left running names"'"'"''
red: the cases failed against the mutation (exit 1) (18.3s)
```

Cases that drive another program:
- `apps/desktop/test/daemon-accounts.test.ts` "names an account handed over by the email": each read of an added account, at lines 376, 377, 378, 384 and 389, stands on the daemon having sent the lists that hold it, shown reached by the wait for those lists in the same line
- `apps/desktop/test/daemon-ready-worktree.test.ts` "is kept once a client turns keeping on": the reads after the removal stand on git having removed the ready worktree, shown reached by the poll at line 103
- `apps/desktop/test/daemon-ready-worktree.test.ts` "makes the ready worktree again at a plan": the read of the worktrees left stands on git having removed the ready one, shown reached by the poll at line 122
- `apps/desktop/test/daemon-ready-worktree.test.ts` "removes at its start a ready worktree": the read of its folder stands on git having removed it, shown reached by the poll at line 162
- `apps/desktop/test/daemon-ready-worktree.test.ts` "makes the creation's worktree as before": the read of the worktrees stands on the new one being ready and git having dropped the old, shown reached by the waits at lines 232 and 233
- `apps/desktop/test/ready-worktree.test.ts` "fails where the command exits with another code": the read of the ports stands on git having removed the worktree, shown reached by the poll at line 87
- `apps/desktop/test/ready-worktree.test.ts` "fails where an included path cannot be copied": the read of the commands started stands on the same, shown reached by the poll at line 222
- `apps/desktop/test/ready-worktree-ports.test.ts` "is held while git makes the worktree": the read of the block of ports stands on git being inside the making, whose hook waits for the case, shown reached by the poll at line 58
- `apps/desktop/test/daemon-record-reads-pane.test.ts` "writes a decision into the record": the reads of the lists stand on the other session being at work, which the case itself ends at line 48, and on the lists of the hello having come, shown reached by the wait at line 31
- `apps/desktop/test/remove-folder.test.ts` "throws once where a second process writes files": the removal stands on the writer having begun, shown reached by the wait at line 31
- `apps/desktop/test/chain-gate.test.ts` "runs the command with `TMPDIR`": the reads of the process left and of the committed record stand on the chain having come to rest, shown reached by the wait at line 596
- `apps/desktop/test/chain-command-stages.test.ts` "runs the broad gate's command with `TMPDIR`": the reads of the process left and of the committed record stand on the gate's command having ended and the record having been committed, shown reached by the awaited `gate` at line 540
- none in `apps/desktop/test/worktrees-listed.test.ts`: git's list over files the case writes, and stand-ins that throw git's words; `apps/desktop/test/worktrees-listed.ts`: one call of git's list, and a wait that repeats it; `apps/desktop/test/ready-keeper.ts`: the reading of git's list, with no wait and no act; `apps/desktop/test/remove-folder.ts`: one removal, with no wait; `apps/desktop/test/left-child.ts`: the reading of a text, with no wait and no act
