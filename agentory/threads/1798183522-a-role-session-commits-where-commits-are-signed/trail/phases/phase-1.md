# Phase 1: 1798183522-a-role-session-commits-where-commits-are-signed

## What this phase found

The frame holds against the base this phase was built on, but for one statement. It said that Owlery's own commits are signed where the person's settings sign. A release's settle commits through `git commit-tree`, and `git commit-tree` made a commit with `commit.gpgsign` true and a signing program that fails, where `git commit` made none (executed in a planted repository). The rule in both editions and *Scope* now speak of Owlery's commits on a work item's branch, judged against `docs/architecture.md` *Agent adapters*, and `frame/plan.md` *Judgments of the run* holds the row.

Choices taken from the rows `left to the build`:

- **Where a case goes.** Git's half of S1, S2, S3 and S4 and the case of the two editions stand in `apps/desktop/test/role-signing.test.ts`. The launch of every pair stands in `apps/desktop/test/claude-role-launch.test.ts`, and the head in `apps/desktop/test/claude-roles.test.ts`. The key and the signing home of the refusal run stand in `apps/desktop/test/role-session-credentials.ts`, apart from what #470 changes in `apps/desktop/test/role-session-cases.ts`.
- **Further statements of R1 and R2.** The searches of `frame/design.md` were run again on this tree and printed no statement the tables lack. The head comment of `apps/desktop/test/role-session.test.ts` now says that the home signs.
- **The versions of the runs of *Scope* item 4.** Claude Code 2.1.341 and git 2.54.0 (Apple Git-157), on macOS.

What phase 2 needs:

- **A run of the suite inside a role session inherits H1.** The names of H1 stand in the environment of every command there, so a daemon a case starts in the test's own process makes its commits unsigned. The case of S7 and S10 takes the names `GIT_CONFIG_COUNT`, `GIT_CONFIG_KEY_<n>` and `GIT_CONFIG_VALUE_<n>` out of the environment its daemon's git reads, or it fails in a crafter's session. The cases of `apps/desktop/test/role-signing.test.ts` give git an environment made whole for the same reason.
- **`apps/desktop/test/repositories.ts#temporaryRepository` writes `commit.gpgsign = false` into the repository's own config**, which a case that signs has to take out or replace.
- `tag.forceSignAnnotated` signs an annotated tag only where the command line holds no `-a`, so its case makes the tag with `-m` alone.
- #470 rewrites the same paragraph of both editions of `docs/architecture.md` *Agent adapters*, which is one line in each, so git merges neither and the second of the two to merge joins them by hand. The sentences are apart.

Beyond the plan's row, `role:refusal`, the proofer's leg, was run too, since the signing home now stands in every role's leg: its commit in the clone, whose config holds no word on signing, is made.

Each case was seen red against a break of the unit it holds. The breaks of `apps/desktop/src/daemon/role-signing.ts#signingOff` take each setting out in turn and turn the values to `true`:

```
agentic mutate apps/desktop/src/daemon/role-signing.ts --replace '["commit.gpgsign", "tag.gpgsign",' '["tag.gpgsign",' --replace '"commit.gpgsign", "tag.gpgsign", "tag.force' '"commit.gpgsign", "tag.force' --replace '"tag.gpgsign", "tag.forceSignAnnotated"]' '"tag.gpgsign"]' --replace ', "false"]' ', "true"]' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (11.4s)
```

The case of S4, seen red with a setting in the launch that names another signing program, and the two of S2, seen red with `commit.gpgsign` taken out:

```
agentic mutate apps/desktop/src/daemon/role-signing.ts --replace '"tag.gpgsign", "tag.forceSignAnnotated"]' '"gpg.program"]' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts -t S4"
red: the cases failed against the mutation (exit 1) (289.2s)
```

```
agentic mutate apps/desktop/src/daemon/role-signing.ts --replace '["commit.gpgsign", "tag.gpgsign",' '["tag.gpgsign",' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts -t S2"
red: the cases failed against the mutation (exit 1) (6.4s)
```

The seam is the call of `signingOff` in `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter`. It was broken by giving no launch the names, which the new case of `apps/desktop/test/claude-role-launch.test.ts` "gives each role's launch the settings that turn git's signing off" noticed, and by giving them to a refresh too, which "launches the CLI the shell found" of `apps/desktop/test/claude-adapter.test.ts` noticed:

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace '(launch === "refresh" ? {} : signingOff())' '({})' --replace '(launch === "refresh" ? {} : signingOff())' 'signingOff()' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/claude-role-launch.test.ts test/claude-adapter.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

The same seam on the real path: with no names given, the crafter's commit fails as the issue tells it, with `Couldn't load public key` and `failed to write commit object`:

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace '(launch === "refresh" ? {} : signingOff())' '({})' --cwd apps/desktop --timeout 1500 --tests "pnpm run role:refusal:crafter:build"
red: the cases failed against the mutation (exit 1) (21.8s)
```

The head's sentence, and a setting taken out of the rule of the Korean edition:

```
agentic mutate apps/desktop/src/daemon/adapters/claude-roles.ts --replace '${COMMANDS_SIGN} Where' 'Where' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/claude-roles.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (3.6s)
```

```
agentic mutate docs/architecture.ko.md --replace '`commit.gpgsign`, `tag.gpgsign`, `tag.force' '`commit.gpgsign`, `tag.force' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (5.6s)
```
