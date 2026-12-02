# Phase 1: 1796185055-a-new-accounts-first-pane-stops-at-the-first-start-screens

## What this phase found

**The frame holds for phase 1, read against the tree at `0ae81545`, with one exception in the *Verified by* cell.** The furnishing is asked for where `frame/design.md` *Grounding* says: `apps/desktop/src/daemon/daemon-accounts.ts` at the folder's making and for a made account alone, `apps/desktop/src/daemon/daemon-panes.ts` before a pane's command and before a change of account, and `apps/desktop/src/daemon/daemon-role-sessions.ts` before a role session's launch (read). `apps/desktop/src/daemon/adapters/claude.ts` keeps the login shell's answer in `answered` and reads the default login's folder from it with no wait, so the person's state file can be read from the same answer (read). Every `chosen` row of `frame/plan.md` *Alternatives considered* and every handover of `frame/design.md` *Data & interfaces* is kept as stated. The exception is the boundary run, in the paragraph on it below.

**Choices taken from the rows of `frame/plan.md` *Alternatives considered* that are left to the build.**

- How the place of the person's state file reaches the furnishing: `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` takes an optional `ownStateFile`, beside `ownFolder`. `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` gives it `stateFileOf(answered.configDir, env.HOME || homedir())`, or null while the lookup has not answered, the same home `defaultLoginFolder` reads. The furnishing makes the links and then carries the mark only where `ownFolder` names a folder, so H1's condition (a) is one test for both acts. A caller that gives no `ownStateFile`, as the tests' `apps/desktop/test/accounts-cases.ts#loginsOf` does, carries no mark. The rule of H1's condition (b) stands once, in `apps/desktop/src/daemon/adapters/claude-first-start.ts#stateFileOf`.
- The units of the new module and how it reports why it wrote nothing: `apps/desktop/src/daemon/adapters/claude-first-start.ts#planFirstStart` reads and answers either the write or the first condition that failed, and `apps/desktop/src/daemon/adapters/claude-first-start.ts#writeFirstStart` takes that write and makes it. `apps/desktop/src/daemon/adapters/claude-first-start.ts#carryFirstStart` joins the two for the furnishing. The reason is one of `unknown` (a), `own unmarked` (b), `no state file`, `not a file`, `unreadable` and `no object` (c), `marked` (d), `changed` (the second look) and `unwritable`. The split into two calls is what lets the case of S8 change the file between the read and the replacement with no hook in the code.
- The name of the file written before the rename and the layout of the JSON: the file is `.claude.json.owlery-first-start` in the account folder, one name, so a write the daemon's end cut short leaves at most one such file (S9). The write removes whatever stands by that name, then makes the file with the flag `wx`, so it is made only where nothing stands, and sets the state file's mode with `chmod`, since the system's mask narrows the mode a new file gets. The JSON is written two spaces deep with no final newline, as Claude Code 2.1.334 wrote the state file of the framer's probe (`<scratch>/frame/probe2/b_oauth_only/cfg/.claude.json`, read with `od -c`).
- H2's file, its layer, its variable, the credential and what it shares: `apps/desktop/test/pane-first-start.test.ts`, of the layer `pty`, since its cases start a pty and no built app. The file runs nothing unless `OWLERY_PANE_FIRST_START=1`, which `pnpm run pane:first-start` sets, and the script passes `--reporter=default` as `pane:memory` does. The stand-in case gives the CLI `ANTHROPIC_AUTH_TOKEN`, as the framer's probes did, and the stand-in model of `apps/desktop/test/model-stand-in.ts`; the CLI made no request to it before the question of trust. It starts the adapter on a stand-in login shell that names no config folder, and asks the lookup through `logins.signIn`, which runs nothing. The file shares no step with `apps/desktop/test/pane-memory.test.ts`, which design *Scope* leaves unchanged.
- Where the case of the adapter's wiring stands: in `apps/desktop/test/claude-adapter.test.ts`, now 552 lines, under the guide of 800 that `docs/architecture.md` *Overall layout* gives.

**The CLI writes an id of its own into the account's state file, so H2's stand-in case reads that the person's `userID` did not cross, not that the key is absent.** The first run of the case failed at `expect(kept).not.toHaveProperty("userID")`: after the pane under the account, the file held a `userID` the CLI had written, a hash, and not the person's `person`. S7's claim is about what Owlery writes, and `apps/desktop/test/claude-first-start.test.ts` holds it on Owlery's write alone, where no CLI runs.

**One guard of the first draft had no case and was taken out.** The second look first required the path to stand as a file as well as with the size and the time it was read with. Where something else is put at the path, its size or its time differs, and the rename replaces a link and writes through none, so the guard decided nothing the other two did not. H1 names the size and the time alone, and the code now reads those (`0f28cd05`).

**Each new case was seen red (executed).**

- `apps/desktop/test/claude-first-start.test.ts` before `claude-first-start.ts` stood: `node scripts/test-in-electron.mjs test/claude-first-start.test.ts` exited 1 at the import of the module.
- The new case of `apps/desktop/test/claude-accounts.test.ts` and the new case of `apps/desktop/test/claude-adapter.test.ts`, with the module standing and the furnishing not yet calling it: both failed, at line 54 and at line 168, each where the account's state file was to hold the mark; the other 43 cases of the two files passed.
- The cases that assert that nothing was written, and the new case of a failed rename, each by the mutant of the guard it names, in the table below.
- H2's stand-in case, by the two mutants in the last rows of the table.

**Every unit that adds behaviour was mutated after `895741dc`, `0f28cd05`, `1b1570c5` and `d1f7916f`, and every mutant was red but two (executed).** Each run was `agentic mutate <file> --cwd apps/desktop --replace <old> <new> --tests <command>`, the mutants of one file in one batch. The failing case of each red mutant was read for the guard it names.

| File | Mutant | Cases | Verdict |
|---|---|---|---|
| `claude-first-start.ts` | `stateFileOf` ignores the named folder | `test/claude-first-start.test.ts` | red |
| `claude-first-start.ts` | an unknown own folder reports `own unmarked` | same | red, S4 |
| `claude-first-start.ts` | the person's mark counts with any value | same | red, S3 |
| `claude-first-start.ts` | the person's mark is not read | same | red, S3 and S4 |
| `claude-first-start.ts` | an absent state file reports `not a file` | same | red, S5 |
| `claude-first-start.ts` | a link or a folder is not refused | same | red, S5 |
| `claude-first-start.ts` | an unreadable file reports `no object` | same | red, S5 |
| `claude-first-start.ts` | a JSON array counts as an object | same | red, S5 |
| `claude-first-start.ts` | `parsed !== null &&` removed | same | survived; equivalent, since a parsed `null` is answered as `null` by either branch |
| `claude-first-start.ts` | a marked file is written again | same | red, S6 |
| `claude-first-start.ts` | the JSON is written on one line | same | red, S1 |
| `claude-first-start.ts` | the second look reads the time alone | same | red, S8's write of another size at the same time |
| `claude-first-start.ts` | the second look reads the size alone | same | red, S8's write at a later time |
| `claude-first-start.ts` | the second look is skipped | same | red, S8 |
| `claude-first-start.ts` | a change seen leaves the partial file | same | red, S8 |
| `claude-first-start.ts` | the mode is left to the system's mask | same | red, S1's mode `664` |
| `claude-first-start.ts` | a leftover partial file is not removed first | same | red, S9 |
| `claude-first-start.ts` | the flag `wx` dropped | same | survived; see below |
| `claude-first-start.ts` | a failed write leaves the partial file | same | survived at `895741dc`; red at `1b1570c5`, the case of a rename onto a folder |
| `claude-first-start.ts` | the mode is always `644` | same | red, S1 |
| `claude-accounts.ts` | the furnishing carries no mark | `test/claude-accounts.test.ts` | red |
| `claude-accounts.ts` | the mark is carried before the own folder is known | same | red |
| `claude.ts` | the person's state file is always the home's | `test/claude-adapter.test.ts` | red |
| `claude.ts` | the home is the process's, not the adapter's | same | survived at `1b1570c5`; red at `d1f7916f` |
| `claude.ts` | the adapter gives no state file | same | red |
| `claude-first-start.ts` | the mark's key renamed, as a release that reads another key | `pnpm run pane:first-start` | red, at the assertion that the pane after the furnishing draws no theme screen (S13) |
| `claude-accounts.ts` | the furnishing carries no mark | `pnpm run pane:first-start` | red, at the assertion that the furnishing set the mark |

The mutant that read the process's home survived because the process running the cases had a home whose state file holds the mark, which matched the expected `true`. The case now points the process's `HOME` at a scratch home that holds the mark while the adapter's home holds none, so the mutant goes red on any machine. The flag `wx` guards a link put by the partial file's name between the removal of that name and the write, inside one synchronous call, which no case can make happen. The removal before the write holds every case of S9, and the flag stays as the second guard, held by reading.

**H2's stand-in case passed on the real CLI, Claude Code 2.1.334, with no `OWLERY_PANE_ACCOUNT` (executed).** `env -u OWLERY_PANE_ACCOUNT pnpm run pane:first-start` in `apps/desktop` exited 0 at `d1f7916f`: the stand-in case passed, and the real pane case was skipped. Before the furnishing the CLI drew the theme screen under the scratch account folder. After the adapter's own furnishing the CLI reached the question of trust and drew neither the theme screen nor the security notes; the account's file then held the mark and the login it held, and the scratch home's state file and `settings.json` held the bytes they held. The real pane case was not run: it starts a session on the person's login and spends their usage, and `gaps.md` *Not verified* holds its row.

**The boundary run took the test files the phase's code paths list, and left to the broad gate those that `apps/desktop/package.json` alone lists.** The *Verified by* cell of `frame/plan.md` asks for each file `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, "which are files of the layers `logic`, `process` and `pty`". That does not hold at this tree. Over the eight code and test paths that `git diff --name-only 0ae81545 d1f7916f` names besides `apps/desktop/package.json`, the listing printed 96 test files: 13 of the layer `logic`, 20 of `process`, 54 of `pty` and 9 of `app` (executed). Over `apps/desktop/package.json` alone it printed 214, every test file of the suite (executed), as the cell foresaw from #533's phase 1. A run of all 214 is the whole suite, which contract rule 2 leaves to the broad gate, and the change to `apps/desktop/package.json` is one script line. The test files that open that file read its `version` or its `dependencies`, or write a `package.json` of their own (`git grep -n "package.json" -- apps/desktop/test`, read), and none reads its scripts, so the line moves no case's result. `gaps.md` *Not verified* names the rest in the broad gate's row.

- `node scripts/test-in-electron.mjs <the 87 files of the first three layers>` in `apps/desktop` at `d1f7916f` exited 0: 85 files passed and 2 were skipped, `test/pane-memory.test.ts` and `test/pane-first-start.test.ts`, each of which runs only under a variable of its own; 1550 cases passed and 5 were skipped (executed). The reporter named `test/chain-pull-request.test.ts` at 83.2 s, `test/chain-judgments.test.ts` at 65.3 s and `test/chain-start.test.ts` at 62.1 s against the `pty` layer's 60 s. The phase changes none of the three, and the run was of 87 files and not a whole run, while `docs/testing.md` *The budget* reads a file's budget in a whole run alone.
- `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at `d1f7916f` exited 0: 23 files passed and 3 were skipped, 258 cases passed and 11 were skipped (executed). The skipped files are `test/pane-session.test.ts`, `test/role-session.test.ts` and `test/screenshots.test.ts`, each of which runs only under a variable of its own.

**The typecheck passed (executed).** `pnpm run typecheck` in `apps/desktop` exited 0 at `d1f7916f`. `node apps/desktop/scripts/citations.mjs` exited 0 at `895741dc`, printing "Each citation of a unit names a file that declares it.", and `pnpm install` from the repository's top exited 0 after the script was added to `apps/desktop/package.json`.
