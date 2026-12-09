# Phase 1: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

## What this phase found

### The frame holds for this phase

The frame was read against the tree at `25ac1723` before the build, and each statement phase 1 stands on held (read). `apps/desktop/package.json` holds `typescript` 5.9.3 (G10). `HARNESS` of `scripts/gate-course.mjs` holds `apps/desktop/scripts/`, so a change of `apps/desktop/scripts/limits.mjs` runs every test file at the broad gate (G10). `agentory/follow-up.md` does not stand (G11). `git diff --stat a514c1d1 25ac1723 -- apps .github` printed nothing, so G6's probe at `a514c1d1` read the same code the lister reads, apart from the lister's own two files. H3 and A5 are built as stated, and the build departs from no `chosen` row of `frame/plan.md` *Alternatives considered* and from no handover.

### How the lister follows a wait's helpers (the `left to the build` row of *Alternatives considered*; reader: the inspector)

The lister builds one program of the `typescript` checker over the files it reads, under the options of `apps/desktop/tsconfig.json`, and resolves each call to the declaration it calls. A helper is therefore followed by what it is, and a function of the same name that is no wait is not followed: the case's `c.test.ts` declares its own `until`, and no bound of it is listed. Name matching was the other way, and it would have joined the three different `until`s the tree holds (`waits.ts`, the clients of `daemon-run.ts`, `chain-run.ts` and `accounts-cases.ts`, and `BuiltApp`), which take their bound at different arguments. The checker costs about 5 s over the tree: the run at `dcaa9801` took 5.79 s in all.

The roots are `until` and `within` of `apps/desktop/test/waits.ts`, each taking its bound as the `ms` of its options. A function takes a bound on, and its callers' bounds are listed, where the bound it hands:

- names its own parameter, as `waited(find, what, ms = STATE_MS)` of `daemon-run.ts` hands `{ ms }`;
- names a property of its parameter, as `opts.ms`;
- names a name its parameter's object pattern binds, as a helper whose parameter is `{ ms = 2_500 }` and which hands `{ ms }` on (a case of `limits.test.ts`; `until` and `within` of `waits.ts` take their bound the same way, and the lister reads their default there);
- names a name an object pattern of its body binds from its parameter, as `standing` of `chain-run.ts:307` binds `readyMs` from `options`;
- is the whole options object it was given, as a helper that hands `options` on;
- is computed from one of those, directly or through a variable's first value, as `BuiltApp#reload` at `built-app.ts:547` computes a deadline from its `ms`.

A bound that is the parameter itself is no place, since its callers' bounds are. A computed bound is a place, and its function's callers' bounds are places too. Each default of such a parameter is a `wait` place, since it is the bound a caller that names none hands: `ms = STATE_MS` at `built-app.ts:547`, `:601`, `:618`, `:625` and `:632`, among others.

The lister stops, and lists the bound where it stands, at a bound taken from anything else: an element of an array, a property of a name the body binds (`box.ms` where `const { box } = options`), a property of a property (`opts.inner` handed whole), and a module's constant. It follows no call made through `.call`, `.apply` or a function passed as a value, and no spread of options, which no wait of the tree takes (`git grep` of `until(`/`within(` with `{ ...` found one line, `daemon-creation-panes.test.ts:152`, whose spread is in an `expect`).

The first build stopped at the computed bound and at the body's pattern. The run over the tree showed it: `built-app.ts:547` and the three callers of `standing` that pass `readyMs` were missing, and `chain-run.ts:343`'s forward was listed in their place. The second commit followed both, and a case holds each.

For `limit`, the lister takes vitest's case and hook functions by the names a file imports them by from `vitest`, an alias among them, and follows no call through a namespace import, as `everything.it(...)` after `import * as everything from "vitest"`. No file of the tree imports vitest so.

### How the lister finds limits in a test file's text (the same row; reader: the inspector)

A file's literals are read as text where a line of one of them opens `// layer: `, the line every test file opens with (`docs/testing.md` *The layers*). Each array whose elements include a string or a template literal is read as one text, its literals joined line by line, since the tree's fixture files are arrays of lines joined with `"\n"`. An element that is no literal adds no line and is not read inside, as `limit("process").split("\n").slice(4).join("\n")` at `waits.test.ts`. Each other literal is a text of its own, and a substitution of a template reads as `0`, so `it("x", fn, ${LIMIT})` gives a limit. Each text is parsed with the same parser, and read for:

- a timeout of a call of vitest's case and hook functions, by vitest's names together with any the text imports from vitest;
- a `testTimeout` or `hookTimeout`;
- the `ms` of the options of a call named `until` or `within`, by name, since a text holds no program the checker reads.

A line of the source is printed once, whatever its text gives. A helper inside a text that takes a bound by position, as a client's `c.until(find, 5_000)` would, is not found. No text of the tree holds one (the sample below).

G6's `git grep -l` names 13 files. Three of them, `built-app.ts`, `process-guard.ts` and `pty-guard.ts`, hold `// layer: ` inside a message and no test file's text, so no literal line of theirs opens with it. The lister lists text places in three files: `running-case-projects.test.ts` (1 line), `running-case.test.ts` (4) and `waits.test.ts` (2). For the other ten, the search below found no line that gives a limit or a bound. It is a sample, a search for spellings, and the lines it missed stand in those ten files:

```
for f in <the 13 files>; do grep -nE "^\s*[\"'\`].*(timeout|Timeout|[0-9]_?[0-9]{2}\)|ms:|_MS\))" apps/desktop/test/$f; done
```

It printed the seven lines the lister lists, and nine more. Those nine hold timers in the text's code, such as `setTimeout(resolve, 900)`, and a loop's cap at `slowed-process.test.ts:99`, none of which gives a case, a hook or a wait a limit.

### Choices the frame names nowhere, which no other party reads

- A file the command cannot read, or a configuration of the language it cannot read, ends it at exit 2 with one line on its error stream. A5 gives exit 1 to a syntax error, and `apps/desktop/scripts/citations.mjs` ends a read failure at 2 the same way.
- Places of one line sort by column, then by the order of H3's kinds, past H3's path and line.
- The command reads every file under the folders H3 names and parses those whose names end in `.ts`, `.mts`, `.mjs` or `.js`. The folders hold no other file (`find apps/desktop/test apps/desktop/scripts -type f`, outside `fixtures/`, printed none).

### The run on the real path, read against G6's probe at `a514c1d1`

`node apps/desktop/scripts/limits.mjs` from the repository's top at `dcaa9801` exited 0, printed nothing on its error stream and printed 545 lines (executed). The kinds' counts, and each difference from the framer's probe output (`limits-a514c1d1.txt` in the framer's scratch folder, compared by path and line with `comm`):

| Kind | Lines | Against G6 |
|---|---|---|
| `limit` | 110 | G6's 105 timeout arguments and 5 `testTimeout` properties, the same path and line in each of the 110 |
| `wait` | 125 | 17 are G6's parameter defaults (the `ms = STATE_MS` ones), and 17 are G6's `ms` properties. 91 are in neither of G6's kinds: 86 bounds handed by position to a helper (51 names in capitals, 31 numbers, 4 expressions), the 3 `readyMs` options of `standing`, and the 2 defaults in the options pattern of `waits.ts` itself, which G6's probe did not read |
| `process` | 22 | G6's 21 `timeout` properties, all of calls of `node:child_process`, and `gate-reruns.test.ts:128`, a shorthand `timeout`, which G6's probe did not read |
| `timer` | 19 | G6's 17, and `slowed-process.ts:65` and `:67`, which call `setTimeout` under the name `realTimeout` |
| `figure` | 39 | G6's 32 constants; 6 of G6's 31 parameter defaults (`delayMs`, `restMs`, `limitMs` twice, `startMs`, `wallMs`); and `suite-turn.mjs:284`, `lineWaitMs = LINE_WAIT_MS`, a default in a parameter's pattern that G6's probe did not read |
| `clock` | 216 | 201 lines in 61 files under `apps/desktop/test` and 3 under `apps/desktop/scripts`, and 15 lines of `limits.test.ts`'s own strings. G6's `git grep -l` named 62 test files. The lister names the same files less `timer-bounds.ts`, whose three mentions stand in comments, and with `limits.test.ts` |
| `text` | 7 | the section above |
| `job` | 7 | G6's `grep -c` of 7 |

G6's other rows are no place of H3. Of its 31 parameter defaults, 8 are `params` and `confirms` defaults, which its case-blind `ms$` matched and which hold no time. Of its 29 `ms` lines, 12 hold measured times and hand no wait a bound (`shards.mjs:68`, `:69`, `claude-role-launch.test.ts:67`, `daemon-client.test.ts:50`, `hooks.test.ts:51`, `memory-measurement.test.ts:246`, `memory.ts:509`, `test-times.test.ts:124` to `:128`). Its 220 calls of `pause` are no kind of H3. Each pause's span reaches the `setTimeout` inside `pause`, which `timer` lists once at `waits.ts:94`, and `gaps.md` `## Not done` names it.

A search that did not use the lister's method sampled the bounds it might miss: `git grep -n -P '\b(until|within|message|reload|waited|ended|says)\(.*(_000|_MS\b|[0-9]{3,})'` over the read folders, outside `fixtures/`, printed 141 lines at `dcaa9801`. The lister lists 48 of them as `wait` or `text`. Of the other 93, 11 are strings of `limits.test.ts`'s own cases, and each of the remaining 82 was read: none hands a wait a bound. They name a `poll`, a request's number in a find, a size or a count, or stand in a comment.

### Seen red, and the mutation runs

The case file was first run at `25ac1723` with no module, and failed at its import (executed). Each guard was then shown red by `agentic mutate` with one change each, at `dcaa9801`, every mutant run alone in a call of its own under `node scripts/test-in-electron.mjs test/limits.test.ts --bail=1` so that its failing line could be read (executed). All 80 were red, and the batch call over 72 of them at `0d636b99` printed `72 mutants, 72 red, 0 SURVIVED`. 68 failed at an assertion whose lines name the place the guard keeps or lets through. 12 failed at a `TypeError` thrown where the removed guard had stood between the code and a value a case hands it. The values are of eight sorts, several guards standing before the same sort: a call that hands no options, options with no `ms`, a figure's parameter with no default, an undeclared name in a bound, a module's constant in a binding, a namespace import of vitest, a declared function named `timeout`, and an unresolved call. Each such case line was written for its guard, so the `TypeError` is the guard's absence and no other failure.

Two batches at `c6b52ca7` and `0d636b99` found 11 guards that survived. Three could change no result and were removed: the check that a name is an identifier ahead of the lookup of its declaration, the same check ahead of a figure's name, and the check for an unresolved call ahead of the lookup of its slots. Each of the other eight gained a case line, and is among the 80. Before those batches, parts of the lister that the tree does not reach and no case could hold were removed rather than kept unheld: the spread of a wait's options, the reading inside a text array's elements that are no literal, the checks of a case's arguments for an object at its first argument and for a function after its body, and the `node_modules` and extension filters of the tree's read.

One guard no mutant took red: the check in `take` that a function already holds a slot. Without it, the search for helpers never ends. `agentic mutate` with `--timeout 60` printed `timed out after 60s: no verdict` (executed), and the run is the evidence that the guard ends the search.

### What phase 2 needs

Nothing of phase 2 reads the lister. `limits.test.ts` holds 15 lines of strings that read a clock, which the lister lists as `clock`, as H3 asks of a string.

No keep file stands for this phase, and the phase added, changed or removed no line of one.
