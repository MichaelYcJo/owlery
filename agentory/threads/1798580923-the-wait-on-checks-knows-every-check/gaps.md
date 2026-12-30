# Closing memo: 1798580923-the-wait-on-checks-knows-every-check

## Not verified

```aicd
unverified: 1
item: Phase 1 on the real path: `scripts/checks-wait.mjs`, started within a minute of the opening or the push of another open pull request of this repository, ends at 0 with a line for `check` and one for the workflow `inspection`, or at 1 for a check that failed. Bound: 20 minutes
answerer: before the preflight: the orchestrator takes the run and closes the row, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* states; the run needs a pull request that opens during it
state: closed
closure: ran `node scripts/checks-wait.mjs 2182 2023fccf5aa9e3c20a1d2fa6d7962d7fa5ec252c --until 2026-12-30T11:47:35+09:00 --check check --check inspection` at `8094c55cc1c22ab2594278b8f23413c50c98e3e5`: exit 0 after 39 seconds. It was started at 11:27:35, seconds after the pull request opened, while the job `changes` still ran and `check`, which needs it, had not been listed. It printed a line for `check` and one for `inspection`, and each check it printed as passed was passed on GitHub
```

```aicd
unverified: 2
item: The full suite over the work item's tree, the repository-wide lint and the typecheck of the broad gate
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: closed
closure: ran `agentic gate` at `e37e724f60c4a122e9bf3010cd4fa1acffcfba67`: exit 0, as `trail/gate.md` says, but for the test files a person runs, which it names
```

```aicd
unverified: 3
item: Phase 2 on the real path: a session on the branch's tree, told that a phase changed `apps/desktop/src/renderer/view/line.ts` and asked, from `docs/testing.md` alone, which built-app files the phase runs before it hands back, names files by the view and no run of all of them. It runs nothing. Bound: 10 minutes
answerer: before the preflight: the orchestrator takes the run and closes the row, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* states; the run starts an agent
state: closed
closure: ran `bash verify-r3.sh` at `74ee54ac58f9645549b2e7f59891c57b82492ca5`: exit 0, over the answer a headless session of Claude Code gave in 59 seconds from a clone of the branch. It named 13 built-app files that read the line's second row, the search that found them and one command for them, and no run of all. The sentence on a file that holds many things came after it and does not speak of this change. The script reads the kept answer, in the orchestrator's scratch folder
```

```aicd
unverified: 4
item: Phase 3 on the real path: the app built from the branch, started as `docs/architecture.md` *Measure before building* has it, follows another open pull request of this repository from its opening. Its line reads "Checks running" until GitHub's last workflow run of the head ended, and "Checks passed" or the failed check after it, and the pull request's list names no workflow run then. Bound: 20 minutes
answerer: before the preflight: the orchestrator takes the run and closes the row, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* states; the run needs a pull request that opens during it
state: closed
closure: ran `node follow.mjs fix/2156-no-hung-read-holds-the-daemon --minutes 20` at `3e8a237dfcf514ee131b0fbd2d81c3715f80a5a3`: exit 0 with the app built from that commit, after which only records of the work item changed, and the run ended two minutes after the last change, within its bound. It followed the pull request #2195 from its opening at 22:11:13. The line read "Checks running" from the first read after the opening. GitHub's two workflow runs of the head ended at 22:11:41 and 22:11:48. The view read "Checks passed, 4 skipped" at 22:11:54, while the line read "Cleared", which stands in place of passed checks, and the list named no workflow run then. The same run over #2189 with an earlier build, `d9505aaa8`, gave the same
```

```aicd
unverified: 5
item: Phase 3: the full suite over the work item's tree, the repository-wide lint and the typecheck of the broad gate, among them the files of the layers `process`, `pty` and `app` that the listing prints for the phase's changed paths, but for those of `process` and `pty` that `trail/phases/phase-3.md` names as run
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: closed
closure: ran `agentic gate` at `a832f73dbb5815dfa1be4537ca5f0a0aa9fc00ab`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 6
item: Phase 4: the full suite over the work item's tree, the repository-wide lint and the typecheck of the broad gate, among them the files of the layers `process`, `pty` and `app` that the listing prints for the phase's changed paths, but for those of `process` and `pty` that `trail/phases/phase-4.md` names as run
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: closed
closure: ran `agentic gate` at `a832f73dbb5815dfa1be4537ca5f0a0aa9fc00ab`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 7
item: The fix pass of round 5: the full suite, the repository-wide lint and the typecheck of the broad gate, among them the files of the layers `daemon`, `process`, `pty` and `app` that `node apps/desktop/scripts/tests-reading.mjs` prints for the paths of `327c2e1ad` and `5c36ab145`, but for the 19 of `daemon` and 2 of `process` the pass ran
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: closed
closure: ran `agentic gate` at `a832f73dbb5815dfa1be4537ca5f0a0aa9fc00ab`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 8
item: The fix pass of round 6: the full suite, the repository-wide lint and the typecheck of the broad gate, among them the files that `node apps/desktop/scripts/tests-reading.mjs` prints for the paths of `edad4dabf` and `d43df71a9`, but for the 15 the pass ran
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: closed
closure: ran `agentic gate` at `a832f73dbb5815dfa1be4537ca5f0a0aa9fc00ab`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 9
item: Phase 5: the full suite over the work item's tree, the repository-wide lint and the typecheck of the broad gate, among them the files that the listing prints for the phase's changed paths, but for those `trail/phases/phase-5.md` names as run
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: closed
closure: ran `agentic gate` at `5c54f7982145939905fa190eaa4c974e7b4eb5a1`: exit 0, as `trail/gate.md` says
```

## Not done

Of phase 1, what the wait of `scripts/checks-wait.mjs` does not know:

- Two pull requests that stand on one commit share its workflow runs and its checks. Where a run of the one failed and a newer run of the same workflow, the other's, passed, the wait can pass, since GitHub's answer does not say which pull request a run belongs to and an older failed run is as a rule one that was run again.
- A commit with more than 100 workflow runs ends the wait at 2, since one page of GitHub's answer holds 100 and the command reads one. The line says how many GitHub counts. It never passes there.
- A check that a service outside GitHub's Actions has not posted yet is in no list and has no run, so the wait can pass before it where no `--check` names it.
- While a failed job is run again, the wait may end at 1 on the failure of the earlier attempt. On #2168, run 52478716764, attempt 5 began at 09:58:10Z and its `check` at 10:30:20Z, and the newest check of that name before then was attempt 4's failure, read from GitHub's times on 2026-12-30. GitHub's pages on running jobs again and on check runs do not say what the list shows in between, and no list was read during a rerun. It never passes there. It costs one false end that names the old check, and the orchestrator starts the wait again, for as long as the rerun's other jobs take, about 32 minutes there.
- A body edited, or a draft made ready, in the seconds before the wait starts gives the commit a new run of `inspection` that GitHub may not have made yet, and the wait can then pass on the run before it. And a pull request whose base was changed from a release branch to `main` keeps the `check` that judged it for the old base, without the suite. Both are read, not run, and each takes an act on GitHub beside the wait.

Of phase 2, what the rule on the built-app files leaves to the first broad gate, or leaves as it was:

- A built-app file fails for a change no search for the view finds: a view that changed through code far from it, or a helper of `apps/desktop/test/` the phase changed where no built-app file beside it changed. The gate then finds it after the rounds, and it costs one fix and one later gate, as `frame/plan.md` *Alternatives considered* accepts.
- The search reads names, so a file that holds the name for another reason is run too, and a short class such as `.second` names more files than open the view.
- A crafter that the Owl Chain runs in a pane on this repository is still told by its prompt to run `test:app`, against the rule of `docs/testing.md`, and may run every built-app file at the phase's end. `frame/design.md` *Cases left out* defers it to #2006.

Of phase 3, what the daemon's word of a pull request's checks does not know, or does beside it:

- Owlery keeps GitHub's last answer on a head's workflow runs in memory alone. Where it starts again and its first call for them fails, GitHub's list stands alone until the next read: a pull request whose run goes on reads "Checks passed" for half a minute, and a notification can say that its work item finished. One whose workflow failed loses that event with the word that it was handed on, and the read after makes it anew and tells it again.
- While the calls for the runs fail, a run that has ended meanwhile reads as it last stood, so the word comes later than GitHub's by as long as the calls fail.
- A run on a fork's commit that nobody approves is ended by GitHub as failed after 30 days, so the line of such a pull request then turns from "Checks passed" to "Check failed:". Round 5 read it of GitHub's runs, and no case holds it.
- A run that GitHub lists as `waiting`, as for a person's approval of a deployment, reads "Checks running" and not that it waits for a person. GitHub gives a wait for a timer the same status. The daemon stays for it for six hours at most.
- While a window is open, a run that never ends is read every 30 seconds for as long as it stands, as a check that never ends is at the base.
- A head with more than 100 workflow runs reads as GitHub's list alone gives it, since one page of the answer holds 100 and the daemon reads one. Where the daemon read the head while it had fewer, what that answer gave stands until a new commit, so a run that went on then keeps the line at "Checks running". Read, not run.
- The open pull request of an archived work item that a build waits for keeps the checks its last stored read gave. One that a read finds only after the archive is stored with GitHub's list alone, until the work item is restored and the watch reads it anew.
- A press of "Merge" and of the button that opens a pull request, and the chain's stage that opens one, each make the added call, so where GitHub does not answer it each takes up to the limit of one call, 60 seconds, longer.
- A press of "Merge" that GitHub refuses stores a run that failed among the checks, and its event and notification come with the watch's next read.
- A read of a pull request with no check listed whose merge Owlery owes can ask for the runs a second time, where it looks for a wait for an approval. Those two calls are not shared.
- Where GitHub took a merge into a queue, the pull request lists more than 50 checks, a workflow run stands among them, and Owlery starts again, it can ask for that merge a second time, since the list it stored is cut one check shorter. Read, not run.

Of phase 4, where a merge given to Owlery waits though it need not, or goes in where a check may still come:

- After a reopening a merge waits a minute at most for the first run GitHub starts for it. Where GitHub lists that run and not yet another of the same reopening, or starts the first later than a minute, the merge can go in before the other judged. So it can where the Mac's clock stands a minute or more from GitHub's, since the wait is counted on the Mac's. Where GitHub starts none, a work item's merge goes in at the watch's next read, up to five minutes later, or at a refresh.
- A release's close stops while its settle's or its own pull request is held for a base that was changed, and closing that pull request, as the sentence asks, takes the stop off until it is open again. A person who closes it and does not open it again reads another sentence of the close, which asks to reopen it. Read, not run.
- A failed run of another branch of the same repository on the same commit holds the merge while that branch's pull request is open, though GitHub names the branch of each run. It costs one rerun on GitHub or the close of the other.
- A base changed away and back holds the merge as one that stayed changed, since Owlery reads the last change alone. It costs one reopening.
- A commit with more than 100 workflow runs, or with 100 pull requests on GitHub's one page and no other open one among them, is never merged by Owlery. The line says what it could not read, and the person merges it.
- GitHub names no pull request of a fork by its commit. Where the pull requests of two forks stand on one commit, a failed run of the one behind a newer run of the other holds nothing, so the merge can go in past it.
- An earlier run that hangs holds the merge until it ends or a person cancels it, as the line says. No notification comes for it.
- A pull request whose base was changed, and whose head has no run for a pull request's event, is not held: a repository that runs its workflows at a push alone starts none for a new base.

Of phase 5, what the lists say of a merge that waits for the person's words:

- Once Owlery's commit of the words stands, and while GitHub answers no read, the lists can still say that the merge waits for that commit, since they keep the counts of the last read. The read that GitHub answers ends it, and nothing is lost. Read, not run.
- Between a second word and the end of the next try of the commit, the lists name the first word alone.
- Where the person removes the work item's folder by hand while a change of its route waits, the lists say that the merge waits for the route's commit, which Owlery does not try then, until the next read that GitHub answers, five minutes later at most where it answers. They then say that the folder is gone and that the merge is the person's. Nothing is lost. Run in round 8.
