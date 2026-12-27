# Changelog: a build starts once the issue it waits for is done, whoever did it

Issue #2017: a work item's plan can name issues whose work has to be in the base before the build starts. The wait for such an issue ended by itself only through a work item of the same Owlery. Where another session, another machine or a person finished the issue, the build waited for ever, and its line in the inbox said nothing of the wait.

- **The build starts by itself once the issue's work is in its base.** While a build waits, Owlery reads each issue that holds it on GitHub, through your `gh`. The wait for an issue ends once the base holds a commit that closes it. That is the commit, or the merge of the pull request, that GitHub names as what closed the issue. It is also the merge of a pull request of the same repository whose description says `Closes #7`, or another of GitHub's closing words before the issue's number. Such a pull request counts whether GitHub shows the issue as open or closed, because GitHub closes no issue from a merge into a branch other than the default one. A pull request that merged before the issue was opened again does not count.
- **Owlery looks again every five minutes while a build waits,** and at once when a window opens.
- **The inbox says that a build waits, and for which issues.** The line reads "Build waits for #7 and #9". It stands under "Needs you", and the bell counts it, where nothing on this machine will end the wait for one of the issues. That is so for an issue no work item here into the same base is made from, for one whose work item stopped, was archived, had its pull request closed or ended without one, for one whose merge the base does not hold, and for issues whose plans wait for each other. It is also so where the work item here waits on you without a line under "Needs you" of its own, as when it is cleared and the merge is yours, or when you gave Owlery the merge and only you can let it go: a step left for you, a pull request that is a draft or goes into another branch than the one you chose, a commit on GitHub that the branch here does not hold, or a release that holds the merge while its own close waits for you. The line stands under "Working" while none of that is so and each of the issues has a work item here that works, that waits for you on its own line, that Owlery merges with nothing of yours holding the merge, or whose pull request has just merged. Where something else of the work item waits for you, such as a question, the line says that instead.
- **The work item's view says what GitHub gave of an issue no work item here is made from.** It says that a commit closes the issue and the base does not hold it yet, that the issue was closed without a merged pull request or a commit, or that Owlery could not read it, and why.

**An issue closed by hand holds the build where no merged pull request says that it closes it.** Nothing says then that its work is in the base. "Start without…" in the work item's view starts the build without it.

**A pull request that says it closes an issue ends the wait, even where it did a part of the work.**

**A merge that was taken back still ends the wait.** Owlery asks whether the base holds the commit, and a revert leaves that commit in place. Press "Stop" on a build that has to wait for the work to come back. Where a pull request made elsewhere had closed the issue on GitHub, opening the issue again before the build starts keeps it waiting too.

**"Needs you" can stand on a build that waits for another machine at work.** Owlery cannot see that machine.

**Nothing starts while Owlery's background part does not run.** It ends a minute after the last window, agent and running chain, and a waiting build does not keep it. The build then starts once you open Owlery again.

**Until the background part has restarted on this build, a build waits as before,** and its line says nothing of the wait.
