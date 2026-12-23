# Design: the runs a change needs are told from their words

The tree as read at `f5d0e2ea65518d2a13499599aa968f3894295d87`.

## Scope

In:

1. **The launcher reads its words once, with vitest's own reader of its command line, and takes the machine's slots from that reading** (#581). The reading is a subject of its own and lives in a new module, `apps/desktop/scripts/launcher-words.mjs`. It holds what `apps/desktop/scripts/test-in-electron.mjs` reads of the words today, and what the slots need: the filters and the named projects. `apps/desktop/scripts/suite-turn.mjs` keeps the count of the slots and stops reading words itself. Results: S1 to S5.
2. **What the new module carries with it.** `scripts/suite-reads.mjs` declares the module for `apps/desktop/test/suite-turn.test.ts` and `apps/desktop/test/installed-electron.test.ts`, which copy the launcher with each module it imports. The comments of `apps/desktop/test/launcher-words.test.ts` and `apps/desktop/test/launcher-list.test.ts` that say where the reading stands name the new module.
3. **The listing `apps/desktop/scripts/tests-reading.mjs` names the files that read a `package.json`, and not the whole suite** (#561). It hands vitest an empty list of the patterns that rerun every file. Results: S6 and S7.
4. **A later broad gate counts a `package.json` whose top-level `version` alone moved as no change of the suite's harness** (#561, its last comment). Whether the version alone moved is a judgment of its own and lives in a new module, `scripts/version-alone.mjs`, which imports nothing, since the job of `check` that runs `node scripts/gate.mjs --decide` installs nothing. `scripts/gate-course.mjs` asks it, and its header says so. Results: S8 to S10.
5. **The rules in both editions of `docs/testing.md`**, as `## Rule changes` states them.

Out:

- **What holds at the commit read, and needs no change.** The launcher already refuses words that name no test file where an option's value stands as the next word, and `apps/desktop/test/launcher-words.test.ts` holds that. No text of `apps/desktop/role-bundle/` warns of a flag's spelling, which #797's folded comment asked for. A run whose option is written with `=` already asks the right slots. A run of every file at a work item's first gate stays as it is.
- **The built-app files for a moved version.** They still run at such a gate. The run's app folder holds a copy of `apps/desktop/package.json`, the build writes its version into the daemon and the chain command, and the `test:app` entry of `Check inputs` selects the file.
- **A changed dependency in the listing.** The listing is handed paths and no base, so it cannot tell a dependency from a script line. *What each narrowing could miss* says what answers for it.
- **The lines and the exit codes of the gate and its record.** `trail/gate.md` keeps its grammar.
- **`check` on GitHub**, which runs every file at a pull request into `main` as before.

## What each narrowing could miss

| Narrowing | What it could miss | What shows it |
|---|---|---|
| S1 to S3: a run asks fewer slots | No test goes unrun, since vitest gets the same words. A run could start more files than it holds slots for, and load the machine. | The rows of the count of slots, in both spellings, and the rows of S3, where the words do not say which files run |
| S6: the listing of a `package.json` | A file that reads the file by a path nobody declared. | `apps/desktop/test/reach-guard.ts` fails such a read in every run, and `apps/desktop/test/reach-guard.test.ts` holds that for a `package.json` |
| S6: the same, for a changed dependency | A file whose result turns on the dependency. A phase that lists its paths would not run it. | The next broad gate: the `install` entry of `Check inputs` selects each `package.json` and the lock file, and S9 keeps every file for them. Its case changes a dependency together with the version. |
| S8: a gate after a moved version | A file that reads the version and that the listing does not name. | The same guard, `check` at the pull request into `main`, and the case of S8, whose stand-in reader is among the files the gate runs |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A filter or a bail changes no slot | Given a run whose words name test files, when an option with its value stands before or after them, written with a space or with `=`, then the run asks the slots its files alone ask. A run of `logic` files asks none. The options are at least `-t`, `--testNamePattern`, `--bail`, `--reporter`, `--shard` and `--retry`. | rows of the count, each option in each of its spellings, over a `logic` and a `pty` file; a case that starts the launcher with `--bail 1` and with `-t <name>` |
| S2. An option that takes no value | Given `--watch`, `--no-watch` or `--coverage` before a file, then the file is a filter as vitest reads it, and the run asks that file's slots. | rows of the count |
| S3. Words that do not say which files run | Given words vitest's reader refuses, words that hold `--all` and from which it reads no filter, or words that name a test file or hold `--all` and name another root, configuration or folder of tests (`--root`, `-r`, `--config`, `-c`, `--dir`) in either spelling, then the run asks the slots of every file of the layers it runs. Given words from which it reads no filter and that hold no `--all`, then the launcher refuses them as an empty list (S5) and asks no slot. `-u <file>` and `--bail <file>` are such words, since vitest takes the file as the option's value. | rows of the count, which is given the words without `--all`, `-u <file>` and `--bail <file>` among them; the present cases of the launcher for the refusal |
| S4. A tree without vitest | Given a tree that holds no vitest and words that hold `--all`, when the launcher runs, then it ends or waits as today and fails at no import. | the cases of `apps/desktop/test/installed-electron.test.ts` and `apps/desktop/test/suite-turn.test.ts` that copy the launcher |
| S5. The rest of the words | Given any words, then vitest gets the same words as today, a run that waits says the same words, the empty list is refused with the same line, and `--project` selects layers as today: a name that is no layer asks for every layer. | the present cases of the launcher and of the slots |
| S6. The listing of a `package.json` | Given `apps/desktop/package.json`, then the listing prints the test files that read it, each built-app file and `version-files.test.ts`, `records-place-workflow-text.test.ts` and `korean-receiver.test.ts` among them, and not the whole suite. Given a `package.json` no file reads, it prints nothing. Given such a path beside others, each path's readers are listed. | a case over a fixture tree; a case that runs the command over this repository and reads both what is listed and that a file which reads none of it is not |
| S7. The listing's other paths | Given a setup file, a module, a document or `apps/desktop/vitest.config.mts`, then the listing prints what it prints today. | the present cases of the listing |
| S8. The version alone moved | Given a gate with a last run, and a change since it in which a `package.json` that the `install` entry selects differs in its top-level `version` alone, and no other path of the harness, then the gate runs the typecheck and the files the listing names, each built-app file where the `test:app` entry selects the path, and the files the last run failed in. Its line of why names the path and says that its version alone differs. | cases of the gate's course, for a committed move and for one in the working tree |
| S9. Anything more moved | Given a `package.json` that also differs in any other field, that stands on one side alone, that does not parse as an object, or that holds no string `version` on one of the sides, or given another path of the harness beside the moved version, then the gate runs every test file and names that path, as today. A nested field named `version` is another field. A `package.json` under `apps/desktop/test/fixtures/` is harness by its folder and stays so. | rows of the module; cases of the gate's course for a dependency moved with the version and for a lock file beside it |
| S10. A record of an older gate | Given a last run that an earlier build of the gate wrote, then its commit is read as today, and S8 and S9 hold from it. | the present cases of the last run |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: neither phase stands on the other, and the output of the listing, the lines of the gate's record and the line a holder of a slot writes keep their form.

## What the daemon could do beyond the issue

- **The daemon's own listing could leave out a `package.json` whose version alone moved.** A stage's prompt lists the readers of the paths changed since the last building stage, and the daemon knows that base. A merge of a base that moved the version would then hand a crafter no built-app file for it. It needs a rule for any repository's version files, which `Version files` of the configuration names. No open issue was found that holds it.
- **The daemon could keep each run's wait for the machine with the words that asked.** A run that asks for more slots than its files need would then show in the record, where this one was named only by the agents that waited. #1830 holds the near idea of telling a run killed while it waited from one that began, and #1015 the count that the daemon and the launcher would share.
- **A run of every file by a stray `--` could be refused.** `pnpm run test -- <file>` hands the launcher `--all -- <file>`, from which vitest reads no filter, so every file runs. It is a defect of the method and not of this issue's words. No open issue was found that holds it.

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: A run of `logic` files alone takes none, since such a file starts no process, and neither does a launcher that a case of a run starts.
  to: A run of `logic` files alone takes none, since such a file starts no process, and neither does a launcher that a case of a run starts. The files a run's words select are the ones vitest's own reader of its command line gives, so an option and its value change no slot in either spelling: `--bail 1` asks what `--bail=1` asks, and `-t <name>` what `--testNamePattern=<name>` asks. Words that do not say which files run, because that reader refuses them or because they name another root, configuration or folder of tests, ask as a run of every file. Until issue #581 an option written without `=` asked the slots of every file, so a run of one `logic` file waited behind another worktree's whole run.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 그런 파일은 프로세스를 띄우지 않기 때문입니다. 실행 안의 테스트가 띄운 실행기도 잡지 않습니다.
  to: 그런 파일은 프로세스를 띄우지 않기 때문입니다. 실행 안의 테스트가 띄운 실행기도 잡지 않습니다. 실행에 준 단어가 고르는 파일은 vitest가 자기 명령줄을 읽는 함수가 알려 주는 파일입니다. 그래서 옵션과 그 값은 어떻게 적어도 자리 수를 바꾸지 않습니다. `--bail 1`은 `--bail=1`과, `-t <name>`은 `--testNamePattern=<name>`과 같은 수를 잡습니다. 그 함수가 거절한 단어나 다른 루트, 설정, 테스트 폴더를 가리키는 단어처럼 어느 파일이 돌지 알 수 없는 단어는 모든 파일을 돌리는 실행만큼 잡습니다. 이슈 #581 전에는 `=` 없이 적은 옵션이 모든 파일의 자리를 청했고, `logic` 파일 하나짜리 실행이 다른 워크트리의 전체 실행 뒤에서 기다렸습니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
  to: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts apps/desktop/test/launcher-words.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
  to: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts apps/desktop/test/launcher-words.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: which each of them loads.
  to: which each of them loads. For a `package.json` the listing names the files that read it, and each built-app file is one of them for `apps/desktop/package.json`, whose copy stands in the run's app folder. It does not name the files a changed dependency reaches, for which the broad gate runs every file. Before issue #561 a `package.json` named every test file, since vitest counts it among the paths whose change reruns everything.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 그 레이어의 파일을 하나도 꼽지 않았습니다.
  to: 그 레이어의 파일을 하나도 꼽지 않았습니다. `package.json`에는 그것을 읽는 파일을 꼽습니다. `apps/desktop/package.json`이면 실행의 앱 폴더에 그 사본이 있으므로 빌드한 앱 파일이 모두 거기에 듭니다. 바뀐 의존성이 영향을 주는 파일은 꼽지 않으며, 그런 변경에는 전체 검사가 모든 파일을 돌립니다. 이슈 #561 전에는 vitest가 `package.json`을 바뀌면 모두 다시 돌릴 경로로 치기 때문에 테스트 파일을 모두 꼽았습니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: and each path the `install` entry of `Check inputs` selects.
  to: and each path the `install` entry of `Check inputs` selects, but for a `package.json` whose top-level `version` alone differs from the last run's commit. Neither the install nor the suite's configuration reads that field, and the listing names the files that do. Until issue #561 each release's version move, merged from the base, cost every open work item a run of every file.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `Check inputs`의 `install` 항목이 고르는 모든 경로입니다.
  to: `Check inputs`의 `install` 항목이 고르는 모든 경로입니다. 다만 지난 실행의 커밋과 견주어 맨 위의 `version`만 달라진 `package.json`은 하네스의 변경으로 치지 않습니다. 설치도 테스트 묶음의 설정도 그 필드를 읽지 않고, 그 필드를 읽는 파일은 목록 명령이 꼽기 때문입니다. 이슈 #561 전에는 릴리스마다 버전을 옮긴 커밋을 베이스에서 병합하면 열려 있는 작업마다 모든 파일을 한 번씩 더 돌렸습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The launcher's reading of its words | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | `apps/desktop/scripts/launcher-words.mjs`, *Scope* item 1 |
| The second reading of the same words, by their first letter and their `=` | `apps/desktop/scripts/suite-turn.mjs#slotsAsked`, its loop over the words | The one reading of *Scope* item 1 |
| The rows that pin every slot for `-t`, and for `--watch` before a `logic` file | `apps/desktop/test/suite-turn-slots.test.ts`, the rows named `S9` of the case whose title opens "asks one slot for each file" | Rows of S1 and S2 for the same words, which now ask none. What the rows guarded, that a run whose files are not known asks for every slot, is held by the rows of S3. The row of `--` stays. |

Framed 2026-12-23 by framer, before the build.
