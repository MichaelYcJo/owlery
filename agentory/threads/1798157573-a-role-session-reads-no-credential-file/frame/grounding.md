# Grounding: a role session reads no credential file

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters*, the paragraph that opens "A role session's commands run in the operating system's sandbox" | The whole scope. It states today's bound: the run folder's reads alone are refused, a command still reads the person's other files, and whether a command reads a login in the Keychain was not run. It also states the rule C6 stands on: Claude Code asks the daemon before a file tool reads outside the session's folders, and the daemon refuses. |
| `docs/architecture.md` *Rules that keep it portable* | *Scope* items 1 and 2: the places every adapter is given stand in the daemon in no vendor's words, and Claude Code's own stand with the Claude adapter. |
| `docs/architecture.md` *Overall layout*, the rule that opens "Each subject of the code stands in a module of its own" | The two modules of *Scope* items 1 and 2. |
| `docs/architecture.md` *Options for launching Claude Code*, the rule that opens "The minimum supported version of Claude Code is 2.1.329" | The launch names group 1 of H1 itself and does not lean on what a later version hides. |
| `docs/roadmap.md` *Releases and the tracker*, the rule that opens "An issue that only test 6 or 7 would take is filed where it meets one of the conditions below" | The setting that gives a place back is no part of this work and no issue until it is met. |
| `CLAUDE.md` *Framing and research*, "No other product is named in this repository or its tracker" | The documents name the places by their paths and say whose login each holds by its job. |

## Facts

The reads and the runs below were made on 2026-12-25. `<scratch>` is the framer's scratch folder of this work item.

- **F1. What produces the fault.** A role launch names one folder among the reads it refuses, the daemon's run folder (`apps/desktop/src/daemon/daemon-role-sessions.ts`, `apps/desktop/src/daemon/adapters/claude.ts`). It stands in the repository, and it is what the issue asks to change.
- **F2. What Claude Code's sandbox does with a read, from its own documentation** (the pages "Bash sandboxing overview", "Set up Bash sandboxing" and "Bash sandboxing reference", and the settings reference's entry for `sandbox.network.allowLocalBinding`, at `code.claude.com/docs`).
  - The sandbox holds the commands of the shell tools and the programs they start. The file tools run in Claude Code's own process, and the permission rules and the permission mode decide what they read.
  - A sandboxed command reads most of the person's files by default, credential files among them.
  - From 2.1.341 on, the sandbox hides group 1 of H1 by default, with `known_hosts`, `allowed_signers` and the public keys of `.ssh` left readable, and with Claude Code's own sign-in token files hidden. It leaves the logins of a package registry, of GitHub's CLI, of git over HTTPS, of a container registry and of a cluster readable, "because everyday commands use them". It says that environment variables, the macOS Keychain and the API keys saved in `~/.claude.json` are not covered.
  - `filesystem.allowRead` gives a path back inside a refused one.
  - A `Read` deny rule of the permissions refuses the file tools a path, and is applied to sandboxed commands too.
  - `permissions.blockReadsOutsideWorkingDirectories`, from 2.1.257 on, refuses sandboxed commands the home outside the working directories, less "some files that Git and Claude Code need".
  - `sandbox.network.allowLocalBinding: true` opens every port of the loopback, and no key opens some.
  - The settings name a key that allows a command further services of the system (`allowMachLookup`), and none that refuses one.
- **F3. The versions.** The oldest supported version is 2.1.329 (`apps/desktop/src/daemon/adapters/claude.ts`). The machine of this frame holds 2.1.341 (executed: `claude --version`).
- **F4. A role's command reaches no host but the loopback** (`apps/desktop/src/daemon/adapters/claude.ts`: `strictAllowlist: true` with no domain). So git over ssh, a package registry and `gh` fail in a role session today, whatever the command reads.
- **F5. A role session's environment holds five names and the config folder's** (`apps/desktop/src/daemon/adapters/claude.ts`), so no token reaches a command through a variable.
- **F6. A file tool's read outside the session's folders is refused today.** The daemon's rule allows a write inside the grant's folder and a command where the grant runs them, and refuses every other call (`apps/desktop/src/daemon/role-grants.ts`). The `role:refusal` scripts hold it for the run folder: a `Read` by the path, a `Read` through a link a command made in a folder of the session, a `Grep` and a `Glob` (`apps/desktop/test/role-session.test.ts`). No run has tried a file of the session's config folder or of the home.
- **F7. What ordinary commands do when a read is refused.** Executed: `sh <scratch>/test_tmp_read_denial.sh` and `sh <scratch>/test_tmp_pnpm_config.sh`, on macOS 26.6. Each ran its commands under `sandbox-exec` with a profile of the probe's own that refuses the reads of stand-in files in the scratch folder; the profile is not the one Claude Code writes.
  - `cat` of a refused file, `ls` of a refused folder and `stat` of a refused file each ended with `Operation not permitted`, exit 1.
  - `npm run` with its user config refused ran the script, exit 0.
  - `pnpm run` (10.33.0) with its user config refused printed one warning that names the file and ran the script, exit 0. The first probe's pnpm leg failed with the file readable too, under a home of the probe's own, so the second probe named the stand-in through `NPM_CONFIG_USERCONFIG`.
  - `git add`, `git commit` and `git status` in a repository, with `.ssh` and `.netrc` of the home refused, each ended with exit 0.
  - The system's `security` tool printed the secret of a stand-in keychain's item where the keychain's folder was readable. With that folder refused it printed "The specified item could not be found in the keychain", exit 44, which is also what it prints for an item no keychain holds.
- **F8. The run of #127's round 3 does not tell whether a login was readable.** It ran `security find-generic-password` for an item that does not exist and read exit 44 (the issue's second comment). F7 shows that a refused read gives the same.
- **F9. A config folder is refused whole already, where it stands in the run folder.** The folder Owlery makes for an added account stands there, and so does the config folder of the `role:refusal` case, and each command still starts from the snapshot, since the launch gives `shell-snapshots` back (`docs/architecture.md` *Agent adapters*; `apps/desktop/test/role-session.test.ts`).
- **F10. In an account folder Owlery made, `shell-snapshots` is a link into the person's own config folder** (`apps/desktop/src/daemon/adapters/claude.ts`). So once `.claude` of the home is refused, what the launch gives back has to hold where that link leads. The `role:refusal` scripts do not repeat that run (`docs/architecture.md` *Agent adapters*).
- **F11. The second case of `apps/desktop/test/role-session.test.ts` runs the real CLI against a stand-in model, under a home of the case's own, at no cost.** So a run on the real path can hold stand-in credential files and open no file of the person's.
- **F12. On the machine of this frame, `node`, `npm` and `pnpm` stand under the person's home** (executed: `which pnpm npm node`).
- **F13. git's own store of logins is `.git-credentials` of the home and `git/credentials` of the config home** (executed: `man git-credential-store`).
- **F14. The lengths of the files the work meets.** Executed: `wc -l`. `apps/desktop/src/daemon/adapters/claude.ts` 816, `apps/desktop/src/daemon/daemon-role-sessions.ts` 829, `apps/desktop/test/role-session.test.ts` 882, `apps/desktop/test/role-session-cases.ts` 401, `apps/desktop/src/daemon/role-grants.ts` 272. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000.
- **F15. The plan's structural assumptions.**
  - The daemon gives every role's launch the folders its commands read nothing of, in `unread` of the start's `commands`, and the Claude adapter passes them on as `denyRead` (`apps/desktop/src/daemon/adapters/adapter.ts`, `apps/desktop/src/daemon/adapters/claude.ts`; the case "bounds each role's commands to the places it was given" of `apps/desktop/test/claude-role-launch.test.ts`).
  - The Claude adapter knows the session's config folder at the start and adds to what the launch gives back (`apps/desktop/src/daemon/adapters/claude.ts`).
  - A session's head is built from the pair's grant in `apps/desktop/src/daemon/adapters/claude-roles.ts`.
  - `sandbox-exec` runs on the machine of this frame under an agent's shell (executed, in the probes of F7), so the build can make the run of *Scope* item 4.
- **F16. Unverified: whether Claude Code 2.1.329 takes a `denyRead` path that does not stand.** The run of phase 2 answers it, and its builder writes what it read.
- **F17. Unverified: whether a program that asks the system's Security framework for the person's keychain, such as one that signs with an identity, shows a dialog when the folder is refused.** No probe of the framer's could see a dialog. The builder of phase 2 answers it where its run meets one.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Refuse every read of the home outside the session's folders (`permissions.blockReadsOutsideWorkingDirectories`), in place of a list | A session whose `node` stands under the home runs no command (F12), and each person's tools differ. | It needs a measurement of what a session's commands open before it is safe, which is a work item of its own (`frame/design.md` *What the daemon could do beyond the issue*). The issue asks for a stated list. |
| Lean on what Claude Code hides from 2.1.341 on, and raise the oldest supported version | The package registry's, GitHub's CLI's and git's logins, the Keychain and `.claude.json` stay readable (F2), and the next version may change the list. | It answers half the list and makes the bound another program's to move. |
| Name the places in `sandbox.credentials.files` | The versions from 2.1.329 on that do not know the key start a session with nothing refused. | `denyRead` is the key every supported version was run on, for the run folder. |
| Name the places as `Read` deny rules of the permissions, for commands and file tools at once | A second grammar of paths, whose effect on a sandboxed command no run of Owlery's has shown on 2.1.329. | The daemon's rule refuses the file tools already (F6), and `denyRead` holds the commands. Where the run of phase 2 shows a file tool's read that Claude Code does not ask about, this is the next step, and it comes back as a gap. |
| Leave `known_hosts` and the public keys of `.ssh` readable, as Claude Code does | None for a role session: no command reaches a host (F4). | The exception needs a pattern over file names, for a file no command of a role uses. |
| Refuse the two sign-in files of a config folder and leave the rest of it | The conversations a person kept, which hold what they pasted, stay readable to every repository's commands. | The whole folder is refused already where Owlery made it, and sessions run (F9). |
| Start no session where a place holds the worktree | A worktree a person keeps under their config folder, and has Owlery take over, runs no role. | Giving the worktree back keeps the session and keeps the rest of the place refused. |
| Put the list into `apps/desktop/src/daemon/role-grants.ts`, beside the grants | The file then answers for the grants, the rule and two lists, #469's among them, and both work items edit one unit. | The list is a subject of its own. |
| Move every place of a launch, written, refused and unread, into one new module that replaces the places of `apps/desktop/src/daemon/role-grants.ts` | Every case of the grant's places moves with it, in the same weeks as #469 changes them. | The way `unread` reaches the adapter holds for a longer list as it is (F15), so replacing it buys nothing this work needs. |
| A setting that gives a place back, built now | A control nobody has needed, with a field of the protocol to keep. | F4, and the conditions of `docs/roadmap.md` *Releases and the tracker*. |
