# Grounding: two acts of one repository, or of one worktree, take turns

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, "A chain's start takes the worktree's turn before it reads whether it may start" | Where #956 and #967 belong: in the turn the start takes already |
| `docs/architecture.md` *Overall layout*, "A person's own git acts in the window run in the daemon, one at a time in the worktree's turn" | A push with its hooks holds the worktree's turn today, which is the precedent for the press; and a hand push is not held by the chain, which stays |
| `docs/architecture.md` *Overall layout*, "The daemon's close leaves no git or `gh` it started at work" | P5 |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A route the person changes in the work item's view" | #987: the commit stays in the worktree's turn, and the pass alone tries again |

## Facts

Each run was made on 2026-12-24 with git 2.54.0. The runs of the daemon were made in a clone in scratch, since deleted, one test file at a time.

- **F1, what produces #1569's failure.** After its push, the stage writes `branch.<name>.remote` and `branch.<name>.merge` with `git config` (`apps/desktop/src/daemon/github.ts`). The person's press goes through the same function, and the Changes tab's push calls the same writer (`apps/desktop/src/daemon/hand-push.ts`). No turn orders two worktrees of one repository there.
- **F2, git does not wait for that lock.** executed: two shells that each wrote two such keys at once into one repository from two loops, 200 rounds. In 200 rounds, 200 writers failed with `could not lock config file .git/config: File exists`.
- **F3, the daemon's other writers of a shared file.** The list was made from each git command the daemon's code starts (`git grep` over `apps/desktop/src` for the names of git's subcommands), and each kind was run with `.git/config.lock` held. executed:
  - It fails: `git config`, exit 255.
  - It fails, though the branch is made: `git branch --track`, exit 1. The creation that asked for it then fails, and the branch stays.
  - It fails, though the branch is renamed: `git branch -m`, exit 128, also for a branch with no section in the config. The person's rename is then answered with an error and the store keeps the old name.
  - It ends with 0 and a warning, and leaves the branch's section in the config: `git branch -D`.
  - It ends with 0 and says nothing: `git branch --no-track`, `git switch -c`, `git worktree add`, `move`, `lock`, `unlock` and `remove`, `git fetch`, `git push`, `git commit`.
  - Which can meet: the branch commands run in the queue of changes, one at a time, so they never meet each other. The write of an upstream is in no such queue, so it can meet another write of an upstream and each of the three branch commands. The refs and the worktree list have no lock among these that failed a command of the daemon in the runs. Two fetches of one ref are #1664's.
- **F4, the push into a bare repository.** executed: two worktrees pushed at once into one bare repository, 720 rounds, 600 of them in six loops side by side. No push failed. So what produced `unable to write file ./objects/…` is not shown. A trace showed that git starts `git maintenance run --auto --detach` in the bare repository after a push, and in 2 rounds the bare repository could not be removed after both pushes because a file appeared in it meanwhile.
- **F5, #956's windows are closed.** The start queues itself in the worktree's turn in one step with reading it, and makes its checks and its entry into the running chains inside it (`apps/desktop/src/daemon/daemon-chain-start.ts`). The send reads what runs and commits inside the same turn (`apps/desktop/src/daemon/daemon-line-comments.ts`). `git log -S` names `c1dc81e7b` of 2026-12-13 as the change that did it, after the issue's comments that name the two windows.
- **F6, the same, by a run.** executed: a daemon case held the start in its `git status`, then sent the comments. The head did not move while the start was held. The start was done, the send was refused with "The work item's chain is running, or waits before a stage.", and nothing was committed. No case of the tree holds this order: one holds a start behind a queued send, and one a chain stored running before the send's turn.
- **F7, #967 stands.** executed: a daemon case held the press at `gh pr create`, then started the chain. `gh` got `list, create, list, create, view`: the chain's stage opened a second pull request beside the press, and rested before the press ended. The press reads once, at its beginning, whether a chain runs (`apps/desktop/src/daemon/pull-request-press.ts`), and nothing reads the press at a start.
- **F8, #987 stands, in a narrower form than its title.** Both tries take the worktree's turn, so two never run git at once. executed, with the commit's hook sleeping 4 s and a first wait of 60 s: the pass asked for a second try 3 s into the first, when no failure was stored yet. The second began in the same millisecond the first failed. So the wait of the retry is passed over once and then doubled.
- **F9, a try that is right to come early.** executed: with a short hook, the pass tried again 2.3 s after the failure because the daemon had read a new head of the branch meanwhile. That is the pass's own rule, and it stays.
- **F10, structural: no two turns can wait on each other.** What each holder waits for, read in the tree for what stands and decided for what is new:

  | Held | What its holder may wait for |
  |---|---|
  | the queue of changes | a worktree's turn, by a chain's start; the config turn, by the three branch commands |
  | a base's turn of merges | a worktree's turn, by the start that brings a branch up to its base |
  | a press's place behind an earlier press of the work item | a worktree's turn (new) |
  | a worktree's turn | the order of the commits that stage the record; the config turn, by a push and by the press |
  | the order of the commits that stage the record | nothing of this table |
  | the config turn | nothing of this table (H1) |

  Each row waits only for rows below it, so there is no circle. An act in a worktree's turn that owes a step of the queue of changes queues it and does not await it (`apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-route.ts`). The press awaits the ledger's entries on their way, the login shell's environment, git and `gh`, and none of these takes a turn of the table.
- **F11, structural: how long a press can hold the turn.** Each call of `gh`, the push and each `git config` ends after 60 s at most (`GITHUB_LIMIT_MS` in `apps/desktop/src/daemon/github.ts`). A push of the Changes tab holds the same turn today.
- **F12, the bound on a file's lines.** `scripts/file-sizes.mjs` refuses a file past 1,000. By `wc -l`: `daemon-chain-run.ts` 994, `daemon-pull-request.ts` 989, `github.ts` 870, `daemon-chain-start.ts` 750, `daemon-word.ts` 698, `daemon-route.ts` 498, `worktrees.ts` 465, `daemon-open-pull-request.ts` 194; the tests `daemon-line-comments.test.ts` 671, `daemon-open-pull-request.test.ts` 560, `daemon-route-commit.test.ts` 209. The plan adds no line to the first two.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A write that met the lock is tried again for a short time (#1569) | Two stages and a rename retry against each other, and the bound is a guess that a slow disk passes | It answers the symptom. The daemon's own writes make the meeting, so the daemon orders them |
| The config's writes go through the queue of changes | A clone, a checkout or a setup holds that queue for minutes, and every stage's push waits behind it | The wait has nothing to do with the config |
| The whole push takes a turn of the repository | A push hook that runs a suite holds back every other work item's push | Only the config write fails; F3 shows a push needs no such lock |
| The stage does not write the upstream, or goes on where the write failed | The next push reads the upstream to name the remote's branch, and the pull request under another name is missed | It drops a result to avoid a lock |
| One turn for the repository in place of the worktree's turns | A commit in one worktree waits for the push of another | Work items run beside each other on purpose |
| A start is refused while the press is under way (#967) | A start no person made, as after a usage limit or an answered question, leaves its chain stopped with nobody there | The issue allows a wait, and the start waits in that turn already |
| The start waits for the press outside the worktree's turn | A press that begins after that wait, while the start makes its checks, runs beside the chain | It closes one order of the two |
| The request makes no try and leaves it to the pass (#987) | Every change waits for the pass's next turn | The rule commits at once where nothing works |
| The pass's try weighs again, in its turn, whether it is due (#987) | It is one more read of the same facts at a second place | The mark the pass reads stands already and needs only the request's try in it |
