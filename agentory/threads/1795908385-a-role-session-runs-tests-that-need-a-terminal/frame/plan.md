# Implementation Plan: a role session runs a repository's tests that need a terminal

## Technical context

The tree as read at `9b285937`.

The work builds on the places #127 gave each role's commands:

- `apps/desktop/src/daemon/role-grants.ts:19-23` defines `RoleGrant.commands` as `"worktree" | "scratch" | "nowhere"`, and `:41-46` gives the crafter at a fix pass `worktree`, the proofer and the inspector `scratch`, the orchestrator `nowhere`.
- `apps/desktop/src/daemon/daemon.ts:2487-2502` (`commandsOf`) turns the place into real paths. Only `scratch` makes a folder (`makeScratch`, `:2513-2518`, under `scratch/` of the run folder, mode 0700). `:2520-2528` removes it once the session's process has ended. `:2588-2589` hands the adapter `commands` and `scratch`, and wraps the prompt with `withScratch` (`:203-205`) where a scratch folder exists.
- `apps/desktop/src/daemon/adapters/claude.ts:136-150` (`sandboxOf`) writes the `sandbox` block: `filesystem` from the places, `network: { strictAllowlist: true, allowedDomains: [], allowLocalBinding: true }`. `:534` builds the launch, with `allowRead: [scratch]` where there is one, and `:564` adds the account's `shell-snapshots`. `claudeArgs` (`:98-123`) adds the scratch folder after `--add-dir`.
- `apps/desktop/src/daemon/adapters/claude-roles.ts:64-68` (`COMMANDS_WRITE`) holds the head's sentence for each place.
- `apps/desktop/test/claude-adapter.test.ts`, the case that opens "bounds each role's commands to the places it was given" (`:899`), holds each role's `sandbox` block whole with `toEqual`; the head's case, the one that opens "opens with a head that names the role" (`:688`), holds each place's sentence.
- `apps/desktop/test/daemon.test.ts:393-426` holds each role's places and the scratch folders the run folder lists; `:384-390` holds a proofer's prompt with `withScratch`.
- `apps/desktop/test/role-session.test.ts:108` (`placeOf`) gives a crafter's place as its worktree, and `:132-137` (`standInCommand`) writes the crafter's command. The real-CLI case runs only under `pnpm run role:refusal:crafter` (`apps/desktop/package.json:25`).
- `apps/desktop/role-bundle/agents/crafter.md` holds no paragraph on the sandbox. `agents/proofer.md` *A round changes nothing of the worktree* and `agents/inspector.md` hold theirs, pinned in `apps/desktop/test/role-bundle.test.ts` (the case that opens "tells the proofer and the inspector where their commands write").

Constraints, each from *What was measured, and how* in `frame/design.md`: Claude Code sets each sandboxed command's `TMPDIR` to `/tmp/claude-<uid>` whatever the CLI's environment holds, so the daemon cannot point a test's temporary folder at the scratch folder by the environment, and the prompt names the form. `allowUnixSockets` takes a `subpath`, so naming the scratch folder covers the `mkdtemp` folders a test makes under it. Owlery's own `HookServer` and `TurnServer` bind by the socket's name from inside its folder, so a scratch folder under `~/Library/Application Support/Owlery/run/scratch/` keeps their paths under the 104-byte cap; a path that the scratch folder, a test's `mkdtemp` folder and a socket's name make is 97 bytes for `hooks.sock` (counted with `wc -c` on 2026-11-29).

**Failure scenario of the chosen approach, six months on.** A Claude Code release stops reading `network.allowUnixSockets` from `--settings`, or moves each command's `TMPDIR` into a folder the grant does not name. A crafter's socket cases then fail with `EPERM`, the crafter reads the refusal and leaves them to the broad gate, and nothing breaks silently, but the narrow runs this work restored are gone until someone runs `pnpm run role:refusal:crafter` on the new version. The adapter's case holds the arguments, not what the CLI does with them. The same refusal case is what shows a version carrying `allowPty`, which this design refuses whatever a version does. A repository whose tests bind a socket by its full path under a long `TMPDIR` meets the 104-byte cap, refused as `EINVAL` and not as `EPERM`, and its crafter cannot tell that from a defect without reading the error.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Grant a terminal with `sandbox.allowPty: true` | On 2.1.332 and 2.1.329 the key, given through `--settings`, does not reach the sandbox, so `openpty` and `node-pty` stay refused (executed, `frame/design.md` *What was measured, and how*). On a version that carries it, the profile opens read, write and `ioctl` on every `/dev/ttys*`, so a crafter's command could write into or read from the person's other terminals, the panes of Owlery's window among them | rejected: it does nothing today, and what it would do is wider than any test needs |
| Run the test runner outside the sandbox with `sandbox.excludedCommands` | The crafter writes the test files the runner runs, so every command the crafter wants unbounded becomes a test file the runner runs outside every bound, the run folder's `daemon.json` and the person's home among what it reaches | rejected: it removes the sandbox for the role it was built for |
| `network.allowAllUnixSockets: true` | A command reaches every socket on the machine: the daemon's `hooks.sock` and `turns.sock` in the run folder, `ssh-agent`, Docker's socket | rejected |
| `allowUnixSockets` naming `/tmp/claude-<uid>`, where each command's `TMPDIR` already points, so no prompt rule is needed | That folder is Claude Code's temporary root for every session of the person's (*What was measured*: the same value whatever the launch sets), and the CLI's own messaging sockets may stand under it (read: its error text names `CLAUDE_CODE_TMPDIR` for the sockets path). A role's command could connect to what another session binds there | rejected |
| `allowUnixSockets` naming the worktree | A test that leaves its socket or its `mkdtemp` folder behind leaves it in the person's tree, and the proofer and the inspector, whose commands do not write the worktree, still have no place. The worktree's path is often longer than the scratch folder's | rejected |
| Keep #127's structure and add the report alone: no socket grant, the crafter leaves every refused test to the gate | Done when's second arm holds, but Owlery's socket cases (`hooks.test.ts`, `chain-command.test.ts`, `heavy-run.test.ts`) and any repository's would be left to the gate for no safety gained: a bind confined to the session's own folder reaches nothing outside it (executed: a connection outside the folder was refused with the grant) | rejected |
| Replace the derived rule with a new field of `RoleGrant`, such as `sockets: "scratch" \| "none"` | Two facts to keep in step: a grant could name a socket folder for a role with no scratch folder, or the reverse | rejected. The premise that keeps the structure, checked: every role whose grant runs commands that write somewhere has a scratch folder after this work, and the socket grant names that folder and no other, so `launch.scratch !== null` is the whole rule (`role-grants.ts:41-46`, read) |
| **Chosen: a scratch folder for each role whose commands run, the crafter's new; `allowUnixSockets` naming it alone; the prompt's `TMPDIR` form; no terminal; the crafter's definition leaves each refused test to the broad gate as a row of `gaps.md` *Not verified*; Owlery's `docs/testing.md` names the layers a role session's fix pass leaves** | *Technical context*'s failure scenario | chosen |
| The daemon runs each file a fix pass left, outside the sandbox, before the next round | A new act of the daemon's, with its own turn, record and failure path. It brings a broken pty test to its fix one broad gate sooner | out of scope: an issue to file (`frame/design.md` *What the daemon could do beyond the issue*) |
| The crafter leaves a test only where its output names a refusal, with no list by layer | `chain-pull-request.test.ts` failed in the sandbox with no refusal printed (executed), so a crafter would chase it as a defect up to its three failed fixes | rejected for Owlery: `docs/testing.md` names the layers (`## Rule changes`), and the crafter's definition honours a repository's list where one exists and reads refusals elsewhere |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* items 1, 2, 3, 4, 5 and 7 of `frame/design.md`; scenarios 1 to 5 and 7 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/claude-adapter.test.ts test/fake-adapter.test.ts test/pane-chain.test.ts` (the suite's layers `logic` and `process`); `node scripts/test-in-electron.mjs test/daemon.test.ts` alone (layer `pty`); `node scripts/test-in-electron.mjs test/hooks.test.ts` (layer `process`); `pnpm run role:refusal:crafter` and `pnpm run role:refusal` (the real CLI against the stand-in model, layer `app`, each alone), each seen red with its new assertion before the change it pins; at the phase's end `OWLERY_BACKGROUND=1 pnpm run test:app`, since the daemon's script is what the built app runs (`docs/testing.md` *The runs of a work item*) | `38dadef5` |
| 2 | *Scope* item 6 of `frame/design.md`; scenario 6; the work item's `changelog.md` | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` (layer `app`) while the case is written, its new case seen red against the definition without the paragraph; at the phase's end `OWLERY_BACKGROUND=1 pnpm run test:app`, since the build copies the role bundle into `dist/bundle` | `d6dc8dc6` |

## Overlap with the release

The spawn names #157, #50, #372 with #371, framed beside this work from `release/v0.3.0`, and #376, being built on `release/v0.2.2`. Their frames were read uncommitted in their worktrees on 2026-11-29 around 09:00, and #157's alone named a file this work changes; #376 was read at `bf5c15d1`, the head of `test/376-the-built-app-layer-is-measured-and-cut`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #376 | `apps/desktop/test/role-session.test.ts`: #376 changes its imports and drops the file's `buildApp` (at `bf5c15d1`), this work changes `placeOf` and the crafter's `standInCommand`. `apps/desktop/test/role-bundle.test.ts`: #376 rewrites the describe "the built app's role bundle", this work adds one case to "the role bundle" | #376 | It is already built and comes into the release branch when it merges; this work's hunks stand in other units of both files, so the rebase is a reread of two files and no rework |
| #50 | Likely `apps/desktop/src/daemon/daemon.ts`, where a work item starts; this work changes `commandsOf` and `withScratch`. Its frame named no file when read | #310 | Its diff in `daemon.ts` is the smaller one, in units #50 is unlikely to touch, so whichever lands second rebases a file and not a unit |
| #372 with #371 | Likely `apps/desktop/src/daemon/daemon.ts` and the chain's stages, where a route takes or skips stages; and `docs/architecture.md`, through `## Rule changes` on *Code runs the order, the orchestrator judges* where this work's stand on *Agent adapters*. Its frame named no file when read | #310 | The two meet in `daemon.ts` alone, in different units; the rule changes name different sections, which the settle writes in merge order whatever it is |
| #157 | `docs/testing.md` *The runs of a work item*: its frame cites the section as grounding, and this work adds a rule to it through `## Rule changes` | either | Neither edits the file in its pull request, so no merge conflicts; where #157 also adds a rule there, the settle writes both in merge order |

## Operational impact

- No migration, no new environment variable, no new dependency, no stored file.
- A role session of the daemon gains a scratch folder for the crafter under `scratch/` of the run folder, removed when the session's process ends, as the proofer's and the inspector's are.
- The `sandbox` block of a role launch gains `network.allowUnixSockets`, which Claude Code 2.1.329 and 2.1.332 both carry (executed, `frame/design.md` *What was measured, and how*). `claude.ts#MIN_CLAUDE_VERSION` stays as it is.
- This work carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-11-29 | Phase 1's *Verified by* is read as its record ran it: `chain.test.ts` also reads the crafter's prompt, and every daemon-starting `pty` file that names the crafter or uses the chain's fake roles ran under the one runner the cell names | `trail/phases/phase-1.md` | `docs/testing.md` *The layers* |
