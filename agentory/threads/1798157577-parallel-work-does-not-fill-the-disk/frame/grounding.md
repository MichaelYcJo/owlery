# Grounding: parallel work does not fill the disk

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Memory design*, "The limits Owlery keeps are defaults read from the person's machine, which the person sees and changes." | the number is a row of the Machine dialog and no hidden constant (*Scope* item 3) |
| `docs/architecture.md` *Memory design*, "Creating a work item warns" | a creation is not held (*Scope*, out) |
| `docs/architecture.md` *Memory design*, "A headless session over the cap on agents waits in a queue" | the hold uses that queue, and a pane never waits (D1, D8) |
| `docs/architecture.md` *Agent adapters*, "A role session's commands run in the operating system's sandbox" | a clone stands in the scratch folder, and `git clone --shared` has to work with no write to the repository's git folder (C1) |
| `docs/architecture.md` *Overall layout*, on where a new subject's code stands | the two new modules, and no growth of `apps/desktop/src/daemon/daemon-role-sessions.ts` past its bound |
| `apps/desktop/role-bundle/README.md`, on the texts taken from AgenticSeal | the bundle's texts are Owlery's to change, and `taken.json` keeps its releases |
| `docs/roadmap.md` *Releases and the tracker*, the conditions for an issue | what each part of *What the daemon could do beyond the issue* says of itself |

## Facts

What produced the fall of 2026-12-14 cannot be read any more. What the same kind of work writes was measured on the owner's machine on 2026-12-25, reading sizes alone. **Private** below is what a removal of the files would free, read for each file with `getattrlist` (`ATTR_CMNEXT_PRIVATESIZE`); `du` also counts blocks that APFS shares between copies.

- **F1. The scratch folders of agents' sessions hold the most by far, and they hold clones.** `executed`, `du -xk -d 4` over Claude Code's temporary folder: 89.2 GB there, 78.9 GB of it one session's scratchpad (37.5 GB private) and 11.5 GB another's of four days earlier (all private). Under the first stood 155 `node_modules` folders. One inspection's folder held eight clones. AgenticSeal's rules have its agents clone there and remove nothing. Those folders are made outside this repository, by Claude Code and the plugin.
- **F2. Owlery's own role sessions do the same, by this repository's texts.** The role bundle has a framer, a proofer and an inspector clone the repository into a scratch folder with `git clone --no-local`, or with a plain clone where the text names no flag. So a producer stands in this repository, and the work changes it.
- **F3. Nearly all of a clone is a copy of the repository's objects.** `executed`: a clone of this repository with its dependencies is 366 MB private, 332 MB of it `.git`.
- **F4. In the sandbox a plain clone copies them too, and `--shared` copies none.** `executed`, under `sandbox-exec` with a profile that refuses writes to the worktree and the repository: the `.git` of `git clone` was 418 MB private, of `git clone --no-local` 337 MB, and of `git clone --shared` under 1 MB. The shared clone of a linked worktree stood at its head, took a commit, and showed its diff; the whole clone was 46 MB by `du`.
- **F5. Nothing removes a scratch folder whose daemon died.** The daemon removes a session's folder when the session's process ends (`apps/desktop/src/daemon/daemon-role-sessions.ts`). `git grep` for the folder's name finds no other remover, and a case of `apps/desktop/test/daemon-role-sessions.test.ts` holds that an earlier daemon's folder stays.
- **F6. A worktree installed by pnpm takes little of its own.** `executed`: 574 MB by `du`, 33 MB private, since pnpm clones its store's files on APFS. A repository whose install copies its files takes all of it.
- **F7. The suite's leftovers are small.** `executed`: the person's temporary folder held 61 MB in all, its folders named for Owlery's cases empty. The launcher's folder of a running suite held 47 MB, and one left by an ended run 1.7 MB, which a later run of the launcher removes (`apps/desktop/scripts/suite-folder.mjs`).
- **F8. The other files of the run folder are small or a person's own**: the store of an archive and the copies of a merge taken back are the person's work, which `docs/product.md` has Owlery keep until the person deletes them, and a ready worktree git would not remove is retried at each start and named in the Machine dialog (#1327).
- **F9. The daemon reads the disk at its start, at a client's connection, at the Machine dialog and at a plan**, and nothing reads it as a session starts (`apps/desktop/src/daemon/daemon-machine.ts`).
- **F10. Every headless session begins at one place and waits in one queue**, which asks for the cap on agents alone (`apps/desktop/src/daemon/daemon-role-sessions.ts`).
- **F11. A role session's process names its scratch folder in its command line.** The adapter gives the folder as the last argument of `--add-dir` (`apps/desktop/src/daemon/adapters/claude.ts`). `executed`, `ps -axww -o pid=,command=`: a running Claude Code shows the arguments it was started with. The daemon already reads the processes and matches a folder in a command line (`apps/desktop/src/daemon/gate-leftovers.ts`).
- **F12. One daemon runs on a run folder at a time** (`apps/desktop/src/daemon/run-folder-hold.ts`), so a scratch folder this daemon did not make has no other daemon at work.
- **F13. A cap a person sets has a whole path already**: the store, the message, the row with its default, the refusal, and the rule for a daemon of an older build. The share of a usage limit was added that way.
- **F14. The limits of the files the work grows.** A file under `apps/desktop/src` or `apps/desktop/test` holds at most 1,000 lines (`scripts/file-sizes.mjs`). `executed`, `wc -l`: `apps/desktop/src/daemon/daemon-role-sessions.ts` 829, `apps/desktop/src/daemon/daemon-machine.ts` 574, `apps/desktop/src/renderer/view/facts.ts` 534. *Scope* items 2 and 4 place the new subjects outside the first.
- **F15. The number's limit outside the repository** is the volume itself: its size, and the space macOS can free by itself, which the Finder may count as available and the daemon's read does not (`unverified`; the person's own Mac answers it, and D4 is the way on in either case). The work keeps the 10 GB the tree holds and sets no other number from a run.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The hold alone, with the clones and the left folders as they are | Work stops at a disk Owlery itself filled, and the person frees it by hand each time | It is the fix of the symptom, and the producer stands in this repository (F2, F5) |
| Items 1 and 2 alone, with no hold | The disk falls for another reason, such as a pane's agent (F1), and an unattended chain goes on starting sessions until git and Claude Code fail | The issue's case is one where nothing in Owlery saw the disk fall, and the hold is what stops it from adding to it |
| Remove every folder of `scratch/` at the start without a look at the processes | A session that outlived a killed daemon loses the files it works in | The read costs one `ps` (F11) |
| Store each scratch folder's process beside it | A folder an older build left names none, and stays for good | The command line serves both |
| A limit on the size of a scratch folder | A session is ended or refused in the middle of paid work | Nothing measured says what limit is right once the clones are small |
| A clone with hard links | The sandbox refuses the link into the repository, so git copies (F4) | It saves nothing there |
| A button "Start anyway" on the held work item | Each held work item, and each next stage of it, asks for a press again, and a Mac whose disk is always near 10 GB asks for one at every stage | One number answers all of them and outlives the daemon |
| A warning and no hold | Nobody is at the window when an unattended chain fills the disk | The case the issue reports |
| A hold on every start, a creation and a heavy command among them | The person cannot make a work item or finish a gate that would free the disk soonest | See the *Scope*'s out list |
