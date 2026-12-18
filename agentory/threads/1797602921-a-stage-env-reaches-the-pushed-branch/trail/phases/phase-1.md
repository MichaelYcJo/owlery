# Phase 1: 1797602921-a-stage-env-reaches-the-pushed-branch

## What this phase found

**The frame holds, with two departures below.** Each coordinate of `frame/design.md` G1, G2, G4 and G6 that phase 1 builds on was read at `f81f542a2` before the build: `ignoredSent` and `isEnvFile` in `apps/desktop/src/daemon/commit-reads.ts`, `sendHead` in `apps/desktop/src/daemon/pull-request-send.ts`, `pushWorkItem` in `apps/desktop/src/daemon/hand-push.ts`, and the private `fileAtName` beside `basePrefix` in `apps/desktop/src/daemon/hotfix-prefix.ts`. Each stood as the frame says. The six `from` texts of `## Rule changes` stood once each, and the four operations of phase 1 were written as their `to` states.

**Departure: the sentence of a refused `.env` file stands in `apps/desktop/src/daemon/env-files.ts#envSentSays`, not in `apps/desktop/src/daemon/chain/says.ts`.** `frame/design.md` *Scope* item 3 puts the stage's and the press's sentence in `chain/says.ts`. That file imports only types of `src/shared/`, and the sentence names the key, which `env-files.ts#ENV_KEY` holds. Importing the key there would pull the git reads of `commit-reads.ts` and the modules `hotfix-prefix.ts` reaches, `workflow-repository.ts` among them, into every module and test file that reads `chain/says.ts`. A second copy of the key's name would state one fact twice. So the sentence stands beside the key, as `hotfix-prefix.ts` keeps the sentences of its own key. The ignore rules' sentence, `chain/says.ts#ignoredSentSays`, stays where it stood. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against* (a fact has one source) and `frame/design.md` *Scope* item 1 (the declaration's judgment in a module of its own). The reader is the round that reads this phase.

**Departure: a failed read of the base's `config.json` refuses the `.env` file without git's words.** `frame/design.md` S14 says a push whose read of the base's file fails sends nothing and says git's words. `hotfix-prefix.ts#fileAtName`, the reader H1 and G4 name, gives null both where the name gives no commit and where git fails, and `basePrefix` reads both as none. `env-files.ts#baseCommittedEnv` reads them the same way, as no file named. So a push whose base read fails still sends nothing, since every `.env` file of the branch is then refused, but its sentence carries no words of git. The read runs only where the branch carries a `.env` file git does not ignore. A read of the commits that fails still throws git's words, as `commit-reads.ts#sentPaths` and `ignoredAmong` do. Telling the two apart would change `fileAtName`, which `basePrefix` shares. The reader is the round that reads this phase.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- How the reader of a file at the base's name reaches the new module: `fileAtName` is exported from `apps/desktop/src/daemon/hotfix-prefix.ts`, and its docstring names `env-files.ts#baseCommittedEnv` as its second reader. Each key is still read by one `git cat-file --batch`.
- Where the test of a path's last part as a `.env` file stands: in `apps/desktop/src/daemon/commit-reads.ts`, as `isEnvFile`, now exported. `env-files.ts` imports it, and `commit-reads.ts` imports nothing of `env-files.ts`, so the two hold no import cycle.
- The words of the refusal beyond S6 to S10: `The branch commits <each path in backticks>, and Owlery sends no `.env` file that `Committed env files` of `agentory/config.json` at the base branch does not name as one the repository commits on purpose.`, followed, where the key's value did not read, by ` That key names no file: <the reader's reason>.` The Changes tab's push opens it with `Nothing was pushed: `, and the stage and the press take it as a sentence's second half, as the ignore rules' sentence is taken. Where a branch carries both a path git ignores and an undeclared `.env` file, the error holds the ignore rules' sentence and then this one, so the person reads both at one refusal. The cases of `apps/desktop/test/env-files.test.ts`, `hand-push.test.ts`, `pull-request-send-head.test.ts` and `daemon-hand-git.test.ts` pin these words.
- **For phase 2's builder, the name of phase 1's reader of H1:** `apps/desktop/src/daemon/env-files.ts#baseCommittedEnv(worktree, baseBranch)`, which gives a `CommittedEnv`: `{ is: "named", paths }`, `{ is: "none" }`, or `{ is: "unread", unread, says }`. `committedEnv(text)` reads a text, and `ENV_KEY` is the key's name. A `.env` file is `commit-reads.ts#isEnvFile`. `unsentPaths` reads the key only where the branch carries a `.env` file git does not ignore, so a stage's mark that reads the key should read it the same way, through `baseCommittedEnv`.
- Each further place outside the policy root that states the reading through the ignore rules: the search `git grep -n -E "ignoredSent|ignore rules (ignore|name)[^.]*(push|send)|(push|send)[^.]*ignore rules|sends no such file" -- apps pr-check scripts README.md README.ko.md`, run after the build, printed the lines of `chain/says.ts#ignoredSentSays`, the cases that pin the ignore rules' own sentence, and the lines this phase rewrote; none states the push's refusal through the ignore rules alone. The search is a sample. The places that state the mark of an ignored `.env` alone, `frame/design.md` G6 and *Scope* item 6, are phase 2's and were left as they stand. The reader is the proofer of the round that reads this phase.

**Decision: `commit-reads.ts#ignoredSent` is split, and its name leaves the tree.** `unsentPaths` needs both every path a push sends and the paths among them git ignores. So `commit-reads.ts#sentPaths` gives the first, with the `git log` that `ignoredSent` ran, and `ignoredAmong` gives the second, as before; one push runs one `git log`. With no caller of `ignoredSent` left, the name was removed. Its four cases moved from `apps/desktop/test/commit-reads.test.ts` to `apps/desktop/test/env-files.test.ts`, now called through `unsentPaths` and asserting its whole result, which says the `.env` arm adds nothing where git ignores the file. The census of the old name: `git grep -n -w "ignoredSent" -- apps docs scripts pr-check` printed nothing and exited 1. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against* (a change removes what stood on the old fact).

**The policy text runs ahead of phase 2 in one sentence.** The `add` on `docs/architecture.md` *Records are committed to the repository*, and its Korean edition, were written whole, as `frame/design.md` `## Rule changes` states them. Its sentence "A stage's edit of a file the key names is no heavy decision" and its `check:` line's `apps/desktop/test/chain-handover.test.ts` stand on phase 2's mark, which this phase does not build.

**The mutation claims.** In each command below, `<root>` is the worktree's top and `<scratch>` is this phase's scratch directory.

The batch over the new unit `apps/desktop/src/daemon/env-files.ts` broke each guard of the key's reader, the base's read and the judgment of `unsentPaths`. Each mutant went red at the case that holds its guard (read in `<scratch>/mutants-env-files/mutant-<n>.txt`):

```
agentic mutate <root>/apps/desktop/src/daemon/env-files.ts --replace 'if (text === null) return { is: "none" };' 'if (text === null) return { is: "named", paths: [".env"] };' --replace 'const bare = text.replace(/^﻿/u, "");' 'const bare = text;' --replace 'if (!Object.hasOwn(parsed, ENV_KEY)) return { is: "none" };' 'if (false) return { is: "none" };' --replace 'if (count > 1)' 'if (count > 2)' --replace 'if (value === null) return { is: "none" };' 'if (value === undefined) return { is: "none" };' --replace 'if (!Array.isArray(value))' 'if (typeof value !== "object")' --replace 'typeof element !== "string" || element === ""' 'typeof element !== "string"' --replace 'element === "" ? "an empty string"' 'element === "" ? "an empty one"' --replace 'const read = await fileAtName(worktree, baseBranch, CONFIG_FILE);' 'const read = await fileAtName(worktree, "HEAD", CONFIG_FILE);' --replace 'return read === null ? { is: "none" } : committedEnv(read.text);' 'return read === null ? committedEnv("{") : committedEnv(read.text);' --replace 'if (baseBranch === null) return { is: "none" };' 'if (baseBranch === null) return committedEnv("{");' --replace '{unread === null ? "" : ` That key names no file: ${unread}.`}' '{""}' --replace 'isEnvFile(path) && !ignoredSet.has(path)' 'isEnvFile(path)' --replace 'const named = new Set(read.is === "named" ? read.paths : []);' 'const named = new Set<string>([]);' --replace 'unread: read.is === "unread" ? read.says : null };' 'unread: null };' --replace 'if (env.length === 0) return { ignored, env, unread: null };' 'if (env.length === 0) return { ignored, env, unread: "read" };' --tests "node scripts/test-in-electron.mjs test/env-files.test.ts --bail=1" --cwd <root>/apps/desktop --out <scratch>/mutants-env-files
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (28.2s)
```

The seams of `commit-reads.ts` that the new unit calls, `commit-reads.ts#isEnvFile` and the `--diff-filter=d` and `--cc` of `commit-reads.ts#sentPaths`, went red at the cases of `test/env-files.test.ts` that open "refuses each .env file git does not ignore", "refuses no path a commit only removes" and "names an ignored file that a merge commit adds while resolving it":

```
agentic mutate <root>/apps/desktop/src/daemon/commit-reads.ts --replace 'return name === ".env" || name.startsWith(".env.");' 'return name === ".env" || name.startsWith(".env");' --replace '"--name-only", "--no-renames", "--diff-filter=d", "--cc"' '"--name-only", "--no-renames", "--cc"' --replace '"--diff-filter=d", "--cc", "-z", `${from}..${to}`' '"--diff-filter=d", "-z", `${from}..${to}`' --tests "node scripts/test-in-electron.mjs test/env-files.test.ts test/hand-push.test.ts --bail=1" --cwd <root>/apps/desktop --out <scratch>/mutants-commit-reads
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (13.9s)
```

The seams of the Changes tab's push, `hand-push.ts#pushWorkItem`'s `.env` arm, its call of `unsentPaths` with the base branch, and its ignore rules' arm, went red at the cases of `test/hand-push.test.ts` that open "refuses a branch that commits a .env file the ignore rules do not name" (the first two) and "refuses a branch whose commit since it left its base adds a path the ignore rules name":

```
agentic mutate <root>/apps/desktop/src/daemon/hand-push.ts --replace '...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])' '...(false ? [envSentSays(unsent.env, unsent.unread)] : [])' --replace 'const unsent = await unsentPaths(worktree, from, commit, place.baseBranch);' 'const unsent = await unsentPaths(worktree, from, commit, null);' --replace '...(unsent.ignored.length > 0 ? [`The branch commits' '...(false ? [`The branch commits' --tests "node scripts/test-in-electron.mjs test/hand-push.test.ts --bail=1" --cwd <root>/apps/desktop --out <scratch>/mutants-hand-push
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (18.5s)
```

The same three seams of `pull-request-send.ts#sendHead` went red at the cases of `test/pull-request-send-head.test.ts` that open "sends nothing and calls no gh where a commit of the branch carries a .env file the repository's ignore rules do not name" (the first two) and "sends nothing and calls no gh where a commit of the branch carries a path the repository's ignore rules ignore":

```
agentic mutate <root>/apps/desktop/src/daemon/pull-request-send.ts --replace '...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])' '...(false ? [envSentSays(unsent.env, unsent.unread)] : [])' --replace 'const unsent = await unsentPaths(worktree, sending.from, head, sending.baseBranch);' 'const unsent = await unsentPaths(worktree, sending.from, head, null);' --replace '...(unsent.ignored.length > 0 ? [ignoredSentSays' '...(false ? [ignoredSentSays' --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail=1" --cwd <root>/apps/desktop --out <scratch>/mutants-send
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (31.7s)
```

**The seen red of the cases that pass against the code before the change.** These cases assert that something is let through or refused as before, so each was shown red with only the guard it names removed (contract rule 15). Each block's second line is the verdict line `agentic mutate` printed for its one mutant, followed in its output by the cases' run.

The case of `test/hand-push.test.ts` that opens "refuses a path the ignore rules name with the same sentence where the base's `Committed env files` names it" was seen red with the paths git ignores no longer kept apart from the key; its failing line read `promise resolved "{ remote: 'origin', …(3) }" instead of rejecting`:

```
agentic mutate <root>/apps/desktop/src/daemon/env-files.ts --replace 'const ignored = await ignoredAmong(worktree, sent);' 'const ignored = (await ignoredAmong(worktree, sent)).filter((path) => !isEnvFile(path));' --tests "node scripts/test-in-electron.mjs test/hand-push.test.ts -t S11" --cwd <root>/apps/desktop --out <scratch>/mutants-s11
red: the cases failed against the mutation (exit 1) (27.0s)
```

The case of `test/hand-push.test.ts` that opens "pushes a branch whose commit only removes a .env file the base tracks" was seen red with the removal no longer left out of the paths sent; its failing line read `Nothing was pushed: the branch commits `.env.local`, ...`:

```
agentic mutate <root>/apps/desktop/src/daemon/commit-reads.ts --replace '"--name-only", "--no-renames", "--diff-filter=d", "--cc"' '"--name-only", "--no-renames", "--cc"' --tests "node scripts/test-in-electron.mjs test/hand-push.test.ts -t S12" --cwd <root>/apps/desktop --out <scratch>/mutants-s12
red: the cases failed against the mutation (exit 1) (23.1s)
```

The run on the real path of `frame/plan.md` *Phases* row 1, the case of `test/daemon-hand-git.test.ts` that opens "refuses a push of a branch that commits a .env file the repository's ignore rules do not name", was seen red with the Changes tab's `.env` arm removed; its failing line read that the daemon answered `{ type: 'pushed', … }` where the refusal was expected:

```
agentic mutate <root>/apps/desktop/src/daemon/hand-push.ts --replace '...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])' '...(false ? [envSentSays(unsent.env, unsent.unread)] : [])' --tests "node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts -t 547" --cwd <root>/apps/desktop --out <scratch>/mutants-daemon
red: the cases failed against the mutation (exit 1) (94.8s)
```

**The suite commands of the phase**, each run in `apps/desktop` at `40419b6e5` or, for the first, at `05d49061b`, whose code `40419b6e5` changes only in a docstring of `daemon-pull-request.ts`:

- `node scripts/test-in-electron.mjs <the 291 files of the layers logic, process, daemon and pty that node apps/desktop/scripts/tests-reading.mjs printed for the phase's paths>`: 289 files passed and 2 skipped, 3,648 cases passed and 5 skipped, exit 0.
- After the docstring's reflow, `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/daemon-pull-request.test.ts`, which read that docstring: 3 files passed, exit 0.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/env-files.test.ts test/commit-reads.test.ts test/hand-push.test.ts test/pull-request-send-head.test.ts test/daemon-hand-git.test.ts`: 5 files and 66 cases passed, exit 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs the 60 built-app files the listing also named: 53 files passed and 7 skipped, 397 cases passed and 13 skipped, exit 0.
- `pnpm run typecheck`: exit 0.

The repository's `agentory/config.json` declares no `Fast checks` key, so no such run was made.
