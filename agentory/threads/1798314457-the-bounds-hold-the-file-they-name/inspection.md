# Inspection: 1798314457-the-bounds-hold-the-file-they-name

`<scratch>` is the inspector's scratch folder, and `<claude>` the installed Claude Code 2.1.341. Every file a probe read is a stand-in, the model was a stand-in, and no suite command was run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| In the main checkout, the orchestrator's session for a release reads the `.env` files with a command that does not ask, and with `Read`; every asked call is refused | `docs/architecture.md:150`, `:634`; `frame/design.md` S10 | `node <scratch>/test_tmp_bounds.mjs <claude> main`, under the settings the tree's own `envReads`, `commandReads` and `claudeArgs` write | holds: `cat .env` ran with no request and printed the file, and so did `Read`. A `cat` of another folder's `.env.local` and a `touch` each asked and were refused |
| In a worktree, a role session's command is refused the listed places, the folder only the login shell names, each other `.env` file and a link to one, and reads its own `.env` and an example | `gaps.md` rows 2 to 4; S2, S3, S9, S11 and S12 | `node <scratch>/test_tmp_bounds.mjs <claude> work`, in folders whose names hold `[1]`, with a real zsh whose `.zshrc` alone sets `CODEX_HOME` | holds: refused were the main checkout's `.env`, the worktree's link to it, another folder's `.env.local`, `auth.json` of the shell's folder, `.pgpass`, `.cargo/credentials.toml` and `.zsh_history`. Read were the worktree's `.env`, the main checkout's `.env.example` and a file beside it |
| The three runs of the `role:refusal` scripts passed | `gaps.md` rows 2 to 4 | the three logs, read before the machine restarted and removed them | holds: each log had one case passed, with the refusals and the reads the rows name. The code of the bounds is unchanged since their commit; the head's sentence alone changed |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2011: a `CODEX_HOME` that only the login shell sets is refused as one in the daemon's environment is, and a case holds it | `apps/desktop/src/daemon/adapters/claude.ts`, `LOOKUP_SCRIPT`, `parseLookup` and `start`; `apps/desktop/src/daemon/credential-places.ts#movedPlaces`; `apps/desktop/test/claude-role-launch.test.ts`, the case that opens "refuses a role's commands the sign-in files of Codex" | holds |
| #2011: where the login shell cannot be asked, the documents say what is not covered | `docs/architecture.md` *Agent adapters* and its Korean edition: a session whose shell does not answer does not start | holds |
| #2011's first comment: a login no list names is not readable, or the frame says which kinds stay readable and why | `frame/design.md` *Cases left out*; the same rule of both editions, the main checkout to a release's session among the kinds | holds |
| #2011's second comment: a refused place under a folder whose name holds `[1]` | the runs above | holds: the place is refused as it is named |
| #2012: the ask says at the approval what it does not cover, and a case holds it | `apps/desktop/src/renderer/view/setup-approval.ts#APPROVAL_SAYS`, in the form and in the settings; `apps/desktop/test/view-setup-approval.test.ts`; `screenshots/night-watch-light-settings.png` | holds |
| Each sentence the change adds to `docs/architecture.md`, `docs/design.md` and `docs/product.md` in both editions, to the comments and to the role's head | HEAD | holds |
| Each sentence of `changelog.md` | HEAD and both issues | holds |

## Notes

No note.

```aicd
target: d4562cd0a167dc3f8998be3c2e98360d30a6caa7 against d09214f373dece83f8518ef2902777a5d9978eb4
Verdict: cleared
```
