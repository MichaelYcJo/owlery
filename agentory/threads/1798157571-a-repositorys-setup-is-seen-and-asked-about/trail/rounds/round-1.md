# Review round 1: 1798157571-a-repositorys-setup-is-seen-and-asked-about

```aicd
target: f2bb932ea against origin/release/next
```

The round reviews phases 1 and 2, the part of the work that merges first. Phases 3 and 4 are not built at the target and are not owed here. A first round carries no fact from an earlier record.

## Findings

### 1. The form's question says nothing of what an approval does not cover, where the frame says the question says it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/design.md:26`, `apps/desktop/src/renderer/view/setup-approval.ts:22`
evidence: executed `git grep -n -i -E 'script|package|reads from|checks out' -- apps/desktop/src/renderer/view/setup-approval.ts`; read `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/design.md:26`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/design.md:117`, `docs/architecture.md:346`
```

Why it matters: a person who ticks the box for `pnpm install` or `./scripts/setup.sh` approves that text. The scripts and the install steps the command then runs come from the commit the new worktree checks out, which anyone who lands a commit on the base wrote, and the daemon runs them with the person's rights in each later worktree with no further question. The window tells the person none of this. `frame/design.md:26`, the bullet of *Scope* headed "What an approved command reads from the worktree", says that the work says so in `docs/architecture.md` and in the ask's sentence. `docs/architecture.md` says it. The ask's sentence, `ASK_SAYS` at `setup-approval.ts:22`, does not: the search above printed no line. The frame's own item of `## Rule changes` for the form's row of `docs/design.md`, at `frame/design.md:117`, does not ask for it either, and the build followed that item. So two sentences of the frame disagree, and the target contradicts the one at line 26. A reader of that bullet, the inspector or a person who reads the pull request, takes the window to tell the person what the approval covers.

The choice the frame leaves is which sentence gives way. This round's view from the code is that the question gains the sentence, since the form is the one place the person decides, and the limit is the main thing an approval does not give. The block holds the sentence the question would gain, and the other way out. Finding 2 holds the whole text of `ASK_SAYS` with this sentence in it, and the rows of `docs/design.md` that follow from it.

```text
Either `ASK_SAYS` gains, after its first sentence:
  Your approval is of this text, and not of what the command runs from the worktree, such as a script or a package's install step that a later commit changes.
and the item of `## Rule changes` at frame/design.md:117, with its Korean edition at :121, gains the same fact, as finding 2 words the row.

Or frame/design.md:26 reads:
  The work says so in `docs/architecture.md`, and bounds nothing there.
```

```aicd
verdict: fixed facc2773e
answer: The form's question holds the sentence as the block words it: the approval is of the command's text and not of what the command runs from the worktree. Both editions of `docs/design.md` and the two items of `## Rule changes` in `frame/design.md` say the same, so the bullet of *Scope* is true. `view-setup-approval.test.ts` pins the question whole, and was seen red with the sentence taken out (`agentic mutate`, 2 mutants, 2 red). The search of the `evidence:` line now prints `setup-approval.ts:22`. The changelog says it too (`fbb3ea3c1`).
```

### 2. The form's sentence names a button and a count the form does not show, and the settings' sentence says the command runs while its box is clear

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/setup-approval.ts:22`, `apps/desktop/src/renderer/view/setup-approval.ts:58`, `docs/design.md:525`, `docs/design.md:527`, `docs/design.ko.md:525`, `docs/design.ko.md:527`, `apps/desktop/test/view-setup-approval.test.ts:24`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/design.md:117`
evidence: executed `git grep -n -F 'it runs with your rights' -- apps/desktop docs README.md README.ko.md`; read `apps/desktop/src/renderer/view/form.ts:203`, `apps/desktop/src/renderer/form.ts:584`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/screenshots/night-watch-light-issues-picked.png`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/screenshots/night-watch-light-settings.png`
```

Why it matters: these are the sentences a person decides by, and two of them are false in a state the window shows.

- With two issues or more picked, the form's button reads "Create 2 work items" (`view/form.ts:203`) and the press makes one work item for each issue. The sentence under the box is one constant (`form.ts:584`), and it says that `"Create" makes the work item` and names `the work item's view`. The committed shot of the view `issues-picked` shows both on one screen.
- In the repository's settings the sentence under the box reads "This repository names this command, and it runs with your rights in each new worktree." in both states of the box. With the box clear the daemon runs the command in no worktree (`worktree-setup.ts:394`), so the sentence says the opposite of what follows the Save. The form's sentence opens with the same clause, and only its second sentence says what a clear box does.

The search above printed the two constants and no other place. It is a search on the words, so a sentence that states the fact in other words escapes it. The rows of `docs/design.md` and `docs/design.ko.md` state the same content in other words, and the item of `## Rule changes` at `frame/design.md:117`, with `:121`, `:125` and `:129`, is what those rows were written from. The block replaces each. `apps/desktop/test/view-setup-approval.test.ts:24` pins five words of `ASK_SAYS` that the new text keeps. The fix pass pins the new text of both constants whole, as contract rule 14 asks of a sentence a person acts on. The sentence marked as finding 1's stays out where finding 1 is answered in the frame.

```text
apps/desktop/src/renderer/view/setup-approval.ts:22, ASK_SAYS:
  This repository names this command. With the box ticked, it runs with your rights in each new worktree of the repository until its text changes. Your approval is of this text, and not of what the command runs from the worktree, such as a script or a package's install step that a later commit changes. With the box clear, the work is made and the command does not run: you can approve it later in the repository's settings, then press "Run setup again" in a work item's view.
  (the third sentence is finding 1's)

apps/desktop/src/renderer/view/setup-approval.ts:58, COMMAND_SAYS:
  This repository names this command. While the box is ticked, it runs with your rights in each new worktree.

docs/design.md:527, in place of "that it runs with the person's rights in each new worktree, and what happens with the box not ticked: the work item is created,":
  that with the box ticked it runs with the person's rights in each new worktree until its text changes, that the approval is of the command's text and not of what the command runs from the worktree, and what happens with the box not ticked: the work is made,

docs/design.ko.md:527, in place of "명령이 새 worktree마다 사람의 권한으로 돈다는 것, 그리고 박스를 체크하지 않으면 어떻게 되는지를 말합니다.":
  박스를 체크하면 명령의 글이 바뀔 때까지 새 worktree마다 사람의 권한으로 돈다는 것, 승인은 명령의 글에 대한 것이고 명령이 worktree에서 돌리는 것에 대한 것이 아니라는 것, 그리고 박스를 체크하지 않으면 어떻게 되는지를 말합니다.

docs/design.md:525, in place of "and that it runs with the person's rights, and,":
  and that it runs with the person's rights while the box is ticked, and,

docs/design.ko.md:525, in place of "명령이 사람의 권한으로 돈다는 것을 말하고,":
  박스가 체크되어 있는 동안 명령이 사람의 권한으로 돈다는 것을 말하고,

The items of `## Rule changes` at frame/design.md:117, :121, :125 and :129 take the same four replacements, which the orchestrator writes.
```

```aicd
verdict: fixed facc2773e
answer: Both sentences, the rows of both editions of `docs/design.md` and the four items of `## Rule changes` take the block's texts. `view-setup-approval.test.ts` pins both sentences whole, in both states of the settings' sentence. The search of the `evidence:` line prints the new `ASK_SAYS`, the new `COMMAND_SAYS` and their pins in that file: each stands, since each says that the command runs with the box ticked. The pass also reworded `APPROVAL_MOVED` in `apps/desktop/src/daemon/setup-command.ts`, from the round's list outside its findings, so that it is true where the file holds another command and where it holds none, with `docs/product.md` in both editions, rows S6 and H4 and the code comments that state the same fact. `daemon-setup-approval.test.ts` pins it whole in the case where the file is gone, and was seen red against a sentence that tells the person to read the command the file holds now.
location: `apps/desktop/src/renderer/view/setup-approval.ts`, `docs/design.md`, `docs/design.ko.md`, `docs/product.md`, `docs/product.ko.md`, `apps/desktop/src/daemon/setup-command.ts`, `apps/desktop/test/view-setup-approval.test.ts`, `apps/desktop/test/daemon-setup-approval.test.ts`
```

### 3. The records state the second part's work as this pull request's

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/plan.md:47`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/design.md:140`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/gaps.md:14`
evidence: executed `git grep -n -F 'setupOwn' -- .`; executed `python3 <scratch>/test_tmp_rule_changes.py <root>`; read `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/plan.md:55`
```

Why it matters: the row of 2026-12-25 in `frame/plan.md` *Judgments of the run* cuts the work into two parts, and this part merges without phases 3 and 4. Three records a later step acts on still state the whole work.

- `frame/plan.md:47`, in *Operational impact*, says `repositories.json` gains the fields `setupApproved` and `setupOwn`. The first search printed `setupOwn` in `frame/design.md` and `frame/plan.md` alone: no code of the target reads or writes it. `agentic pr-body` copies *Operational impact* into the pull request's body, so the body would tell a person of a field this merge does not add.
- `frame/design.md` `## Rule changes`, from the item at line 140 to the one at line 200, holds the items of the person's own setup. The probe read each item's `to:` text in its document: the first 14 items stand there, and each of the 14 from line 140 on is absent, with its `from:` text still standing where it has one. A reader that writes or checks the released rule changes from this section acts on 14 rules the merge does not hold.
- `gaps.md:14` reads `nothing` under `## Not done`, while *Scope* items 6 to 9, rows S9 to S12 and the issue's first *Done when* item are not built at the target. A reader of the memo takes the issue as finished by this pull request.

`frame/plan.md` *Operational impact* and `gaps.md` have their text below. Where the second part's items of `## Rule changes`, *Scope*, the acceptance rows and H6 and H7 stand until that part is built is the orchestrator's choice of how the cut is recorded, and the block leaves it open.

```text
frame/plan.md:47:
  - `repositories.json` gains the field `setupApproved` of a repository. A daemon of an earlier build writes it back as it stood.

gaps.md, under `## Not done`:
  The issue's first *Done when* item: the settings show the repository's command only, and edit neither a command nor the listed files. *Scope* items 6 to 9 of `frame/design.md` and phases 3 and 4 of `frame/plan.md` hold it, and the work's second pull request builds them.
```

```aicd
verdict: fixed fbb3ea3c1
answer: The second part is a work item of its own, and this frame holds it no more: phases 3 and 4, *Scope* items 6 to 9, rows S9 to S12, H6 and H7, the value `person` of H3, decisions C5 and C6, the sections R2 and R3 and the 14 items of `## Rule changes` are taken out. *Scope* of `frame/design.md` and `gaps.md` *Not done* say whose work the issue's first *Done when* item is. *Operational impact* names `setupApproved` alone. The one statement of R2 this part rewrote, on the switch of a ready worktree in `docs/product.md`, moved to the table of R1. The `to:` text of each of the 14 items left stands in its document. The search for `setupOwn` prints this round record alone, which states what stood at its target.
location: `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/design.md`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/plan.md`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/questions.md`, `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/gaps.md`
```

### 4. No case reads back a stored setup that carries `unapproved`

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-setup.ts:436`, `apps/desktop/src/daemon/worktree-setup.ts:443`, `apps/desktop/test/repositories.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/worktree-setup.ts --replace '(value.unapproved === undefined || value.unapproved === true)' 'value.unapproved === undefined' --replace ', ...(unapproved === true ? { unapproved } : {}) };' ' };' --tests 'node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts test/repositories.test.ts' --cwd apps/desktop --timeout 400 --out <scratch>/mutants-worktree-setup-2`; executed the same command with `--tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts'`
```

Why it matters: H5 of `frame/design.md` has a setup that ran no command for want of an approval carry `unapproved`, and the view's "Setup" section says from it that the command did not run and how to run it. The daemon reads each stored setup at its start through `isWorktreeSetup` (`repositories.ts:166`) and `setupOf` (`repositories.ts:275`). The first mutant has `isWorktreeSetup` refuse a setup marked `unapproved`, which would have the next daemon set the whole list of repositories aside as unreadable. The second has `setupOf` drop the mark, after which the view says "The command ended." of a command that never ran. Both mutants survived the three files that hold the subject, `worktree-setup.test.ts`, `repositories.test.ts` and `daemon-setup-approval.test.ts`. The build's own mutation runs replaced other lines of the file. The code at the target is right, so the release ships the behaviour, and no case keeps the next edit from taking it back.

```ts
// apps/desktop/test/repositories.test.ts, one case beside the store's other cases of a work item's setup.
// It writes a work item whose setup is { ...a setup that succeeded, command: "pnpm install\n", unapproved: true }
// with the store, reads the file with a new RepositoryStore(dir), and expects
// workItems()[0]?.item.setup to match { command: "pnpm install\n", state: "succeeded", unapproved: true }.
// It is seen red with each of the two replacements on this finding's `evidence:` line.
```

```aicd
verdict: fixed bd005b954
answer: `repositories.test.ts` holds the case "reads back a setup that ran no command for want of an approval, its mark kept (#1094)". It was seen red with each of the two replacements of the `evidence:` line (`agentic mutate`, 2 mutants, 2 red, 0 survived).
```

## Confirmations

What matched: the change does what the issue's second *Done when* item asks. The form asks before a repository's command first runs, with its box clear at each opening, and the daemon keeps the approval before the setup begins (`apps/desktop/src/daemon/daemon-creation.ts:280`, `apps/desktop/test/setup-approval-window.test.ts`, read). The first item is the second part's, by the row of 2026-12-25 in `frame/plan.md` *Judgments of the run*.

What matched: no path that begins a setup runs a command the person did not approve. `git grep -n -E 'beginSetup\(|runReadySetup\(|startSetup\(' -- apps/desktop/src` lists a creation, each work item of a hand-over, a restore, "Run setup again" and the keeper of a ready worktree, and each reads the approval from the store as its setup begins (`daemon-creation.ts:282`, `daemon-creation.ts:616`, `daemon-archive.ts:461`, `daemon-panes.ts:262`, `ready-worktree.ts:457`). A release's opening, its take-on and the opening a daemon's start goes on with pass `approves: null` (`daemon-releases.ts:368`, `daemon-releases.ts:473`), so no release approves anything. A window of an earlier build sends no `approvesSetup`, which `daemon-creation.ts:453` reads as no approval. Starting a pane begins no setup.

What matched: the text that runs is the text judged. `beginSetup` reads the file once, compares that text with the approval and with the text shown, and `daemon-panes.ts#startSetup` runs that same text, so a file that changes after the read changes nothing of the run. An approval a creation carries is refused where the file holds another text as the creation's turn takes the message (`daemon-creation.ts:454`), and a file that changes after that gives `changed` at `worktree-setup.ts:391`.

What matched: an approval is of one text in one repository's folder (`setup-command.ts:28`, `setup-command.ts:34`). It is not of the base branch and not of what the command reads from the worktree, which `docs/architecture.md` *State lives in three places* says and the window does not (finding 1).

What matched: an agent that edits `.worktreesetup` in its worktree changes nothing until the main checkout holds the text, and a text the main checkout holds that is not the approved one runs in no worktree and is asked about again (`worktree-setup.ts:391`, `setup-command.ts:40`).

What matched: on the refusal of an approval of a command that moved on, the frame, the documents and the code say one thing. H2, H4 and row S6 of `frame/design.md`, `docs/product.md` *Foundation*, the comments of `setRepository` and `createWorkItem` in `apps/desktop/src/shared/protocol.ts`, `worktree-setup.ts#refuseMovedApproval` and the two cases of `daemon-setup-approval.test.ts` that name `APPROVAL_MOVED` were read against each other.

What matched: what worked before still works for a command the person approved, and the change for one they did not is the issue's ask. The merge `f2bb932ea` changed `ready-worktree.ts` in the disk sentence alone, and the keeper's case of this work still reads "kept free" there.

What matched: the tests protect the change. The build's mutation runs in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` replace the approval's read on each path, and this round's break is the row of `## Probes` and finding 4.

What matched: the case `apps/desktop/scripts/case-candidates.mjs --new origin/release/next` names as `unasserted`, `apps/desktop/test/setup-approval-window.test.ts:119`, stands. It holds no `expect`, and each of its steps is a wait that throws where the window or the worktree does not reach the state, the last one the command's line in the first worktree.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` holds the panes' subject, and the change adds one import and the approval's read to the call that runs a setup again.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the change adds the markup and the style of the two boxes to the two dialogs that stand in it.

One subject: `apps/desktop/src/renderer/renderer.ts` routes the daemon's messages, and the change passes one field of the plan on and tells the settings of a refusal.

One subject: `apps/desktop/test/daemon-releases.test.ts` holds the releases' subject over a running daemon, and the case added is a release's hand-overs under the approval.

One subject: `apps/desktop/test/menu-dialogs.test.ts` holds the menus' dialogs in the built app, and the change approves the command its case of the ready worktree needs.

One subject: `apps/desktop/test/repositories.test.ts` holds the store of repositories, and the case added is the field the store keeps.

One subject: `apps/desktop/test/work-item-form.test.ts` holds the form in the built app, and the change ticks the form's box where its case needs the command to run.

## Nits

| What differs | Location |
|---|---|
| The row of phase 2 lists `user-flow.md` for the flow of a creation among what the phase delivers and carries the phase's commit, and the work item holds no `user-flow.md`. `trail/phases/phase-2.md` says the builder draws it once the rounds end | `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the lint and the typecheck pass at the merge `f2bb932ea`. The build ran its cases before that merge, and this round ran the two files of its break alone | `agentory/threads/1798157571-a-repositorys-setup-is-seen-and-asked-about/gaps.md` `## Not verified` | the orchestrator's broad run |
| Whether Tab reaches each box and Space ticks it in the built app. Each box is a plain checkbox inside its label (`apps/desktop/src/renderer/index.html:1512`, `apps/desktop/src/renderer/index.html:1615`), the built-app case creates by Return with the box clear, and it ticks each box with the pointer | `apps/desktop/test/setup-approval-window.test.ts` | the orchestrator, by a press in the built app |
| What a window of an earlier build shows against this daemon. It draws no box and sends no approval, so no command runs, and its form and its "Setup" section were not read at that build | `apps/desktop/src/shared/protocol-work-item.ts:176` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/worktree-setup.ts --replace '(value.unapproved === undefined \|\| value.unapproved === true)' 'value.unapproved === undefined' --replace ', ...(unapproved === true ? { unapproved } : {}) };' ' };' --tests 'node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts test/repositories.test.ts' --cwd apps/desktop --timeout 400 --out <scratch>/mutants-worktree-setup-2`, in the round's clone, `<scratch>` being the round's scratch directory | 2 mutants, 0 red, 2 SURVIVED: no case failed |
| The same command with `--tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts'` and `--timeout 1500` | 2 mutants, 0 red, 2 SURVIVED: no case failed. A first run over the three files together ended with no verdict at 500 s, in its run of the file as it is |
| `python3 <scratch>/test_tmp_rule_changes.py <root>`, which reads each item of `frame/design.md` `## Rule changes` and looks for its `to:` and its `from:` text in the file it names | items 1 to 14: `to` stands. Items 15 to 28: `to` absent, and `from` still stands for each item that has one |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | 7 files named, each a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | 1 line, `unasserted`, `apps/desktop/test/setup-approval-window.test.ts:119` |
