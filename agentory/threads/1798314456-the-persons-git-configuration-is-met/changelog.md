# Changelog: Owlery reads your commits and changes the same way whatever your git is set to show

Issue #583: Owlery read git's output with your own git settings in force, and a setting that changes how git shows a commit or a change could make it read wrongly. With `log.showSignature` on and signed commits, git prints its check of the signature before each commit. Work that a branch had taken from another work item could then go unnamed. A pull request of a work item with no title takes its title from the first commit, and it could get git's words about the signature instead. With `diff.external` set, the first review round was given that program's output in place of git's diff.

- **These settings no longer change what Owlery reads.** They are the ones that check signatures in a log, show changes through another program, convert files to text, add colour, change the prefixes, the order or the lines of context of a diff, pair renamed files, follow a file past its rename, write text in another encoding, or change what separates a commit's trailers. You have nothing to set, and your own git in a terminal shows what it showed before.
- **Settings that say what git does are still followed.** Which files it ignores, how it merges, which hooks run, whether and with what it signs, your name, and how it reaches a remote stay yours.
- **A list of changed files names a moved file by both its old and its new path.** A reviewer or an inspector saw only the new path in that list before. The diff beside it shows one move.

**A source file moved into the work item's own folder after the last review round now counts as a change of the source.** That folder, under `agentory/threads/`, holds the work item's records, and a change there alone owes no round. Owlery saw only the file's new path, so it went on without a round.

- **Where a commit moved the file,** the change now owes a round, unless it is small enough for the inspection to read it in the round's place. It is small where the commits since that round change one file of the source, by fewer than 50 lines or the limit your repository sets. The pull request check on GitHub already asked for that round, so a ready pull request failed there. Owlery now runs the round first.
- **Where the commit of a merge moved it,** which means that someone moved it while merging and git did not, neither Owlery nor the check noticed. Both now ask for a round, whatever the size of the file.
- **On a route with no review rounds** no round is owed. There such a move makes a cleared inspection lapse, as it did before.

**When this starts.** Owlery itself does it from this release on. The check on GitHub is a copy that each repository fetches at the release its workflow file names, and updating the app does not move it. Where that release is older than the app, the repository's row in the sidebar holds a button "Check" with the older version. It opens the commit that moves the check, and you confirm it. Until then the check does not ask for the round of a file moved in a merge. After it, a ready pull request that owes such a round and has none fails the check, also where it passed before.

**What does not change yet.** Where your git signs commits, the commits of the settle that Owlery makes by itself for a release are still unsigned. Signing them comes with #2065.
