# Review round 1: 1797981581-the-runs-a-change-needs-are-told-from-their-words

```aicd
target: 5a590c44d against origin/release/next
```

## Findings

### 1. The changelog says that `-u <file>` asks for the slots of a whole run, and the launcher refuses those words and runs nothing

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797981581-the-runs-a-change-needs-are-told-from-their-words/changelog.md:7`
evidence: executed `OWLERY_TEST_TURN_PORT=<a free port> node scripts/test-in-electron.mjs -u test/layers.test.ts` in `apps/desktop`; executed `git grep -n -F -e '-u <file>' 5a590c44d`
```

Why it matters: the changelog becomes the release note. It claims that a file vitest takes as an option's value, as in `-u <file>`, asks as a whole run does. The run printed that its list of files was empty and exited 1. `apps/desktop/scripts/launcher-words.mjs:58` gives null for words that name no file and hold no `--all`, and `apps/desktop/scripts/test-in-electron.mjs:181` ends the launcher there, before any slot is asked. The launcher at the base answers those words in the same way, so the sentence also announces a change that did not happen. A person who types `-u <file>` after reading it expects a run that waits and then runs every file.

The rows of S3 in `apps/desktop/test/suite-turn-slots.test.ts` call `slotsAsked` directly, so they hold the count and not what the launcher does. The count applies only where `--all` stands beside such words. The search printed the changelog and two places of the frame: the S3 row of `frame/design.md`, which is a nit below, and `frame/grounding.md`, whose sentence about vitest's reader is true. The search is a sample, since a sentence can state the fact in other words.

```markdown
- **Words vitest refuses ask as a whole run does.** A file that vitest takes as an option's value, as in `-u <file>`, is no named file: the launcher still refuses such words with its line about an empty list, and where `--all` stands beside them the run asks as a whole run does.
```

```aicd
verdict: fixed 33d7c2964
answer: the changelog now says that the launcher refuses such words as before where they name no other file, and that the run asks as a whole run does with `--all` beside them; the round's text said "such words" of every use, which `-u <value> <file>` contradicts, so the fix is in the pass's own words. The search still prints the changelog and the S3 row of `frame/design.md`, both corrected, `frame/grounding.md`, whose sentence on vitest's reader is true, and this record.
```

### 2. The header of the listing says it does not give vitest a `package.json`, and it does

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/tests-reading.mjs:51`
evidence: read `apps/desktop/scripts/tests-reading.mjs:49`, `apps/desktop/scripts/tests-reading.mjs:193`; executed `git grep -n -F -e "no such path" -e "no path whose change" 5a590c44d`
```

Why it matters: the header says "Vitest counts it among the paths whose change reruns every file, so the listing gives vitest no such path." The path it speaks of is the given `package.json`. `testsReading` puts every given path into `related`, the `package.json` among them, and hands that to vitest. What it withholds is the list of patterns, `forceRerunTriggers: []`. An agent that reads the header concludes that a test file importing a `package.json` would not be found through vitest's graph, and would add a declaration that nothing needs, or filter the path out to match the text.

The search printed this place and *Scope* item 3 of `frame/design.md`, which is a nit below. The comment at `apps/desktop/scripts/tests-reading.mjs:194` states the reason correctly. The third line the search printed, `scripts/gate-course.mjs:328`, speaks of the harness and is true.

```js
// A given `package.json` names the files that read it, as any other path
// does. Vitest by default reruns every file for a change of one, so the
// listing hands vitest an empty list of the patterns that rerun every file.
// The listing is handed no base to compare the file with, so it cannot name
// the files a changed dependency reaches: the broad gate runs every file for
// that change (`scripts/gate-course.mjs`, issue #561).
```

```aicd
verdict: fixed ff422d76a
answer: the header now says that the listing hands vitest an empty list of the patterns that rerun every file, in the round's text. Of this fact the search still prints this record alone; its other lines, `scripts/gate-course.mjs:328` among them, speak of other paths and are true.
```

## Confirmations

What matched: the change does what both issues ask. A filter or a bail in either spelling asks the slots of the named files alone, and the listing of `apps/desktop/package.json` printed 102 files, not the suite. A gate after a moved version runs the files that read it (`scripts/gate-course.mjs:331`, read with its cases).

What matched: what worked before still works. vitest gets the same words, `--project` selects as before, and an empty list is refused as before. The comparison of many lists of words with the files vitest itself picks found no run that asks fewer slots than the files it starts at once.

What matched: the tests protect the seams. The build's breaks cover the calls between the modules and the option handed to vitest, and the one seam no claim held, the declaration of `apps/desktop/scripts/launcher-words.mjs` in `scripts/suite-reads.mjs`, fails a case when it is broken.

The files that read the version are all reached. `apps/desktop/build.mjs` writes it into the daemon and the chain command, which built-app files alone start, and the `test:app` entry selects them. The cases that open `apps/desktop/package.json` are declared, and `apps/desktop/test/reach-guard.ts` refuses an undeclared read. `.github/workflows/owlery-inspection.yml` moves with the version, and its listing names `records-place-workflow-text.test.ts` and `version-files.test.ts`. The suite holds no stored snapshot of the version, and no script reads it from the package manager's variables. The root's `package.json` holds no `version`, so it always stays a path of the harness.

The points the build named for this round:

- `--dir=test --project=app <file>` asks 6 slots on 12 cores, the most built-app files the configuration runs at once, so it cannot load the machine past its slots. With `--project=logic` such words ask none, which would be too few only where the other configuration's project `logic` starts processes, and this repository holds no such one the launcher is given. No script of `apps/desktop/package.json` writes such words.
- Words vitest refuses wait for a whole run's slots and then print vitest's refusal. The base did the same for `--silent <file>`, and the wait errs on the side that overloads nothing.
- White space changed alone, and fields in another order, run every file. Both err toward running more.
- The case of `apps/desktop/test/tests-reading.test.ts` over this repository's own `package.json` earns its 6 s. S6 asks for it, and it alone shows that the command, with its own maps and configuration, names the declared readers and the built app for that path and leaves out a file that reads none of it. The shared start cannot hold it, because `heavy-runs.ts` there reaches the same built-app files and `heavy-run.test.ts`. The 60 s budget reports and blocks nothing.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `paired`, for `apps/desktop/test/launcher-list.test.ts:96` and `apps/desktop/test/launcher-words.test.ts:24`. Both stand: the first starts the launcher and reads the words vitest was given, and the second calls the reading over many lists of words.

## Nits

| What differs | Location |
|---|---|
| S3 says that words from which vitest reads no filter ask the slots of every file, with `-u <file>` and `--bail <file>` as examples. The launcher refuses them without `--all`, as S5 says. | `agentory/threads/1797981581-the-runs-a-change-needs-are-told-from-their-words/frame/design.md` *User scenarios & acceptance* |
| *Scope* item 3 says the listing "gives vitest no path whose change reruns everything". It gives vitest the path and an empty list of patterns. | `agentory/threads/1797981581-the-runs-a-change-needs-are-told-from-their-words/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the repository-wide lint and the typecheck pass | `agentory/threads/1797981581-the-runs-a-change-needs-are-told-from-their-words/gaps.md` *Not verified* | the broad run |
| Whether the gate with the real `pnpm` runs the listed files after a moved version | the same section | the orchestrator, before the preflight |
| How long `apps/desktop/test/tests-reading.test.ts` takes in a whole run; the machine's load stood between 46 and 126 during this round, so no time was taken | `apps/desktop/test/tests-reading.test.ts` | the broad run's report of times |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_words.mjs` in the clone's `apps/desktop`: for each list of words in the probe, one for each kind of option and spelling the round thought of, what `launcherWords` and `slotsAsked` give on 12 cores beside the files `globTestSpecifications` of vitest picks | No list asked fewer slots than the files that take one and run at once. `-u`, `--update`, `--changed`, `--inspect` and `--browser` with a file as their value were refused by the launcher. |
| `node scripts/test-in-electron.mjs` with `-u test/layers.test.ts`, `--bail test/layers.test.ts` and `--dir test`, on a port of the round's own | Each printed the line of the empty list; the first exited 1. The launcher of `4c779c3ec` printed the same for the first. |
| `node apps/desktop/scripts/tests-reading.mjs` for `apps/desktop/package.json`, `package.json`, `.github/workflows/owlery-inspection.yml` and `apps/desktop/vitest.config.mts`, one at a time | 102, 0, 3 and 15 files |
| `agentic mutate scripts/suite-reads.mjs` with the key `apps/desktop/scripts/launcher-words.mjs` misspelt, over `test/suite-turn.test.ts test/installed-electron.test.ts --bail 1` | red: "writes the sentence and exits 1 where path.txt is missing, loads no Electron, downloads nothing and starts no vitest" failed, naming the undeclared module |
| `node test_tmp_rules.mjs <clone>`: each `to:` of `frame/design.md` *Rule changes* searched in the document it names | each stands once |
