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

## Owlery pushes for a pull request from your main checkout

Issue #2086, first part. A repository can have git run a program at each push, its push hook. Owlery kept that hook when it pushed a work item's branch for a pull request, and git ran it in the work item's worktree. So the hook could run a file an agent had changed after the last review. Owlery now starts that push in your main checkout, where the hook of that checkout runs.

### What is different

- **When Owlery pushes a branch for a pull request, the push hook of your main checkout runs there, and not the worktree's.** It runs once, and still uploads what it uploads, such as large files. The files it finds are those of your main checkout and not the branch's. Before it pushes, Owlery asks the remote from your main checkout too. The same holds when Owlery pushes the steps and decisions you marked.
- **The work item says that the hook did not check its branch's files.** The view's pull request section says that the hook ran in your main checkout, or that none ran because your main checkout lacks the hook or a file that its command in git's configuration names. It says nothing where you have no push hook, and once you pushed that commit from the Changes tab.
- **If the hook refuses the push, Owlery says which folder it ran in and what it printed.** Push the branch yourself from the Changes tab, where the hook runs in the worktree, and then have Owlery go on. It sees that the branch is there, pushes nothing and runs no hook again. Where the push was of steps and decisions you marked, Owlery goes on by itself.

### What to know

- To have your push hook check a branch's files before the pull request opens, push from the Changes tab first. The hook then runs in the worktree, and Owlery sees that the branch is there and runs no hook again.
- Your push hook can refuse Owlery's push from the main checkout where it would pass in the worktree: because it needs something that only the worktree has, because it tests work of yours that stands unfinished in the main checkout, or because it reads which branch is checked out, as a hook does that lets nobody push from `main`. Owlery then opens no pull request until you push from the Changes tab.
- If git's configuration names a hook or a program by a path into a worktree of the repository, Owlery's push uses the main checkout's file at that place. If the configuration takes settings from a file of a worktree, Owlery opens no pull request there and names the file. Your own push does not change that. Owlery can go on once the configuration takes no settings from that file.
- If you have git check or push submodules at a push (`push.recurseSubmodules`), it does neither for a commit an agent made in a submodule of the worktree when Owlery pushes, and Owlery does not say so. The remote can then hold a branch whose submodule names a commit no remote has. At a push from the Changes tab git does as you set it, so push there before the pull request opens.
- If a worktree has git settings of its own, by `git config --worktree` or by an `includeIf` for its branch, Owlery's push for a pull request does not read them. It goes to the address your main checkout has for the remote, and not to one you set for the worktree alone. A push from the Changes tab reads them.

## An archive and a delete name a change in a file git passes over, and a restore names your hooks

Issue #2086, second part. When you archived a work item, git looked inside each submodule of its worktree, and could run a program that the submodule's settings name. An agent's command can leave such a submodule. And where git had been told to pass over a file, by `git update-index --assume-unchanged` or `--skip-worktree`, neither the archive nor the list of what a delete loses named a change in it. The change went with the folder. Both are closed now. A restore also tells you which of your git hooks it runs.

### What is different

- **An archive looks inside no submodule, so nothing a submodule's settings name runs.** It keeps the folder of a worktree with a submodule, as before.
- **The archive and the delete dialog name a changed file that git was told to pass over.** An archive keeps it as it keeps every other change, and a delete asks for "Force delete". That holds inside a submodule too.
- **The restore dialog names the hooks git runs.** Git runs up to three kinds of hook as it makes the folder: `post-checkout`, `post-index-change` and `reference-transaction`. A hook can run a file of the branch, which an agent may have written. So the dialog shows each hook before you press "Restore", by its file or by the setting that names its command. If a hook is added or removed, or a setting names another command, while the dialog is open, Owlery restores nothing and asks you to read again.
- **While git makes a worktree, it runs the hooks of your main checkout and no others.** That holds for a new work item and for a restore. `post-checkout` came from there before too. `post-index-change` and `reference-transaction` came from the branch where your settings name the hooks folder by a relative path (`core.hooksPath`), and no longer do. If an `includeIf` in your git settings names other hooks for a branch or for worktrees, those do not run while the worktree is made. Once it stands, your own commit and push in it use your settings as they are, as before.

### What to know

- After a restore git no longer passes over the file you had told it to, and shows its change. Tell git again if you want it hidden.
- A file you set `--skip-worktree` and then deleted is not named, since it looks like one a sparse checkout leaves out.
- If your repository names a hooks folder (`core.hooksPath`) and a filter, such as one for large files, itself runs `git` in another repository while the worktree is made, your main checkout's hooks can run there too, and that repository's own do not. An `includeIf` that names other hooks for worktrees does the same. If such a hook refuses the other repository, Owlery cannot make the worktree (#2297).
- The dialog names a hook and not what stands in it. If only the text of a hook file changes while the dialog is open, the restore goes on.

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
- A longer path that holds your home further in stays as well, and so your account's name with it. A copy of your home on another disk is one, such as `/Volumes/Backup/Users/<your account>/notes.md`. So does your home right after a word in Latin letters, or after one that ends in a digit, with no space between. Owlery changes only a path that begins with one of the folders above, since a part cut out of another path would name a file that does not exist. The exception is a disk whose name ends with a space and one letter or digit, or with a word in another script that a space, a Latin letter, a digit or a sign stands before, such as `Backup 1` in the first case and `내 백업` or `USB메모리` in the second: there your home is written `~`, so your account's name is hidden and the path in the record leads nowhere.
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

## A pull request no longer tells how to reach a hole that a review put off

Issue #2088. When a review finds something that exposes a secret or lets somebody past a permission, and no fix is made in that work item, Owlery puts the finding off and leaves it to you. The pull request's text then held the finding's title, its place in the code and the grounds of the decision. In a public repository, everybody could read there how to reach what nobody had fixed.

### What is different

- **The pull request's text names such a finding and tells nothing more of it.** It holds the finding's number, its severity and that it is deferred, and in place of the rest the sentence "This finding is put off to the person, who reads it in Owlery." The grounds of the decision that put it off say the same there, and the grounds of other findings stay. Whatever else an agent or you wrote that names the finding says there only that it tells of one you read in Owlery: another decision, a question and its answer, also in the drawing of the work's path, a step left for you, a part of the changelog, and your words on a decision you reversed.
- **The list of a release's decisions, which `settle --list` prints, and the document of "Copy ledger as Markdown" do the same**, because both are written to be published. The note of a release, the pull request that settles one and the grounds of a release's number leave out each part that names any finding of a review, one that was fixed among them. The field of the note shows where a part is left out, and you can write it in.
- **You read the finding in Owlery as before.** The inspection sheet, the decisions and the steps of the work item show its own words. Once a later review round reopened the finding and its fix closed it, the texts above give its words again. If you reverse the decision and a fix pass carries that out, they keep the words out and say that you reversed it, because the record does not say which finding the pass fixed.
- **The orchestrator now says what a finding costs you for each finding it defers to you too.** Until now it said so only for the smaller findings. The word `exposes` is what decides that a finding stays out of these texts, also in another form, such as `Exposed`, and where a later decision says another word. A misspelling that breaks the word's root, `expos`, does not count.
- **A heavy decision in the pull request says where you read it**: in Owlery, under "Decided without asking" in the work item's view, for as long as the decision stands unchanged.
- **A step that asks you to file an issue for such a finding first tells you not to file one where the repository is public**, and to report it where only the people who fix it can read the report. That holds for a finding that a review put off and for one that an agent met outside its work.

### What to know

- **The finding is not hidden from people who can read the branch.** The work item's records, its review rounds and its `decisions.md`, are committed to the branch with the finding's own words, and in a public repository everybody can open them there. What changed is that the pull request no longer leads a reader to it. Fix such a finding soon, or keep the work item's branch from the remote until it is fixed.
- A finding for which the orchestrator said no cost, or another cost than `exposes`, stands in the pull request with its own words. Read the findings that a pull request shows as deferred before you publish it.
- Owlery does not search what an agent wrote in the changelog, in a commit's message, or in a decision that tells of the finding without its name. Those stand as they were written. It knows a finding by the name its own records give it, as `round-2#1`. Where an agent wrote "finding 1 of round 2" instead, the words stand too, so read such a pull request before you publish it. Issue #2088 stays open for that.
- In a pull request that is already open, Owlery rewrites its own sections, the inspection sheet among them, at the next cleared inspection. It does not rewrite "Read before merging" above them or the list "Decided without asking" below them, and GitHub shows the earlier versions of a text to everyone who can read it. Edit both yourself where they tell too much, and delete the earlier version in GitHub's list of edits.
- A step that an earlier version of Owlery left, which asks you to file an issue for such a finding, does not carry the warning. An issue in a public repository is public.
