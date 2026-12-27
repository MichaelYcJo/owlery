# Review round 2: 1798314455-a-submodules-files-are-seen

```aicd
target: 07e190b1d9665f531abafa3401ee99c905d2d507, fixes 504779e31..07e190b1d
```

A verifying round. `scratch` below is the round's scratch directory. Its probe drives the chain command and the daemon's functions, bundled from a clone at the target, over real git 2.54.0.

## Findings

### 1. The refusal offers a command that does not end it where the file is a tracked one, and names the wrong submodule to commit in where one submodule stands inside another

```aicd
severity: should
kind: unforeseen defect
regression: round-1#2
location: `apps/desktop/src/daemon/submodule-loose.ts:49`, `apps/desktop/test/submodule-changes.test.ts:108`
evidence: executed `node scratch/test_tmp_5.cjs` (the cases "a tracked file a build changed" and "nested")
```

Why it matters: `insideSays` came with the fix of round 1's finding 2, and says one sentence for every path inside a submodule. The frame, C1 of `frame/design.md`, has the refusal name "the submodule to commit it in and the command that sets this", and the fix gives the command for a file the command does not hide.

- A changed tracked file, `sub/a.txt`: the refusal says to run `git config submodule.sub.ignore untracked`. After the command the same refusal comes back word for word. The person is left with a setting that holds for each worktree of the repository, passes over new files there, and did not help.
- A new file at `outer/inner/built.o`: the refusal says "It stands in the submodule outer: commit it there". `git add --all` in `outer` stages nothing, since the file is in `outer/inner`. The command it gives, on `outer`, is right and works.

`test/submodule-changes.test.ts:108` holds the first as right: its file is the tracked `a.txt`, and the sentence it expects carries the command.

```ts
/** What a refusal adds where the path it names stands inside a submodule: the submodule to commit it in, the innermost one, and for a new file the command that has the chain pass over the new files there. Empty for any other path. */
export async function insideSays(worktree: string, path: string): Promise<string> {
  const look = (await lookInside(worktree)).find(({ changes }) => changes.some((change) => change.path === path));
  if (look === undefined) return "";
  let at = posix.dirname(path);
  while (at !== look.path && !existsSync(join(worktree, at, ".git"))) at = posix.dirname(at);
  const commit = ` It stands in the submodule ${at}: commit it there${at === look.path ? "" : `, and then ${at} in ${look.path}`}`;
  if (look.changes.some((change) => change.path === path && change.tracked)) return `${commit}, or put the file back.`;
  const [name = look.path] = [...(await pathsByName((args) => git(worktree, args)))].find(([, stands]) => stands === look.path) ?? [];
  return `${commit}. Or run \`git config ${shellWord(`submodule.${name}.ignore`)} untracked\`, and the chain passes over every new file in ${look.path}, one you wrote too.`;
}
// Imports: posix of node:path, existsSync of node:fs. Not run by the round.
// Cases: the tracked `sub/a.txt` gets no command; `outer/inner/x.o` names `outer/inner` to commit in and
// `submodule.outer.ignore` in the command, and the chain starts once that command was run.
// C1 of frame/design.md: "... also names the submodule to commit it in and, for a new file, the command that sets this".
```

```aicd
verdict: fixed 8c7c77c58
answer: The refusal names the innermost submodule as the place to commit, and where another stands around it, that the commit goes on in each up to the outer one. It gives the command for a file git does not track alone, and says of any other change to take it back, since a moved commit of an inner submodule and a staged file are among those. One state more than the finding names gets a sentence of its own: a folder git gives whole, as that of an inner submodule nobody made ready, takes no commit of its files, so the refusal says to move them out. Cases over real git run the printed command by a shell for a new file in a submodule and in one inside another, and for such a folder, each followed by a start; another follows the refusals of a tracked file in an inner submodule, commit by commit, to a start. The nit's sentence of `gaps.md` holds now. The two comments the orchestrator named are in the same commit. Cases that drive another program: none in `apps/desktop/test/submodule-changes.test.ts`: the daemon's functions, the chain command in the case's own process and a shell's command, each run to its end
location: `apps/desktop/src/daemon/loose-records.ts`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/plan.md`
```

### 2. After the command the refusal gives, the chain also goes on without a new file the person wrote, and no text says so

```aicd
severity: should
kind: acted-on record
regression: round-1#2
location: `agentory/threads/1798314455-a-submodules-files-are-seen/changelog.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/user-flow.md`, `apps/desktop/src/daemon/submodule-loose.ts:53`, `docs/architecture.md:156`, `docs/architecture.ko.md:156`
evidence: executed `node scratch/test_tmp_5.cjs` (the cases "the command run once" and "dirty and all"), read `apps/desktop/src/daemon/submodule-loose.ts:36-45`
```

Why it matters: the changelog says "To have it pass over such files", which are new files a build wrote, and the refusal says "have git ignore the new files a build writes there". Git's setting tells no build from a person. With it set, a person's new `sub/src/mine.ts` let `start` through with no word, `owed` handed round 1, and the round's prompt does not name the file. With `dirty` or `all` set, a changed tracked file goes the same way. The setting holds in each worktree of the repository, so a command run for one work item takes such files out of every later one's review.

The Changes tab, the Files tab and the delete dialog go on naming the file. None of them says that the chain went on without it, and neither do the chain, the round or the gate's record. A setting the person made may well decide this, and in release 0.21.0 the chain passed over the same files with no word. What the fix owes is that the person knows it when they run the command. Finding 1's text says it in the refusal.

```
changelog.md, the first item under "What to know":
- The chain also stops at a file a build wrote into a submodule. If the file is a new one, the message gives a command, `git config submodule.<name>.ignore untracked`, that you run once in the repository. The chain then passes over every new file in that submodule without saying so, in every work item of the repository, and one you wrote yourself is among them. With `dirty` or `all` in place of `untracked` it also passes over your changes to files that are already there. The tabs and the delete dialog still name all of these files. The same setting in `.gitmodules` is not enough, since a branch can write that file.

user-flow.md, the end of the node commit:
For new files a build writes, run #quot;git config submodule.NAME.ignore untracked#quot; in the repository. The chain then passes over every new file there, also one you wrote
user-flow.md, the node goes:
goes["The chain goes on. It does not say which files the setting had it pass over, or that it could not look inside"]

docs/architecture.md, after "since a branch can write that file.":
The chain does not say which files it passed over so: the Changes tab, the Files tab and a delete's loss name them.
docs/architecture.ko.md, after "브랜치가 쓸 수 있는 파일입니다.":
체인은 그렇게 지나친 파일을 말하지 않습니다. 그 파일은 Changes 탭과 Files 탭과 삭제하면 잃는 것의 목록이 이름으로 보여 줍니다.

gaps.md, Not done:
- The chain does not say that it went on past a file `submodule.<name>.ignore` has git ignore. The Changes tab names the file and not that.
```

```aicd
verdict: fixed 458848894
answer: The refusal's clause beside the command, in 8c7c77c58, says that the chain passes over each new file in the submodule, the person's own among them, in every work item of the repository. The changelog, the flow, both editions of `docs/architecture.md` and `gaps.md` say it too, and that the chain does not name what it passed over. The changelog leaves out `dirty` and `all`, which no text of Owlery tells a person to set
location: `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md`
```

## Confirmations

```aicd
confirms: round-1#1
```

What matched: a clean shallow submodule at the base's pointer names no commit, and named two before the base commit was handed over (run). A commit made on top of it is named alone, and so is one on another branch there (run). Both of the daemon's reads hand over `held.item.baseCommit`, so the stamps agree. The commit is right to take for a remote's: `worktrees.ts#createWorktree` makes each worktree a work item stands in, so its `modules` starts empty and the base's pointer can only have been fetched into it. The list the close owes, a clone without the commit, an unknown base and a base git cannot read, stands in `submodule-loss.test.ts`, and each names more and never less.

```aicd
confirms: round-1#2
```

What matched: `ignore` in `.gitmodules` alone changes nothing, and in the configuration it holds for `untracked`, `dirty` and `all` as git reads them, a moved commit excepted. The command the refusal gives was taken from its text, run by `/bin/sh` and followed by a start, for submodules named `The library`, `a "quoted" one`, `the library's`, `v1.2.lib`, `-lib`, `a/b`, and with a backtick and a `$` in the name, each at a path apart from its name; for a path with a space that `.gitmodules` names nowhere; and for a file in a submodule inside another. The chain started each time. Run in a linked worktree, it holds in each checkout of the repository. What the sentence says beside the command is findings 1 and 2.

```aicd
confirms: round-1#3
```

What matched: each sentence of `changelog.md` and `user-flow.md` was read again against the target. Those of round 1's table are right now, and finding 2 holds what is wrong in the sentences the fixes added. "It stops at one as it does at any other file that is not committed" is right for a start from an unfinished stage too.

```aicd
confirms: round-1#4
```

What matched: an entry holds `submodule` only where the commit did not move (`diff-submodules.ts#withSubmodules`), so `filesSays` counts a moved submodule as a file with its lines, and says the others apart. Both editions of `docs/design.md` say this.

What matched: the merge's resolution. In `chain-command-setup.ts#start` the paths are read once into `uncommitted`, the refusal over a path outside the work item's directory comes first with `insideSays` at its end, and `whyNoCommandOver` follows over all the paths: that is the order of `317aaeecd` with this branch's sentence, and nothing of either parent is lost. `chain-start-refusal.ts#whyNoStart` and `comment-send.ts#sendRefused` merged to the same order. #2115's new caller `chain-command-stages.ts#owed` reads the same paths, and `looseRecords` keeps those of the work item's directory alone, so a file in a submodule does not reach it.

What matched: a loose file in a submodule and a loose record at once. `start` names the file in the submodule and how to end it, and not the record. Once the file is gone, `start` names the record, and the record stands as it was written. `owed` names the record alone, as at the base for any loose file. A person gets one sentence at a time and loses nothing (run for the chain command, read for the daemon's start and the send).

What matched: does what worked before still work, and do the tests protect the change. The probes above cover the first. For the second: the base commit handed to `commitsHeld` is held by `submodule-loss.test.ts` and, through the daemon, by `daemon-submodule-delete.test.ts`; the values of the setting and the one of `.gitmodules` by `submodule-changes.test.ts`; the sentence at the end of each refusal by `submodule-changes.test.ts`, `chain-start-refusal.test.ts` and `comment-send.test.ts`; the bar by `view-diff.test.ts`. The fixes of findings 1 and 2 name the cases they owe.

What matched: both editions of `docs/architecture.md` and `docs/design.md` say one thing in each paragraph the fixes changed, and each new row of `## Rule changes` stands there.

A limit, and no finding: git takes a submodule's path from `.gitmodules` by its name, and so does `ignoredOf`. A branch that gives the name of an ignored submodule another path aims the person's setting at another submodule. With `submodule.gen.ignore` set to `all`, an edit that gave `gen` the path `core` took `core/a.txt` out of the paths no commit holds (run). The edit stands in the branch's diff, which a round reads, and git's own status follows it too.

What matched: the two commands of `CLAUDE.md` *Review*. `case-candidates.mjs --new` prints the two lines of round 1, and both stand for the reasons given there: `submodule-look.test.ts:146` needs macOS's own file names, and `VIEWS` of `screenshots.ts:13` stands at the base.

Cases that drive another program:

- `apps/desktop/test/daemon-submodule-delete.test.ts` "runs so too where the submodule stands at the commit the work item started with": the delete stands on the loss, shown reached by `lossOf`; the read of the disk stands on the delete's end, shown reached by the wait for `done`
- none in `apps/desktop/test/submodule-loss.test.ts`, `apps/desktop/test/submodule-worktrees.ts`: the daemon's functions over real git, each awaited to its end; `apps/desktop/test/submodule-changes.test.ts`: the daemon's functions, the chain command in the case's own process and a shell's command, each run to its end; `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/comment-send.test.ts`: units over reads the case gives; `apps/desktop/test/view-diff.test.ts`: the window's words from a value

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` the two lines added hand one more read to the refusal the file already wires, and the read stands in `submodule-loose.ts`.

## Nits

| What differs | Location |
|---|---|
| "The start of the chain after it names what ends it, inside a submodule too" is not so for a tracked file and a nested submodule until finding 1 is fixed | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the four shots hold the bar's new words | `agentory/threads/1798314455-a-submodules-files-are-seen/screenshots/` | the orchestrator, who takes them beside this round |
| Whether the suite, the lint and the typecheck pass at the merged tree | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scratch/test_tmp_5.cjs`, eight names at the path `third_party/x`, each with a new file inside | the command of the refusal, run by a shell, then `start`: the chain starts each time |
| the same, a submodule at `a lib` that `.gitmodules` names nowhere | the command names `submodule.a lib.ignore`, quoted, and the chain starts after it |
| the same, a new file at `outer/inner/built.o` | the refusal names `outer` to commit in; the command on `outer` ends it; the setting made in `outer` alone does not; `git add --all` in `outer` stages nothing |
| the same, `sub/a.txt` changed | the refusal gives the command; after it, the same refusal; under `dirty` the chain starts |
| the same, `untracked` set, then a new `sub/src/mine.ts` | `start` and `owed` go on, nothing told, and the round's prompt does not name the file; `dirty` and `all` with a changed file: the same at `start` |
| the same, `sub/built.o` and a loose `trail/rounds/round-1.md` | `start` names the first; `owed` the second; `start` names the second once the first is gone; the record is unchanged |
| the same, the command run in a linked worktree | the new file is no path in that worktree and in the main checkout |
| the same, `submodule.gen.path` set to `core` in `.gitmodules`, with `submodule.gen.ignore` at `all` | before: `core/a.txt`; after: `.gitmodules` alone |
| the same, round 1's case A: a clean shallow submodule | with the base commit no commit, without it two; one made on top, and one on another branch there, each named alone |
