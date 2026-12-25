# Changelog: a role session's commands read none of your credential files

Issue #285: a command of a role session, a session Owlery runs for you with no terminal, could read the files of your home where logins and keys are kept, such as `.ssh`, `.npmrc` or `.aws`. What a command prints reaches the session's answer, and from there the records Owlery commits and pushes.

- **The system now refuses those reads.** This holds for the keys and cloud logins of your home, the logins of package and container registries, of Kubernetes, of GitHub's CLI and of git over HTTPS, your keychain files, Codex's sign-in file, and Claude Code's own state. `docs/architecture.md` *Agent adapters* lists every place. A credential you keep anywhere else can still be read.
- **A session under one account reads no other account's folder.** The config folder your login shell names and the folder of each account you added to Owlery are refused too. Commands still start with your shell's aliases and functions.
- **A repository inside such a place still works.** Its worktree and its git folder stay readable to its own sessions.
- **A step that needs such a file is left to you.** The session names the step in its report, and you run it in a terminal of your own. If your git settings sign every commit with a key in `.ssh` or `.gnupg`, or through an agent that holds the key, a crafter cannot commit in that repository until you turn signing off there with `git config commit.gpgsign false`. A package manager whose config stands in one of these places runs without that config in a role session.
