<p align="center"><img src="apps/desktop/assets/icon/app-icon.svg" width="200" alt="Owlery's emblem: a warm white owl on a black rounded square"></p>

# Owlery

*English · [한국어](./README.ko.md)*

**Answer once, and come back to a pull request cleared by an AI that did not build it.**

Owlery (OWL-er-ee) is a desktop app that runs AICD on your repositories. A person answers the questions about one issue once and walks away. Design, implementation, review rounds and the inspection then follow without a person, and a pull request comes back carrying an inspection that anyone can read on GitHub.

**AICD, AI-Certified Development, is the method.** Its tagline is *Zero Self-Approval: no AI approves its own work.* The AIs that frame, craft, proof and inspect the work are independent of one another, and the inspector built none of what it inspects. The inspection is bound to one commit, and a commit that lands after it and changes more than the closing records shows on the pull request as a lapsed inspection. The [AICD specification](https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.md) defines the method, and [docs/aicd.md](docs/aicd.md) states how Owlery follows it. The [AICD site](https://aicd-workflows.pages.dev) shows the method on one page.

**Owlery is one tool that runs AICD, and the Owl Chain is its default workflow.** The Owl Chain is the workflow Owlery ships and keeps up: review rounds by a proofer, fix passes by a crafter, the repository's broad gate, and the inspector's verdict. A Claude Code pane of a repository on the Owl Chain carries it today, and milestone 3 of the [roadmap](docs/roadmap.md#milestones) has Owlery's daemon run it for an issue a person hands over.

An owlery is a place where owls live. The owls are the agents. Owlery's emblem is the owl without the wax, and the owl on red wax is the inspection's mark, which the window draws at a cleared inspection's place. The details are in [docs/name.md](docs/name.md).

## Install

**Owlery is an unfinished preview.** Milestone 3's hand-over of an issue is built and tested, but it has not yet been run end to end on a real issue, and parts of the app will change before the first public release. Use it on a repository where a failed run costs nothing, and file what breaks as an issue.

Owlery runs on a Mac with Apple silicon, an M1 chip or later, and macOS 13 Ventura or later. It does not open on an Intel Mac or on an earlier macOS.

1. Download `Owlery-arm64.dmg` from the newest release: <https://github.com/MichaelYcJo/owlery/releases/latest/download/Owlery-arm64.dmg>. Each release's download is on the [releases page](https://github.com/MichaelYcJo/owlery/releases).
2. Open the `.dmg` and drag Owlery into Applications.
3. Open Owlery from Applications.

Until a build is signed with Apple's Developer ID certificate, macOS refuses its first open. The alert says that Apple could not check the app for malicious software, and it offers no button that opens the app. Its wording differs between versions of macOS. To open the app:

4. Open System Settings, click Privacy & Security, and scroll down.
5. Click "Open Anyway" beside the line about Owlery, and confirm with "Open".

Owlery opens on the inbox. It runs your own `claude`, `git` and `gh` through your login shell, so each has to be installed and on the `PATH` your login shell sets.

**An Owlery signed with the Developer ID certificate updates itself, on your word.** It asks GitHub for the newest published release when it starts, every six hours, and when you choose "Check for Updates…" from the Owlery menu. A draft or a prerelease is never offered. Where the newest release is newer, the status line at the foot of the sidebar names it: click that line, then "Download". Owlery checks the downloaded app's signature, its notarization and its version, and then offers "Restart", which quits Owlery and opens the newer version in its place. The restart does not stop Owlery's background process, so the sessions it holds keep running and the newer window attaches to them. A plain Quit installs nothing. Where an update fails, Owlery says what failed and keeps running.

**An Owlery built without that signature does not update itself.** "Check for Updates…" says so, and asks GitHub nothing. To install a newer version by hand, or to go back to an older one, download that release's `.dmg` from the [releases page](https://github.com/MichaelYcJo/owlery/releases) and replace the app in Applications. The same way leaves a version whose update does not work. Where the Owlery you replace is older than version 0.8.0, first choose "Quit Owlery Completely…" from the Owlery menu: its background process reads its files from inside the app and opens no new pane once the app is replaced, and that choice ends the process and the sessions it holds. Where the Owlery you replace is version 0.8.0 or later, a plain Quit is enough: its background process runs from a copy of its files outside the app, so it and its sessions keep running while the app is replaced, and the newer app attaches to them.

## Run it

Release 0.0.1 runs this much. The window opens on the inbox. A work item gets a branch and a worktree of its own, terminal panes open in that worktree, and one question can be put to a headless Claude session. The review rounds and the inspection came with milestone 2 of the [roadmap](docs/roadmap.md#milestones).

You need macOS, Node.js and pnpm 10.33.0. The commands below were run with Node.js 26.13.1. Run them from the top of the repository:

```
pnpm install
pnpm --filter @owlery/desktop start
```

The install downloads Electron's binary, and the first start opens the window.

## A work item's worktree: its setup and its ports

**A repository names what a new worktree gets in two files at the top of its main checkout, which Owlery reads and never writes.** `.worktreeinclude` holds patterns in the syntax of `.gitignore`, and a new worktree gets each ignored path they match, such as `.env`, copied from the main checkout. `.worktreesetup` holds one command, such as `pnpm install`, which a new worktree runs in a shell pane of its work item, through your login shell, or ahead of time with no pane where the repository keeps a worktree ready, as the last paragraphs of this section say. A command that runs several steps names a script of the repository's, such as `./scripts/setup.sh`. The "New work item" form shows the command before you create the work item. A setup that fails leaves the work item created and usable: its line says "Setup failed", and its view says what was copied and how the command ended, and offers to run the setup again.

**Each work item holds ten consecutive ports that no other work item holds.** The first is a multiple of ten from 41000 to 47990, and a block where another program already listens is skipped. The setup's command and every pane of the work item receive the block in three variables:

| Variable | Holds |
|---|---|
| `OWLERY_PORT` | the first port of the block |
| `OWLERY_PORT_COUNT` | how many ports the block holds, `10` |
| `PORT` | the first port again, which many dev servers read |

So two work items that start the same dev server do not ask for the same port. A server that takes its port from its own configuration takes it where the command names `$OWLERY_PORT`, as in `pnpm dev --port $OWLERY_PORT`. The variables are set before your login shell starts, so a profile of yours that sets one of them wins. The work item's view names its ports under "Ports". Owlery writes no file for them: a repository that wants them in its `.env` writes them there from its `.worktreesetup` command. The work item keeps its block while it is archived, and frees it when it is deleted.

**A repository can keep one worktree ready, so that a new work item starts with its setup done.** Tick "Keep a worktree ready" in the repository's settings, which show the command `.worktreesetup` holds. Owlery then makes one worktree at the commit a new work item would start from, copies into it what `.worktreeinclude` names, and runs that command there with no pane, through your login shell and with a block of ports of its own. The command takes its turn after every other heavy command, gives the turn up whenever a heavy command other than a ready worktree's setup asks, and takes no turn while such a command holds one. A work item made from "New work item" with no branch picked takes the ready worktree, moved to the folder the form showed: no setup pane starts, its line shows no setup, and its view says the setup ran ahead. Where the base moved, where `.worktreeinclude`, `.worktreesetup` or a path the first names changed, or where the ready worktree is not ready yet, the work item is set up as before, and Owlery makes the ready worktree again. It runs only the command you were shown when you ticked the box: where `.worktreesetup` holds another, it keeps none until you save the settings with the new one. The settings say whether the ready worktree waits, is being set up, is ready, failed or is held, and why.

**The ready worktree holds its disk at all times, and counts among the worktrees under the cap the Machine dialog sets.** Owlery keeps none where it would pass that cap or leave less than 10 GB free on the disk. `git worktree list` shows it locked with the reason `owlery ready worktree`, in a folder whose name starts with `.owlery-ready-`, beside the repository's other worktrees. Leave keeping off for a repository whose install writes its own folder's path and breaks once the folder moves, as a virtual environment's scripts do. Turning keeping off removes the ready worktree. Where git refuses to remove one, or the daemon stops while git removes it, the worktree stays locked and the daemon tries again at each start, whether or not the repository is still in Owlery. Where its folder still stands after a try, the Machine dialog names it under "Ready worktrees not removed" with its folder, why git did not remove it, and what you do about it by hand. A daemon of release 0.8.0 could leave a ready worktree unlocked and named nowhere, which no start finds: `git worktree list` shows it with no lock, in a folder whose name starts with `.owlery-ready-`, and you can remove it with `git worktree remove --force <folder>`. A daemon of an earlier build leaves one where it stands, and you can remove it with `git worktree unlock <folder>` and then `git worktree remove --force <folder>`. A daemon of this build, started again, keeps it as the repository's ready worktree where keeping is still on, and removes it where keeping is off.

## The inspection check on GitHub

When a repository is connected, Owlery commits a workflow to it, `.github/workflows/owlery-inspection.yml`. On each pull request the workflow runs Owlery's pull request check, which reads the records the work item committed under `agentory/`. The check posts its verdict as a GitHub commit status named `inspection` on the pull request's head commit. The status's description is the title below, and its link opens the workflow's run, whose summary holds the newest verdict block and each line the check refused. A status stands under no workflow run, so an edit of the body that cancels the run of a push hides no verdict. A status has no neutral state, so a result that judged nothing passes on GitHub with its title, and Owlery reads it as neutral by that title. The workflow checks out that same commit, and never the merge of it into the base that GitHub prepares for a pull request, so a change the base gained and the branch has not merged lapses neither the inspection nor the broad gate's run. The workflow's own job, `records`, fails where `inspection` fails and passes where it passes. A person without the app reads the verdict there, and in the inspection section at the top of the pull request's body, which is a copy of the newest verdict block of the work item's `inspection.md`. A commit pushed after the inspection lapses it, and the check fails until a new inspection is cleared. A merge of the base whose resolution git made keeps the inspection, a file that the branch and the base both changed and git merged with no conflict among it, and the check fails until the broad gate runs at the merge. The check reads the same committed records as the app, and the two judge alike what lands after an inspection the app cleared. Records that no chain of the app commits, written by hand or by another tool, can be judged apart by the two. The title of a cleared and of a lapsed inspection names the Owl Chain where every verdict block the title names holds `workflow: owl-chain`, the line Owlery writes to name the workflow that produced the inspection, and names no workflow otherwise.

| Result of `inspection` | Title | When |
|---|---|---|
| Passed | "Cleared by the Owl Chain at" and the inspected commit, or "Cleared at" and the inspected commit for an inspection of another workflow or of none | A ready pull request whose head commit carries a cleared inspection, and a draft that would pass once ready |
| Failed | "Not cleared: the repository's list of accepted inspectors does not read" | A ready pull request whose base holds a list of accepted inspectors that does not read, where the check judges a work item's newest verdict block |
| Failed | "Not cleared: inspected by" and each module the base's list of accepted inspectors leaves out, once, then ", which the repository does not accept", a verdict block that names no module being written "no named module" | A ready pull request where the newest verdict block of a work item the check judges names an inspector module the base's list leaves out, or names none, beside any other refusal but a list that does not read |
| Failed | "Inspection of the Owl Chain lapsed: a commit landed after" and the inspected commit, or "Inspection lapsed: a commit landed after" and the inspected commit for an inspection of another workflow or of none | A ready pull request whose head commit holds an inspection that a later commit lapsed, and one whose newest run of the broad gate a merge of the base left behind its head. A merge of the base lapses the inspection itself only at a path the pull request still changes whose content at the head its resolution changed, where the merge commit differs from git's own merge of its two parents, or whose content on the base moved since the inspected commit forked from it, at a path where the merge, or a commit of the branch's own, took the pull request's change back, to the fork's content where the base never moved the path and to the base's content where it did and the inspected commit changed the path, and where its resolution cannot be read, as for a merge of more than two parents |
| Failed | "Not cleared: no inspection at the head commit" | A ready pull request whose head commit holds no cleared inspection |
| Failed | "Not cleared: the work item's route takes no inspection" | The same pull request, where each work item with no cleared inspection answers `Inspection` with `none` in its `routing.md` ([docs/aicd.md](docs/aicd.md#a-work-items-route)) |
| Failed | "The body lacks a screenshot's link" | A ready pull request whose body lacks a link to a file under a work item's `screenshots/` at the head commit, at a commit that holds that file as the head commit does ([docs/design.md](docs/design.md#a-pull-request-that-changes-the-window-carries-its-screenshots)), where no other part of the check refuses it |
| Failed | "The records are refused" | A ready pull request whose records fail another part of the check |
| Passed on GitHub, neutral in Owlery | "Draft: judged when it is ready" | A draft that would be refused once ready |
| Passed on GitHub, neutral in Owlery | "Skipped for a hotfix branch: no cleared inspection at the head commit" | A ready pull request whose branch's name starts with the repository's hotfix prefix, where a failed title above or "Not judged: no work item is declared" would stand on another branch |
| Passed on GitHub, neutral in Owlery | "Skipped for a hotfix branch: cleared at the head commit, with other refusals" | The same pull request, where its head commit holds a cleared inspection that no later commit lapsed and that the base's list of accepted inspectors accepts, and another part of the check refuses it |
| Passed | "Not judged: no work item is declared" | A pull request that declares no work item, on a branch that is no hotfix branch |
| Failed | "The inspection check could not run" | The check could not read the checkout or the base branch it is judged against |

**A repository can name the inspector modules whose inspections clear its pull requests.** It writes their names under the key `Accepted inspectors` of `agentory/config.json`, as an array such as `["owl-chain"]`, and the check reads that array on the pull request's base branch, at the commit the check is judged against. [docs/aicd.md](docs/aicd.md#the-inspection-and-its-check) states what the list accepts and refuses. A workflow that fetches a check older than the list runs one that does not read it, until the workflow moves to a later check. The two titles above name each refusal.

**A branch whose name starts with the repository's hotfix prefix gets a check that passes on GitHub and that Owlery reads as neutral, where another branch would be refused or passed as not judged.** An urgent fix cannot wait for an inspection. The prefix is the key `Hotfix prefix` of `agentory/config.json`, read on the pull request's base branch at the commit the check is judged against, and [docs/aicd.md](docs/aicd.md#the-inspection-and-its-check) states what the key holds and which results of the check turn neutral. The run's summary opens with the branch, the prefix, the file and the base it was read at, then lists each refusal as on any other branch. A workflow that fetches a check older than the prefix runs one that does not read it, and that check fails such a pull request as any other.

**An administrator of the repository makes the check required.** In the repository's rules for the base branch on GitHub, under the rule that requires status checks to pass, the administrator adds `inspection` from any source, and names no app as the one it must come from, since the check posts it as a commit status with the workflow run's token. Owlery changes no setting of the repository, and the app's dialog "Records and check" says the same. A pull request from a fork gets no `inspection`, because GitHub gives its workflow run a token that cannot write a status, so a required check holds that pull request until an administrator lets it through.

**A repository connected by an earlier Owlery moves to AICD's forms in one commit.** Owlery reads no record of the earlier form and runs no chain on it, and the repository's row says that its records are in the earlier form. The dialog "Records and check" shows the commit that moves the records to `agentory/` in AICD's forms and replaces the earlier workflow with `owlery-inspection.yml`, and writes nothing until the person confirms. An inspection cleared before the move lapses at the move's commit. A rule that required the check the earlier workflow posted has to require `inspection` in its place, since no workflow posts that check after the move. [docs/architecture.md](docs/architecture.md#records-are-committed-to-the-repository) names the earlier forms. A work item's branch that held records before the move moves its own with the chain command's `migrate`.

**The verdict is a check, and never an approving review.** Owlery writes no review, and it merges a pull request only under the conditions [docs/aicd.md *What holds for every workflow*](docs/aicd.md#what-holds-for-every-workflow) item 7 gives, among them that the person chose the merge destination for its work item and that the inspection is cleared at the pull request's head. A person's press of "Merge" in a work item's view is that person's own merge, made through their `gh`, so none of those conditions holds it. It merges into whatever base the pull request names, while the inspection is cleared at the branch's head or the branch is a hotfix branch, under the conditions [docs/aicd.md *What holds for every workflow*](docs/aicd.md#what-holds-for-every-workflow) item 7 gives the press, and GitHub's own rules on the base, its required checks among them, decide the rest.

## Documents

| Document | What it holds |
|---|---|
| [docs/aicd.md](docs/aicd.md) | How Owlery runs AICD: its choices, what it takes from each principle, its own names and record forms, its check, what a workflow is, and what holds for every workflow |
| [docs/product.md](docs/product.md) | The promise, who it is for, the three places the inspection is shown, performance hypotheses and the benchmark plan, what we deliberately don't do, the first session |
| [docs/architecture.md](docs/architecture.md) | How the app, the daemon, the agent adapters and the Owl Chain fit together, where Owlery started, how order and judgment are split, the rule for the first milestone's shape and what follows the first version, memory design, the screen framework, the editor component, what to measure before building |
| [docs/testing.md](docs/testing.md) | How a case of the desktop app's suite is written and run: its layers, its worlds, its git, its stand-ins and its waits, the budget each file is read against, how a run is measured, and which runs a work item and `check` take |
| [docs/roadmap.md](docs/roadmap.md) | What Owlery builds, in what order, and when it is done: the milestones of the first version, the grounds for their order, the done criteria, and the decisions left open |
| [docs/name.md](docs/name.md) | The meaning and origin of the name, its pronunciation, what to keep in mind, and the emblem |
| [docs/design.md](docs/design.md) | How the window looks and speaks: its principles, the three themes and every value each draws with, the forms of its parts and their states, the voice of its words, what it stays clear of, and the screenshots a pull request that changes the window carries |

## Where Owlery started

Owlery started from [AgenticSeal](https://github.com/MichaelYcJo/AgenticSeal), a Claude Code plugin that runs the same method. On 2026-11-28 the owner set that AICD is the method and a product only expresses it, that the plugin keeps its name `agentic`, and that both tools keep their records under `agentory/` (MichaelYcJo/AgenticSeal#1651, MichaelYcJo/AgenticSeal#1658). Owlery does not run on that plugin. Its role bundle and its pull request check started from the plugin's files and are Owlery's own, and Owlery's code runs the order. What was taken, and the licence of the taken files, are in [docs/architecture.md](docs/architecture.md#where-owlery-started).

## License

Apache License 2.0. Why, and how code from other projects is taken, is in [docs/architecture.md](docs/architecture.md#license-and-code-from-other-projects). The Owlery and AgenticSeal names and the owl emblem are not under that license, and [TRADEMARKS.md](TRADEMARKS.md) states what they are under.
