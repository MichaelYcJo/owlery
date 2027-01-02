# Changelog: what a session wrote stays where it belongs

## A file an agent wrote no longer chooses the `git`, the `gh` or the `claude` that Owlery runs

Issue #2201. Version managers such as asdf and mise let a file of a folder say which version of a program runs there. Agents write the files of a work item's worktree. So where such a tool picks your `git`, your `gh` or your `claude`, a file an agent wrote could choose the program Owlery runs there, outside the agent's sandbox and before any review read the file. Owlery now takes each of them from your own checkout.

### What is different

- **Owlery starts `git` and `gh` in your main checkout, and not in the work item's worktree.** `git` is told which worktree to work in, and does there what it did before. `gh` takes the repository from your checkout. The version your checkout gives counts.
- **An agent's session runs the `claude` that your main checkout picks.** Where your `claude` is Claude Code's own program, nothing changes. Where it is anything else, such as a version manager's stand-in, Owlery first starts it once in your main checkout, sees which program it becomes, and runs that one in the worktree if macOS confirms that it is Claude Code. This asks no model anything and costs nothing.
- **The `git` that Claude Code starts inside an agent's session comes from your main checkout too**, both for itself and for the agent's commands.
- **Where your `PATH` names a folder inside a worktree, Owlery looks in the folder at the same place in that repository's main checkout instead**, whatever an agent moved or linked into the worktree. That holds for `git` and `gh`, for the programs they start by name, and for every program an agent's session finds by its `PATH`. If the main checkout holds no such folder or program, the next folder on your `PATH` counts. So if you keep tools of your own in a worktree, an agent gets your main checkout's copy of them, and a tool only the worktree holds is not found there.
- **Owlery asks your login shell, reads the version of `claude` and signs accounts in from your home folder.** The folder you started the app in no longer plays a part.
- **The sizes in the archive dialog come from the system's `du`.** One that stands earlier on your `PATH` is not used.

### What to know

- If you pick a `git`, a `gh` or a `claude` for one branch, by a file of that branch, Owlery runs the one your main checkout picks. In your terminal and in a Claude Code pane nothing changes, and an agent's commands still find the branch's pick of every other program, such as `node`, unless your `PATH` itself names a folder inside the worktree.
- If your `claude` is a version manager's stand-in, each session of an agent starts a little later, since Owlery looks first. It waits up to 30 seconds. If it finds no Claude Code there, the session does not start and says why. To skip the look, put Claude Code's own program, or a link to it, into a folder that your login shell's `PATH` names first. After a refusal the next session takes that one. Where Owlery had already found a working `claude`, it takes the new one once its background process has started again.
- If your `claude` is a script of your own that does more than start Claude Code, such as starting a local service or removing a file at its end, an agent's session gets none of that. Owlery runs only the program your script starts, with the arguments your script gave it and the variables it added. Where your script changes a variable Owlery sets itself, such as `USER` or `LANG`, Owlery's value counts, and a folder it adds to `PATH` is searched last. In a Claude Code pane your script runs as before.
- If what your `claude` starts in the end is not the program Anthropic signs, such as an old version that runs on Node, no session of an agent starts in a worktree, and Owlery says why. What Claude Code's installer puts down is signed, and so is the program in npm's package of version 2.1.329, the oldest one Owlery's sessions were checked on.
- If your `claude` stands in a worktree, or a link leads from it into one, Owlery starts the one at the same place in your main checkout. If there is none, as where you keep your settings in a repository without a main checkout, no session starts, and Owlery names the file and says why.
- If you made the repository with its git folder somewhere else (`git init --separate-git-dir`), Owlery finds your checkout by the folder you added to it. If that folder is gone, no `gh` starts for a worktree, and `claude` is looked at in your home folder.
- If a folder on your `PATH` holds a `git` or a `gh` that is a link into a worktree, Owlery leaves the whole folder out. A program beside it there is then not found, by `git` or in an agent's session. Where your only `gh` stands in such a folder, Owlery names it and says why it does not start it.

## A release is proposed where no ignored file of your repository stands

Issue #2107. When you ask Owlery to propose a release, and when a release it closes takes its number, an agent reads your repository to decide. It read it in your own checkout, where files that git ignores stand too, such as a `.env`. A command that Claude Code runs without asking could print such a file, and what the agent writes as its reason can reach GitHub, in a milestone or a pull request. The agent now works in a copy that holds none of those files.

### What is different

- **The agent works in a worktree of its own.** Owlery makes it from the commit your checkout stands at, in its folder of worktrees, and your checkout stays as it is. No file git ignores stands in it, and none you have not added to git.
- **The agent cannot read those files in your checkout either.** Claude Code asks before it reads a file outside the folder the agent works in, and Owlery refuses.
- **The worktree goes when the agent is done.** Owlery removes it once the agent ended, however it ended, and when Owlery's background process closes. Where that process is killed, the next start of Owlery removes what it left.

### What to know

- The agent reads your repository's `CLAUDE.md` and its documents as they were last committed. A rule about your release numbers that you changed and did not commit is not read, so commit it before you ask.
- The agent can still read what git keeps of your repository: its history, its other branches and your stashes. A file git ignores is in none of them unless you once committed it, or stashed it with the ignored files.
- If a git filter of yours fills a committed file from an ignored one, as some people do with a password, the agent's worktree holds the filled file, and the agent can read it.
- Where git cannot make the worktree, as in a repository with no commit or on a full disk, no agent starts. The dialog "Open a release" then shows the reason, and a release that is closing keeps the number you planned, with the reason beside it.
- While the agent works, your repository has one more worktree, which `git worktree list` shows. Its folder's name starts with `.owlery-judgment-`. In a large repository it takes the time and the disk space of one more checkout.

## The work records Owlery commits no longer name your home folder or your account

Issue #2163, first part. An agent's report often names a file by its full path, such as `/Users/<your account>/code/app/src/greet.ts`. Owlery wrote such a path into the work item's records as it stood, committed it and pushed it, so your account's name could reach GitHub. Owlery now writes the path without it.

### What is different

- **A file of the repository is written from the repository's top.** `src/greet.ts` stands in the record in place of the full path, whether the path led into the work item's worktree or into your main checkout. The folder itself is written `.`.
- **Your home folder is written `~`**, also where the variable `HOME` names another folder than your account's. Where you keep Owlery's folder of worktrees or its run folder outside your home, they are written `$OWLERY_WORKTREES` and `$OWLERY_RUN_DIR`. The name Claude Code makes of your home for its own folders, such as `-Users-<your account>`, is written `-home`. That holds too where a word of a Korean or Japanese sentence stands right beside the path, as in `~에 있다`.
- **After an agent that may write has worked, Owlery goes over every text file of the work item's records on the branch**, those the agent committed itself and those an older version of Owlery wrote among them, and the commit that records its work corrects them.
- **The record of the issue you picked follows the same rule, and says so.** Where the issue named one of these folders, one passage above its text says what stands for each. An agent that reads the record is then not sent to look for a folder such as `-home-app`.
- **Your own words in a record follow the same rule**: an answer, a message with a reversed decision, and your grounds for a change of the route.
- The same holds for a chain you run in a pane, and for the records an agent changes when it settles a release.
- **A review that names a place by its full path now counts.** Before, Owlery refused a finding whose place was a full path, and the review with it.

### What to know

- What was pushed before stays in the history of git. No later commit can take it out.
- An agent that makes a commit of its own still writes into it what it wrote. Owlery's next commit corrects the records on the branch, and the agent's commit stays in the history. The second part of #2163 is to change that.
- Code and every other file outside `agentory/` keep their text. So do pictures and other files that are no text, the names of files, and the messages of commits.
- A path written another way stays: in other upper and lower case, or with its slashes written as `%2F` or `\/`. So does a path in a folder that is neither your home, nor the repository, nor one of Owlery's.
- A longer path that holds your home further in stays as well, and so your account's name with it. A copy of your home on another disk is one, such as `/Volumes/Backup/Users/<your account>/notes.md`. So does your home right after a word in Latin letters, with no space between. Owlery changes only a path that begins with one of the folders above, since a part cut out of another path would name a file that does not exist. The exception is a disk whose name ends with a space and one letter or digit, or with a space and a word in another script, such as `Backup 1` or `내 백업`: there your home is written `~`, so your account's name is hidden and the path in the record leads nowhere.
- A folder beside your home whose name begins with your account's and goes on in Korean, Japanese or another script, such as `/Users/<your account>한글`, is written `~한글`, which names no folder. Owlery cannot tell such a name from a word of your sentence, and the other way your account's name would go out.
- Where such a word stands right after the folder of your repository, that folder is not shortened to `.`. Only your home in it is written `~`, so a repository outside your home keeps its full path there.
- What you read in full before you confirm it stays as you saw it: the setup of the records, their move from an earlier form, and the files you save or commit in the window yourself.

## The Changes tab and the Files tab show a sign where a character cannot be seen

Issue #2075.

### What is different

- **The Changes tab and the Files tab show a sign where code holds a character you cannot see (#2075).** A zero-width space, a word spelled in invisible characters or a character that turns the order of a line used to look like nothing, and an agent or a compiler reads each of them. Now a small sign such as `⟨U+202E⟩` stands in its place, set apart from the code, also in the file of a review's finding and in a file you edit. A line with a character that turns its order reads in the order it is written.
- **A file's name shows the same signs**, so you can tell two names apart that differ only by such a character. That is so at the head of a file, in the tree and in what the two tabs say about a file. A press still opens that very file.
- **Emoji and words in scripts such as Persian, Hindi, Thai and Arabic look as they did.** The carriage return that ends each line of a file from Windows has no sign, and one inside a line does.
- **The file itself does not change.** If you copy a line, you get the file's own text and no sign. In a file you edit, the left and right arrow keys pass a sign as one character, and so they do with Option. Backspace or Delete beside it, with Option or without, removes what it stands for and no letter next to it. What you type over a selection beside a sign, in Korean too, goes where the selection was, and a save writes what you typed.

### What to know

In a file you edit, the byte order mark that some files start with has no sign. The same file has one in the Changes tab. A space that is only wider or narrower than usual has no sign. Other places that name a file, such as a work item's view beside the tabs and the inspection sheet, show the name without signs.
