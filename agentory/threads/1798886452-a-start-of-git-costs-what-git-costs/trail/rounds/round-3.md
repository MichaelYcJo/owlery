# Review round 3: 1798886452-a-start-of-git-costs-what-git-costs

```aicd
target: e67de4d6c0a368f1f163c55fc456960a78fd4153, fixes d2d150bb6ae6459139a6b447d083b58c45d234e6..e67de4d6c0a368f1f163c55fc456960a78fd4153
```

In this record `<scratch>` is this round's scratch folder, and the base is 5aa08ea11, the commit of the base that 7a56a2c90 took in. Its code was built beside the target. Round 2 closed no finding, so none is answered here.

## Findings

None.

## Confirmations

What matched: does a push see what it saw at the base. `path-ways.ts#everyFolderOn` gave the same folders in the same order, with the same rest of the path, the same place and the same answer whether it stands, as the base's `waysOf` for 11,937 paths over random trees. They held other letters' cases, the firmlink path below `/System/Volumes/Data`, `/tmp` for `/private/tmp`, links that loop, `..` at every place, missing and shut folders. `ledInto` gave the same map for them, with five worktrees registered and with and without a main checkout.

What matched: the marks of a worktree git lists that the kept ways would miss. A path into a worktree with no `.git`, into one the daemon may not look into, and into one whose registered path is a link, with and without a `.git`, each leads to the main checkout's place at a push, as at the base. So does such a path in other letters' cases, by the firmlink, and by a link into the worktree. A path that turns back at the top of one leads nowhere else.

What matched: the merge's resolution. The imports of `git-hooks.ts` and `worktree-starts.ts` hold both sides' names and no conflict mark is left. The head of `worktree-starts.ts` says what the code does. The call in `ledInto` was the one place of #2292 that took a way, and 99192970e replaced it.

What matched: the other places where the two parts meet, each read at the target. `ownAt`, `apartAt` and `checkoutOf` ask `standsAt`, whose answer is the base's for each folder (rounds 1 and 2), and `found` asks `outsideWorktrees`. The random trees of this round compared that one again at the merged tree. `firstOn` and `repositoriesOn` ask only for folders whose `.git` names a repository, which is what a kept way gives. `pull-request-push.ts#withHooks` reads its environment anew after the remote was asked, and a kept way is asked again at that time. `hook-stands.ts` reads no way.

What matched: does a test protect it. With `everyFolderOn` taken out of `ledInto`, and with the folders with no `.git` left out of its walk, the new case of `git-apart.test.ts` fails. With the first break it is the one case of 58 that does, so nothing else holds it.

What matched: the records. The two rows of *Judgments of the run* and the sentence of `gaps.md` on a folder written all the time are true of the target. `gaps.md`, `frame/plan.md`, `routing.md` and `pr.md` say that the bound is not met or that the issue stays open.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line to judge, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: none in `apps/desktop/test/git-apart.test.ts`. Its new case runs `git` to its end before each read.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree are unverified. No run of this round took them, and `gaps.md` row 1 says so | `agentory/threads/1798886452-a-start-of-git-costs-what-git-costs/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/probe/test_tmp_every.mjs`, `everyFolderOn`, `ledInto` and `outsideWorktrees` at the target beside the base's, over random trees | 750 rounds. 0 differences in 11,937 ways and in the maps of `ledInto`, which held 3,684 paths led into a worktree. `PATH` differed in 6 rounds, each time in an entry the system finds nothing at, as round 1 has it |
| `node <scratch>/probe/test_tmp_marks.mjs`, eleven paths into worktrees that are whole, with no `.git`, shut, and registered by a link | The push's answer and the `PATH` of a start were the base's for each |
| `agentic mutate src/daemon/worktree-starts.ts`, `everyFolderOn` replaced by `waysOf` in `ledInto`, over `git-apart.test.ts` and `pull-request-push.test.ts` | Red: "is the main checkout's where a path leads into a registered worktree that holds no `.git` any more, and a file of that one gives no setting" |
| `agentic mutate src/daemon/path-ways.ts`, `reading.every` taken out of what `along` notes, over the same files | Red: the same case |
