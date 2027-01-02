# Changelog: the work records Owlery commits no longer name your home folder or your account

Issue #2163, first part. An agent's report often names a file by its full path, such as `/Users/<your account>/code/app/src/greet.ts`. Owlery wrote such a path into the work item's records as it stood, committed it and pushed it, so your account's name could reach GitHub. Owlery now writes the path without it.

## What is different

- **A file of the repository is written from the repository's top.** `src/greet.ts` stands in the record in place of the full path, whether the path led into the work item's worktree or into your main checkout. The folder itself is written `.`.
- **Your home folder is written `~`**, also where the variable `HOME` names another folder than your account's. Where you keep Owlery's folder of worktrees or its run folder outside your home, they are written `$OWLERY_WORKTREES` and `$OWLERY_RUN_DIR`. The name Claude Code makes of your home for its own folders, such as `-Users-<your account>`, is written `-home`.
- **After an agent that may write has worked, Owlery goes over every text file of the work item's records on the branch**, those the agent committed itself and those an older version of Owlery wrote among them, and the commit that records its work corrects them.
- **The record of the issue you picked follows the same rule, and says so.** Where the issue named one of these folders, one passage above its text says what stands for each. An agent that reads the record is then not sent to look for a folder such as `-home-app`.
- **Your own words in a record follow the same rule**: an answer, a message with a reversed decision, and your grounds for a change of the route.
- The same holds for a chain you run in a pane, and for the records an agent changes when it settles a release.
- **A review that names a place by its full path now counts.** Before, Owlery refused a finding whose place was a full path, and the review with it.

## What to know

- What was pushed before stays in the history of git. No later commit can take it out.
- An agent that makes a commit of its own still writes into it what it wrote. Owlery's next commit corrects the records on the branch, and the agent's commit stays in the history. The second part of #2163 is to change that.
- Code and every other file outside `agentory/` keep their text. So do pictures and other files that are no text, the names of files, and the messages of commits.
- A path written another way stays: in other upper and lower case, or with its slashes written as `%2F` or `\/`. So does a path in a folder that is neither your home, nor the repository, nor one of Owlery's.
- A longer path that holds your home further in stays as well, and so your account's name with it. A copy of your home on another disk is one, such as `/Volumes/Backup/Users/<your account>/notes.md`. So does your home right after a word, with no space between. Owlery changes only a path that begins with one of the folders above, since a part cut out of another path would name a file that does not exist. The one exception is a disk whose name ends with a space and one letter or digit, such as `Backup 1`: there your home is written `~`, so your account's name is hidden and the path in the record leads nowhere.
- What you read in full before you confirm it stays as you saw it: the setup of the records, their move from an earlier form, and the files you save or commit in the window yourself.
