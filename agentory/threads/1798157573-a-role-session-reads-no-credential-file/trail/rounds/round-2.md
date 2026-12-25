# Review round 2: 1798157573-a-role-session-reads-no-credential-file

```aicd
target: 06eb49caa6648b6bd086276298a43f57d88d289b, fixes c6b406e36..06eb49caa
```

`<scratch>` is this round's scratch folder. Every probe ran over files and keys made for it, under a home of its own, and none opened a credential of the machine. The range holds a merge of the base with no resolution of its own, so what the round reviewed as code is `c518a79bd` and `ddadffcfe`, read against the merged tree.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both editions (`docs/architecture.md:147`, `docs/architecture.ko.md:147`), the changelog and the last `to:` text of each edition say that a signed commit is not made in a role session, that a crafter then commits nothing, and what the person does about it. The behaviour they state was run again with a key in `.ssh`, in a linked worktree: git printed `Couldn't load public key … No such file or directory?`, ended with exit 128 and made no commit. After `git config commit.gpgsign false` in the repository, outside the sandbox, the same commit was made in the linked worktree. The narrowing to a key in one of the refused places is right: a key kept in another folder of the home still signed. That an agent's socket is refused was not run again. `gaps.md` *Not done* holds the build's run of it, and the paragraph's own measurement of 2026-11-29 says a connection to a socket outside the session's folder is refused. No case pins the sentence on signing; the case at `apps/desktop/test/credential-places.test.ts:85` holds the list of places alone.

What matched: whether the change does what the issue asks. `.codex/auth.json` joins the list every launch is given (`apps/desktop/src/daemon/credential-places.ts:40`), and `auth.json` of the folder `CODEX_HOME` names joins it where that name is an absolute path (`:66`). Under a profile made from what the launch names, a command read neither, and still read `config.toml` beside the sign-in file.

What matched: whether what worked before still works. A `CODEX_HOME` that is empty adds nothing, one that is the home's own `.codex` is named once, and one that does not stand is named where a command would make it. A folder that is a link, and an `auth.json` that is a link, are each refused by the link's path and where it leads. Where `CODEX_HOME` holds the worktree, only its `auth.json` is refused: a command read the worktree and committed in it. Where it is the worktree itself and the sign-in file stands there, `git add -A` ends with `Operation not permitted`, so the login is not committed.

What matched: whether the tests protect the change. The seam of the fix is the environment that `commandsOf` hands to `credentialPlaces` (`apps/desktop/src/daemon/daemon-role-sessions.ts:425`). Broken, it turned the case at `apps/desktop/test/daemon-role-sessions.test.ts:302` red.

The rewritten sentences hold. Claude Code's sandbox reference, read on 2026-12-25, says that `.ssh` is hidden "except `known_hosts`, `allowed_signers`, and up to 100 `*.pub` files", which is what the new sentence on that sandbox says. The sentence on a link now says "when the session starts" in both editions. Each `to:` text of `## Rule changes` stands once in its document, word for word.

A `CODEX_HOME` that is a relative path is not refused. The rule's "of the folder `CODEX_HOME` names" leaves that state out. Which folder it means depends on where Codex was started, so the daemon cannot name it. A `CODEX_HOME` that only the login shell's profile sets does not reach the daemon of an app opened from the Finder either, so that sign-in file stays readable. The rule says so by "where the daemon's own environment holds that name", and the changelog by "A credential you keep anywhere else can still be read."

The import round 1 named as unused is gone from `apps/desktop/src/daemon/adapters/claude.ts`, and the two rows round 1 named as nits read `rewritten`.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` it still holds the life of the headless role sessions, and the fix adds one argument to one call.

One subject: `apps/desktop/test/role-session.test.ts` it still holds the runs of a role session on the real path, and the fix does not touch it.

The case `apps/desktop/test/role-session.test.ts:743`, which `case-candidates.mjs` names `gated`, stands: the five `role:refusal` scripts open its gate, and no case without the real CLI can show the system's refusal. The stand-in of Codex's sign-in file joined the files it reads (`apps/desktop/test/role-session-credentials.ts:30`).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a commit signed through GPG ends as the rule says, with `.gnupg` and the agent's socket refused. No `gpg` stands on this machine, and the round installs nothing. | `docs/architecture.md:147` | the person |

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_sign.sh` | Planted keys in `.ssh` and in another folder of a planted home, a linked worktree, with and without `git config commit.gpgsign false`. Readable: each commit exit 0, signed where signing was on. With `.ssh`, `.gnupg` and the network refused: the key in `.ssh` exit 128 and no commit, the key elsewhere exit 0 and signed, signing off exit 0. |
| `node scripts/test-in-electron.mjs test/test_tmp_codex.test.ts` | Twelve forms of `CODEX_HOME`, each read under `sandbox-exec` with the places `credentialPlaces` and `commandReads` gave. Refused: the home's file in each form tried, the file through a folder link, a file link, a trailing slash and beside a worktree. Read: the file of a relative `CODEX_HOME`, `config.toml` beside the home's file, and the worktree's files. |
| `node scripts/test-in-electron.mjs test/daemon-role-sessions.test.ts test/credential-places.test.ts`, with `{}` in place of the environment `commandsOf` hands on | "names Codex's sign-in file in the folder `CODEX_HOME` of the daemon's environment names" failed, and the other 37 cases passed. |
| `find /opt /usr/local -maxdepth 6 \( -name 'gpg' -o -name 'gpg2' -o -name 'gpgsm' -o -name 'gpg-agent' \)`, `which gpg gpg2 gpgsm` | Nothing found. |
