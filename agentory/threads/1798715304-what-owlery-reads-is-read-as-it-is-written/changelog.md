# Changelog: what a login shell answers, what a review writes and a mistyped pattern of branches are read as they were meant

## Fewer reviews and inspections are refused for HTML, a comment or quoted code in their text

Issues #2104 and #2237. The agents that review and inspect a work item write what they find as plain text, with a small marked block for each finding and each verdict that Owlery reads. A line of HTML in that text, such as `<div>` or a `<details>` section, a comment, or some code quoted in a list could leave Owlery unable to tell where a block stood. It then refused the whole answer, and the review or the inspection failed, although nothing was wrong with what the agent had found.

- **A line of HTML, a comment or quoted code above a block no longer keeps Owlery from reading it**, but for the cases the third and the fifth point name. That is so for reviews and inspections, and for the other records Owlery keeps of a work item in the same form, such as the decisions and the runs of the broad gate.
- **The check `inspection` on a pull request reads the records by the same rule.** In a repository you connected, the check runs at the Owlery release its workflow names. Until that names this release or a later one, the check still refuses such a record, with the line.
- **A block is still refused where it may be only an example, or where Owlery cannot tell.** The review or the inspection then still fails, and Owlery names the line and says what to change. A finding that went missing without a word would cost you more. A block is refused where:
  - it stands inside a comment, in quoted code in a list, or behind something else on its first line
  - quoted code above it was never closed, or was closed with fewer backticks than it opened with
  - a line of backticks or of `~~~` alone below it was never closed, since that line may end an example whose first line went missing
  - it stands in a longer fence, and another fence of the record was left open or closed with another length
  - it has no closing line
- **A record that leaves quoted code open at its end is refused as well**, with the line of that code, unless the code stands in a list. Owlery could not read what it writes below it later.
- **A block quoted between `<pre>` and `</pre>` is still refused, and Owlery now says why.** So is one inside `<script>`, `<style>` or `<textarea>`: such a tag shows its text as it is written, so the block may be an example. Where such a tag is never closed, each block below it is refused, or the tag itself where no block follows.
- **An inspection that leaves a comment open, or quoted code in a list, is taken, and so is the next one.** Before, it failed for that line. Owlery ends such a comment on the line that opens it, as it writes the inspection.
- **An inspection you take back by putting it in a comment does not count.** Owlery and the check `inspection` refuse the record at that inspection's heading or at its verdict, and say to delete it with the comment. That is so where the comment may still be open there, whether it opens at the start of a line, in a list, behind `>`, or behind a tag or another comment on its line, also where you forgot to end it. A comment that opens behind other words, outside any HTML, hides nothing on the page, so the inspection still counts.
- **An inspection that repeats the line `## Run <N>` of an earlier one in quoted code is refused**, since Owlery begins another inspection at each such line. The message says to write `>` before the line.
- **A work item no longer stays cleared on an older verdict where a newer inspection stands below it whose verdict cannot be read**, as where the first line of its block has a space at its end. Owlery and the check `inspection` then refuse the inspection and name a line of the newer section: its heading, where that is written with `##`, or a line that opens with `Verdict:`. A heading written with `##` below the newest verdict is refused with no verdict under it too, and the message says to move it above that verdict or delete it.
- **A plan's block that names the work its build waits for is no longer passed over where quoted code above it was closed with another number of backticks**, or where words stand before it on its first line. The plan is refused with the block's line, since the build would have started without that work.
- **A review is refused too where a finding stands inside what reads as a quotation and the numbers of the other findings skip it.** Owlery names the finding's line.
- **An example is quoted in a fence of four backticks that also closes with four**, and nothing is read from it, as before. The agents that review and inspect are now told so.
- **A settle no longer keeps a work item's records only because a comment or a line of HTML stands above or below the blocks of its `gaps.md`.**
- **Where Owlery cannot read the block of a plan that names the work its build waits for, the message now says what to change**, such as the line of quoted code above the block that was left open.

## The settings say which pattern of "Branches you merge" matches no branch

Issue #2080. In a repository's settings, "Branches you merge" holds patterns for the branches whose merge stays yours, such as `release/*`. A mistyped one, such as `relase/*`, was taken with no word. Where you had given Owlery a work item's merge, it could then merge into the branch you meant to keep.

- **A Save tells you which of the patterns you set match no branch.** The settings stay open and name each one. The patterns are saved all the same.
- **The settings name such a pattern each time you open them**, under the field, as a hint and not as an error. So you also see one you saved before this version, and one whose last branch was deleted later. Once a branch matches, the settings no longer name it when you open them.
- **A pattern for a branch you have yet to make can stay.** Once that branch exists, Owlery merges no work item's pull request into it, and the text says to leave such a pattern.
- **What a Save says stays in the settings.** The line at the foot of the sidebar no longer repeats it in the colour of a failure after you close them. This holds for a line of "Your files to copy" that does nothing too. Where you close the settings before the answer comes, that line still says it.

**What to know:** Owlery compares the patterns with the branches your clone holds, and does not ask GitHub. A pattern for a branch that GitHub holds and your clone has not fetched is named too, although it is right. It already does its work for that branch, and the text says to leave it.

In a clone whose remote has a slash in its name, such as `team/origin`, Owlery reads the remote's branches under a wrong name. There the settings can name a pattern that works, and say nothing of one that does not. For a branch `hotfix/1` of that remote, `hotfix/*` is the pattern that keeps Owlery's merges out, although the settings name it, and `origin/hotfix/*` does not. GitHub's own name for the branch is the one to write the pattern for.

## Owlery starts your agents where your login shell is fish, tcsh, csh or nushell, and takes the claude that an alias names

Issues #2099 and #2236: Owlery asks your login shell where `claude` is, and starts your Claude Code panes and a repository's setup command through that shell. It asked in the words of zsh and bash alone. Where your login shell was fish, tcsh, csh or nushell, no stage of the owl chain started, and Owlery said that claude was not found although it ran in your terminal.

- **Stages, Claude Code panes and setup commands now start with these shells too.** Your shell reads its own configuration first, and `/bin/sh` then runs Owlery's line with what that configuration exports, such as `PATH`.
- **With these shells, a repository's setup command is a line for `/bin/sh`.** fish and nushell read it themselves before, so a setup command in the words of one of them has to be written anew. The settings now say this beside "Your setup command".
- **An alias named `claude` that holds the path of a file and nothing else is taken as that file**, also where `PATH` holds another `claude`. The path may open with `~/`, and holds no space. This works in zsh, bash, sh, ksh, dash, fish, tcsh, csh and nushell. Where you have such an alias and Owlery asks you to put Claude Code's own program on your `PATH`, give that program's path to the alias instead, since the alias counts first.
- **An alias that holds more than a path, or a function named `claude`, is not run.** No stage starts with it, and the message says which of the two your shell answered, how to see it, and what to change. It shows no text of such an alias, which may hold a key.
- **Where your shell cannot run what Owlery asks, the message says so**, with a command that shows you why in a terminal and what to do. Where the command shows nothing wrong, the message has you look for a line of your shell's files that runs only because a variable your terminal sets is missing, such as one that opens tmux. In zsh and bash it also shows how to keep such a line. It no longer says that claude was not found.
- **Where a line of your shell's files never ends, Owlery stops waiting after ten seconds** and ends the shell with the program that line waits for. Before, a zsh or bash that hung this way was waited for without end.
- **Where a file of your shell reads a disk or a network folder that does not answer, a stage no longer waits until it does.** The message says that your shell could not be ended, that such a folder may be why, and to eject or disconnect it. While that shell stands Owlery starts no other to ask, and a stage started after its end asks again. A Claude Code pane and a setup still wait in such a shell, as a terminal does.
- **Where your shell gives Owlery no `PATH` and GitHub's CLI is not found, the message says that** in place of saying that `gh` is missing from your shell's `PATH`. Owlery asks your shell again after a minute. Before, that answer held until Owlery's background process ended.
