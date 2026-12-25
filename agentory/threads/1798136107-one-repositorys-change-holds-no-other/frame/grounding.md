# Grounding: one repository's change holds no other

Runs were made on 2026-12-25 with git 2.54.0 and Node on macOS, in a scratch folder, `<scratch>`.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that a subject stands in a module of its own | The two new modules, and that the root keeps no queue of its own |
| `docs/architecture.md` *Overall layout*, the rule that the daemon's close leaves no git at work | S7: the close waits for the last change of every repository |
| `docs/architecture.md` *Overall layout*, the rule that a chain's start takes the worktree's turn | R1 and its `change`: it says that a start holds every repository. The start that brings a branch up to its base stands outside the order today, and stays there |
| `docs/architecture.md` *Overall layout*, the rule that every git ends within a limit | How long a change can hold its own repository. Its sentence on another's commit is the one *Scope* item 4 corrects |
| `docs/architecture.md` *Overall layout*, the rule on the daemon's own writes of the git `config` | Those turns are kept for each repository already, so nothing of them changes |

## Facts

What produces the symptom:

- F1. One promise orders the changes of every repository, and the daemon's close waits for its end (`apps/desktop/src/daemon/daemon.ts`). It stands in this repository, and the issue asks to change it. What holds the promise is a hook of the person's repository that does not end, or a checkout that lasts, both outside this repository. Since #1983 each git of a step ends within its limit, ten minutes by default (`apps/desktop/src/daemon/bounded-git.ts`), so the hold is bounded and still falls on every repository.

What the one queue keeps apart, and what keeps it apart once each repository has its own order:

- F2. The folder of a work item. It is made at `<worktrees root>/<name of the repository's folder>/<name>`, and the first name with nothing at its path is taken before git makes it (`apps/desktop/src/daemon/worktrees.ts`). So two repositories meet there only where their folders bear one name. On macOS `Project` and `project` are one folder, and so are the two Unicode spellings of `é`. `executed`: `python3 <scratch>/test_tmp_probe.py`.
- F3. A block of ports. The choice reads the blocks of the stored work items and of the ready worktrees, and then waits on probes; the work item is stored only after its worktree is made (`apps/desktop/src/daemon/daemon-creation.ts`, `daemon-archive.ts`, `ready-worktree.ts`). Only the one queue keeps two choices apart. Two choices 200 ms apart, neither stored, gave one block twice. Two at the same moment gave two blocks and passed the free first one by, in 20 of 20 tries, since a probe listens on the port the other one asks for. `executed`: `node <scratch>/test_tmp_ports.cjs`, the module's probe and choice copied, on the real loopback.
- F4. The block of a ready worktree a creation takes. The keeper clears its own hold on the worktree at the take, and the creation stores its work item later (`apps/desktop/src/daemon/ready-worktree.ts`). In between neither list holds the block, so another repository's choice could give it again.
- F5. The daemon's start gives blocks to the work items that hold none outside the queue, after the read of the archives and before it listens and starts the keeper of ready worktrees (`apps/desktop/src/daemon/daemon.ts`). No other choice runs beside it.
- F6. The stores. An id of a work item, of a repository or of a request is taken with no wait before its write, and `repositories.json`, `ready-worktrees.json` and the pane records are each written whole with no wait in between (`apps/desktop/src/daemon/repositories.ts`, `ready-worktrees-file.ts`, `pane-records.ts`). So two steps side by side cannot tear them, and they need no order.
- F7. The turns of git's `config` are kept by the common git folder (`apps/desktop/src/daemon/config-turns.ts`), and an act in a worktree by that worktree's turn. Both hold across repositories already.
- F8. What stands under a work item's id, such as its archive's store, its records' times and its kept output, belongs to one work item and so to one repository. A store the start finds with no manifest is named by its work item's id alone (`apps/desktop/src/daemon/worktree-archive.ts`), and an archive of that work item writes to the same folder, so its removal belongs in that work item's order.
- F9. The cap on worktrees and the disk kept free are read before a ready worktree's making is queued, and one being made is not counted (`apps/desktop/src/daemon/ready-worktree.ts`, `daemon-machine.ts`). Two repositories can pass the cap by one today as well, and the keeper's next read of either then removes its ready worktree. The order of the changes neither makes nor mends this.
- F10. The caps on agents and on heavy commands are counted where a session or a command begins, outside the queue (`apps/desktop/src/daemon/agent-queue.ts`, `machine-turns.ts`). So two chains that start at once wait there as they do today.

What spans repositories in one step today:

- F11. The read of the archives' stores at the start, before the daemon listens. The removals it leaves are queued behind it, each of one folder (`apps/desktop/src/daemon/daemon-archive.ts`).
- F12. The turn of the hold on the usage limit, which starts every resting chain one after another in one step (`apps/desktop/src/daemon/daemon-usage-hold.ts`).
- F13. The turn of the hold on the work a chain is built after. It waits for the turn before it, reads git and fetches for every resting chain outside the queue, and then takes one step of the queue for all of them (`apps/desktop/src/daemon/daemon-prerequisites.ts`). So with an order for each repository alone, one repository's change would still hold the next turn of all. What a chain is built after is looked up in its own repository (`apps/desktop/src/daemon/prerequisite-hold.ts`).
- F14. The work items of one request are of one repository, since one hand-over makes them from one folder (`apps/desktop/src/daemon/daemon-creation.ts`, `daemon-releases.ts`). A later move out of a request gives a new one. So a request's turn has one repository.

How a step names its repository:

- F15. A creation and a hand-over name a folder, and every other change a stored id or a stored folder. For a folder inside a repository or in a linked worktree, git says the main folder by `git rev-parse` and `git worktree list` (`apps/desktop/src/daemon/worktree-repository.ts`). Neither ran a hook or a `core.fsmonitor` program, where `git status` in the same repository ran both. `executed`: as F2.
- F16. No step waits for a step it queued itself: the taking of a ready worktree that fails tries its removal inside the creation's own step for that reason (`apps/desktop/src/daemon/ready-worktree.ts`), and the starts a creation or an archive asks for are not waited for. The two callers that wait for a step, a hand-over from a release and a send of line comments, stand outside the queue (`apps/desktop/src/daemon/daemon-releases.ts`, `daemon-line-comments.ts`). So more than one order brings no wait in a ring.
- F17. The settle of a release makes and removes its own worktree outside the queue, under a drawn name of eight hexadecimal digits (`apps/desktop/src/daemon/release-settle-worktree.ts`). It stays so, and the added rule speaks of the folders of work items and of ready worktrees.

The sentence *Scope* item 4 corrects:

- F18. The making of a branch that git did not finish takes the branch back where the branch stands at the commit read before, or where it holds that commit and the worktree's `HEAD` holds the branch's commit (`apps/desktop/src/daemon/branch-making.ts`). The second is for a commit made in the worktree while git switched. A hook that commits on the new branch, detaches the worktree there and refuses gives the same state, which the second inspection of #1983 showed with a probe.

Checks of the tree:

- F19. No file under `apps/desktop/src` or `apps/desktop/test` may pass 1000 lines, and 800 is the guide (`scripts/file-sizes.mjs`). At the commit read, `daemon-word.ts` holds 830 lines, `daemon-chain-start.ts` 829, `daemon-work-items.ts` 752, `ready-worktree.ts` 712, `daemon-creation.ts` 590 and `daemon.ts` 571. The work adds a few lines to each and takes some out of `daemon.ts`. `executed`: `wc -l`.
- F20. The pull request's check reads `## Rule changes` as items (`pr-check/skills/settle/scripts/rule_changes.py`), and refuses the table of the plugin's newer form.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The limits alone, with one queue | A repository whose checkout or hook lasts holds every other one for up to ten minutes for each git, at each try | It answers the symptom. F1 stands in this repository and the issue asks to change it |
| A shorter limit | A large checkout or a hook that installs is ended each time | The same, and it refuses work that would end |
| One queue, with the checkout taken out of it | A commit's hook, or a wait for a session's end, inside a step still holds every repository. The folder, the branch and the ports are no longer held while git makes them | It moves the hole |
| One order for each repository by its path or its id alone | Two clones in folders of one name take one free folder name at once, and git refuses one or both write into one folder | F2 |
| One order for each repository, with a claim on each folder's path | One more state to take and to free on every way out, for two clones that bear one name | They share an order |
| Keep the choice of a block in an order of its own, and hold nothing after it | A second choice finds the block of a creation whose worktree is still being made | F3 |
| Write the block into the store at its choice | A daemon that ends during a creation leaves a block nobody holds, and an earlier build reads a store it does not know | The hold lives in memory, and ends with the daemon, as the creation does |
| The two holds keep one turn for every repository, and queue only the starts for each | The next turn waits for the last start of the one before, so one repository's change holds every chain that comes to rest later | F13 |
| The starts of chains in an order of their own | A start no longer waits behind a delete of its work item | They keep their repository's order |
| Ready worktrees made one at a time across repositories | A hook in one repository then holds another's ready worktree, and a creation of the other waits behind that making | It brings the hold back by a side door |
| A cap on the checkouts at once | One repository's hook fills a place, and with enough of them every place | As above. The disk's speed is the machine's, and nobody has met the load |
| Ask git for the folder's repository with no turn of the event loop, so the order is known at once | A folder on a disk that answers slowly stops the whole daemon | S4: later changes wait for that read and the daemon goes on |
| Correct the code of F18 in place of the sentence | A commit made by an agent in the worktree while git switched would leave a branch behind that the next try refuses | The hook that does all three was met only in a probe, and the sentence is what is false |
