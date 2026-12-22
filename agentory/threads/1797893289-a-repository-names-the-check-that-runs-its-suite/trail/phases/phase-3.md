# Phase 3: 1797893289-a-repository-names-the-check-that-runs-its-suite

## What this phase found

### Departures from the frame

- **One row of `frame/design.md` *Rule changes* that `frame/plan.md` *Phases* gives to phase 5 is written here:** the row on `docs/aicd.md` *The inspection and its check* that opens "Under a name the pull request check asks for no gate record". It states what this phase's code does. Of row 23 it leaves out that a daemon of an earlier release takes the local run, since each daemon takes it until phase 4. The list of the key's readers in `docs/aicd.md` *The root and its configuration* now names the pull request check.
- **Documents beyond the rows of *Rule changes*.** The change made statements false in `docs/aicd.md` (how the check reads a merge), `docs/architecture.md` (the check's broad gate arm), `README.md` *The inspection check on GitHub* and `pr-check/README.md`. Each is rewritten, both editions where a Korean one stands.

### Choices the plan left to the build

No row of *Alternatives considered* left this phase a choice it took. No file this phase grew is near the limit of `scripts/file-sizes.mjs`.

### Gaps of the frame filled

- **The daemon and the check answer apart between phases 3 and 4.** Under a name the check reads no gate record, while the daemon's gate still does. After a merge of the base, the check passes and the daemon reads the inspection as lapsed until the gate runs again. Nothing merges on less for it, since the daemon's merge needs its own reading cleared. `docs/architecture.md` and `README.md` say so. Judged against H4, which gives the check's half alone.
- **When the notice is printed.** The arm prints it once in a run, however many work items the pull request declares, and prints none where the pull request declares no work item, since the arm then judges nothing. The proofer reads the result in `apps/desktop/test/pr-check-test-runner.test.ts`.
- **git gives no `config.json` at a base that resolves.** The check asks for the gate record and prints no notice, because its git call does not tell an absent file from a failed read. A base that does not resolve ends the check at exit 2, as before.

### What the next phases need

- **Phase 4 makes these sentences false, in both editions:** in `docs/architecture.md`, the one that opens "Where the base names a check in `Test runner`, the check's broad gate arm reads no run"; in `README.md`, the one that opens "The app still runs the `Broad gate` command and reads its record"; in `docs/aicd.md`, the one that opens "The key takes no run of `Broad gate` off the machine". The daemon's sentence of an earlier release in `docs/aicd.md` can then say that it takes the local run.
- `pr-check/skills/code-review/scripts/chain_check.py#runner_at` gives the base's answer, and `pr-check/lib/config.py#test_runner` reads the text. `apps/desktop/test/test-runner.test.ts` holds both readers to `apps/desktop/test/test-runner-cases.ts`, which now lists each character of the two classes.
- A `config.json` that nests arrays some 200,000 deep ends every reader of `pr-check/lib/config.py#as_the_daemon_parses` with a `RecursionError`, where `JSON.parse` reads it. The check then fails and passes nothing. It stood before this work, and nothing here changes it.

### Runs

The test files that read the change ran from `apps/desktop` at `c6d85953e`, and exited 0. None of them is of the layer `app`:

```
xargs node scripts/test-in-electron.mjs < <scratch>/run.txt
      Tests  545 passed (545)
```

`<scratch>/run.txt` is what `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths but `scripts/suite-reads.mjs`, with the test files that name `suite-reads` or `file-sizes`. `38e5ede06` then removed one case that `apps/desktop/test/pr-check-post.test.ts` already held, and the file it changed exited 0:

```
node scripts/test-in-electron.mjs test/pr-check-test-runner.test.ts
      Tests  6 passed (6)
```

The two changed test files ran slowed at `c6d85953e`, and exited 0. The typecheck and `node scripts/documents-check.mjs` exited 0 at `38e5ede06`.

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/test-runner.test.ts test/pr-check-test-runner.test.ts
      Tests  13 passed (13)
```

A probe gave both readers each UTF-16 code unit inside a name, before it and after it:

```
node <scratch>/test_tmp_classes.cjs <scratch>/tr.cjs <root>/pr-check/lib
196608 values, 70 unread, 0 apart
```

The check's entry point ran in two clones of `c6d85953e`, over a ready pull request whose work item holds a round record, a cleared inspection and no `trail/gate.md`. The clones differ in the baseline's `config.json` alone. With `"Test runner": "suite"` there it exited 0:

```
python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/base
agentory/config.json:0  `Test runner` of `agentory/config.json` at `origin/base` names `suite` as the check that runs the repository's suite, so this check asks for no gate record `trail/gate.md`, and it does not read how `suite` ended
```

With no such key there it exited 1, and this was its one refusal:

```
python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/base
agentory/threads/1-x/trail/gate.md:0  git carries no gate record: once the review rounds settle, Owlery's daemon runs the repository's broad gate on the branch's head and commits this record where the run passes
```

No run posted the commit status: the clones had no token of GitHub's.

### Mutations

No census was needed: the phase renames and moves nothing. Each new case was seen red against a mutant of the code or the sentence it holds. `<scratch>` stands for the build's scratch folder.

```
agentic mutate pr-check/lib/config.py --replace 'found = [value for key, value in parsed if key == RUNNER_KEY]' 'found = [value for key, value in parsed if key == RUNNER_KEY][-1:]' --replace '    if value == RUNNER_LOCAL:
        return None, None
' '' --replace 'if value == "":
        return None, f"`{RUNNER_KEY}`' 'if value == "no":
        return None, f"`{RUNNER_KEY}`' --replace 'not LINE_BREAKS.isdisjoint(value)' 'len(value.splitlines()) > 9' --replace 'value[0] in BLANKS or value[-1] in BLANKS' 'value.strip() != value' --replace 'value[0] in BLANKS or' '' --replace 'if value == RUNNER_NO_SUITE:' 'if value == "x":' --replace '\x1c\x1d\x1e\x85' '\x1c\x1e\x85' --replace '\u2009\u200a\u202f' '\u2009\u202f' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-config
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (174.7s)
```

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --replace 'config.test_runner(git(root, "show", f"{baseline}:{rel}"))' 'config.test_runner(git(root, "show", f"HEAD:{rel}"))' --replace '        if runner[0] is None:
            gate = broad_gate' '        if True:
            gate = broad_gate' --replace '        if runner[0] is None:
            gate = broad_gate' '        if runner[1] is None:
            gate = broad_gate' --replace '            if runner[1] is not None:
                notices.append(runner[1])' '' --replace '        if runner is None:
            runner = runner_at' '        if True:
            runner = runner_at' --replace '    if unread is not None:
        return None, (rel, 0, RUNNER_UNREAD' '    if unread == "":
        return None, (rel, 0, RUNNER_UNREAD' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-test-runner.test.ts --bail 1'" --out <scratch>/mut-check
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (73.0s)
```

The next run stops at no first failure. Between its two mutants, each case of `apps/desktop/test/pr-check-test-runner.test.ts` but the one of the documents failed:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --replace 'config.test_runner(git(root, "show", f"{baseline}:{rel}"))' 'config.test_runner(git(root, "show", f"HEAD:{rel}"))' --replace '        if runner[0] is None:
            gate = broad_gate' '        if True:
            gate = broad_gate' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-test-runner.test.ts'" --timeout 160 --out <scratch>/mut-each
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.3s)
```

The case of the objects a base can hold, in `apps/desktop/test/test-runner.test.ts`, was seen red where an absent file reads as an empty one:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --replace '    name, unread = config.test_runner(git(root, "show", f"{baseline}:{rel}"))' '    name, unread = config.test_runner((git(root, "show", f"{baseline}:{rel}") or "").strip())' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner.test.ts --bail 1'" --out <scratch>/mut-objects
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797902001889-13119.json
```

The case of the documents was seen red with each sentence it pins taken out, in either edition:

```
agentic mutate docs/aicd.md --replace 'and where a check is named there it asks for no gate record' 'and' --replace 'a pull request check of an earlier release refuses a work item that holds no gate record' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-en
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (18.6s)
```

```
agentic mutate docs/aicd.ko.md --replace '거기에 검사가 밝혀져 있으면 전체 검사의 기록을 요구하지 않습니다' '' --replace '앞선 릴리스의 PR 검사는 전체 검사의 기록이 없는 작업을 거절합니다' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-ko
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.3s)
```
