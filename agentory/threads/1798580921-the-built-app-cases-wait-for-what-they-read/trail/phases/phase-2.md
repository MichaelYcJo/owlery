# Phase 2: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**No wait of today is handed a promise.** A script of the scratch folder read, through the TypeScript checker, the first expression of every call of `BuiltApp#until`, `BuiltApp#reload` and `readKeyboard` under `apps/desktop/test`, with each constant, helper and template it is made of written out. None calls `then`, `fetch`, an `async` function, `import()`, the clipboard or another call of `window.owlery` that answers with a promise, on any branch. The `await`s it holds run in the case, before the expression is sent. The script could not follow six expressions, which were read by hand and hold none either: what the callers hand to `untilActing` of `heavy-decision-view.test.ts`, `fromElsewhere` of `menu-dialogs.test.ts`, `untilSaveAnswers` of `terminal-basics.test.ts`, `pressed` of `screenshots-adoptions.ts` and `says` of `setup-approval-window.test.ts`, and `drawnAs` in `draft-releases-view.test.ts`. The broad gate is the run that shows it, since the script reads text.

**What the new reading does at the edges.** An expression that is a promise on one branch alone fails at the first reading that takes that branch, and not before. An expression that throws ends its wait at that reading with the page's error, as it did. A value is taken for a promise where it has a `then` that is a function. The page's expression opens with the case's own, since the port's error quotes its first 80 characters.

**Choices from the `left to the build` row on the names and the files.** The question of the page is `apps/desktop/test/page-truth.ts`, the clause on the daemon `apps/desktop/test/daemon-ends.ts`, the list of the worktrees `apps/desktop/test/worktrees-listed.ts`, and their cases stand in the test files of the same names and in `apps/desktop/test/built-app-failures.test.ts`.

**H2, where the build says more than the handover states.** The frame gives the clause where the app's daemon is another process than at the app's start. The build reads it from the daemons that ended since the app was spawned, for four reasons, judged against S3 and the rule that the clause has to be true:

- A daemon that was killed leaves no line until the next one starts. `daemon.json` still names it, so the clause gives its id there and says that no line tells yet how it ended. A failure in that moment said nothing otherwise.
- A daemon that wrote its stop and still ends what it holds has not ended, so the clause waits until its process is gone.
- Of several daemons the clause names the last that ended, since the first can be one the case restarted on purpose.
- What the log and `daemon.json` held before the app was spawned counts for nothing, as where a case starts the app again on a folder.

A daemon that an error ended has two lines, its own stop's and the next daemon's. The clause gives its own, which holds the cause `error` and what it held. "Under the case" counts from the app's start, as the clause on the page does, so in a file that shares one app the end can stand under an earlier case, and the line's time tells. A case that ends the daemon on purpose reads the clause too, with the signal in it. The presses and the reload say it as well as the waits and the evaluates.

**F22's list, corrected.** The cases that start an app in their body and had the 60 s of every case are 16, in other files than the frame names: three of `built-app-gh.test.ts`, six of `built-app-user-data.test.ts`, one each of `daemon-restart.test.ts`, `keep-awake.test.ts`, `line-comments-view.test.ts`, `page-scale.test.ts` and `run-folder-hold-app.test.ts`, and two of `role-bundle-app.test.ts`. `built-app-gh` and `line-comments-view` start theirs through a helper. `built-app-stop` and the cases of `unsaved-edit-kept` that start an app had a computed limit already. The list is from a script that follows each case and hook through the helpers it calls. Five hooks that start an app had 60 s too, under the 75 s of a start that runs out and then ends its app, and take `START_STOP_MS`: in `built-app-presses.test.ts`, `page-scale.test.ts` and `slowed-page.test.ts`. The hooks of 120 s and more stand past the sum and are left as numbers.

**The hook that puts the app at rest gives its own limit.** `atRestAfterFailure` answers with the hook and its limit, and each file spreads both into `afterEach`, so a file cannot take the hook without the limit: the type refuses it. The ten presses share one `STATE_MS` for the page to take a key and have 2 s each for what they close, so the limit is 55 s. The full sum of ten such waits would have been over five minutes, which a page that hangs would cost after each failed case.

**The polls of git's worktrees in `menu-dialogs.test.ts` did fail for the reading, and in two ways.** One worktree was added and removed 600 times under git 2.54 while `git worktree list --porcelain` ran 2,740 times beside it. Six lists failed with `fatal: Invalid path '<repo>/.git/worktrees': No such file or directory`, the moment the last worktree goes. Three failed with `fatal: failed to read .git/worktrees/w/commondir: Undefined error: 0`, the moment `git worktree add` has made the file and not written it, which the polls that wait for the worktree to be listed can meet. Both are read as "not yet", by git's whole sentence, and every other failure is thrown.

**The new cases, seen red against the code before the change:**

```
agentic red --from 2be3e5100 --timeout 3000 --tests "node scripts/test-in-electron.mjs test/built-app-failures.test.ts" test/built-app.ts test/page-documents.ts test/keyboard-trail.ts
agentic red: red (exit 1 with the paths as 2be3e5100 holds them, exit 0 at HEAD d5949bf26; 0 of 3 paths did not stand at 2be3e5100, and 0 files of HEAD's were taken out; 9.2s)
```

**The units the phase adds, each broken alone.** In `daemon-ends.ts`: the log's start, the daemon that had ended before, the process that still runs, the daemon `daemon.json` still names, the stop's own line, the last of several and the stop's form.

```
agentic mutate test/daemon-ends.ts --replace 'subarray(this.from)' 'subarray(0)' --replace 'pid !== this.endedBefore && !this.alive(pid)' '!this.alive(pid)' --replace 'pid !== this.endedBefore && !this.alive(pid)' 'pid !== this.endedBefore' --replace 'named !== undefined && ended(named) ? named : said.at(-1)?.pid' 'said.at(-1)?.pid' --replace '(of.find(({ own }) => own) ?? of.at(-1))?.line' 'of.at(-1)?.line' --replace 'said.at(-1)?.pid' 'said.at(0)?.pid' --replace '(?:(\d+) stopped at |' '(?:(\d+) never at |' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-ends.test.ts" --out <scratch>/mut-ends
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

In `page-truth.ts`, the page's word for a promise and the failure at it:

```
agentic mutate test/page-truth.ts --replace '? "promise" : Boolean(given)' '? Boolean(given) : Boolean(given)' --replace 'if (truth === "promise") throw' 'if (false) throw' --tests "node scripts/test-in-electron.mjs --bail 1 test/page-truth.test.ts" --out <scratch>/mut-truth
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.7s)
```

In `worktrees-listed.ts`, the two sentences of git and the throw of every other failure:

```
agentic mutate test/worktrees-listed.ts --timeout 3000 --replace 'MEANWHILE.some((words) => words.test(error.message))' 'false' --replace 'if (error instanceof Error && MEANWHILE' 'if (true || MEANWHILE' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktrees-listed.test.ts" --out <scratch>/mut-wt
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.0s)
```

**The seams, broken at `d3252e810` under `apps/desktop/test/built-app-failures.test.ts`.** In `built-app.ts`: the clause in `BuiltApp#evaluate`, in `until`, `reload`, `click`, `press`, `key` and `type`, and the question of the promise in `until`. In `page-documents.ts` and `keyboard-trail.ts`: that question in `PageDocuments#reload` and in `readKeyboard`.

```
agentic mutate test/built-app.ts --timeout 3000 --replace '(await this.documents.loadedAnew()) + this.daemons.clause();' 'await this.documents.loadedAnew();' --replace 'await this.sayingEnd(until(' 'await (until(' --replace 'held(await this.evaluate<Truth>(truthOf(expression)), what, expression)' '(await this.evaluate(`Boolean(${expression})`))' --replace 'this.sayingEnd(this.documents.reload(' '(this.documents.reload(' --replace 'this.sayingEnd(pressElement(' '(pressElement(' --replace 'this.sayingEnd(holdPress(' '(holdPress(' --replace 'this.sayingEnd(pressKey(' '(pressKey(' --replace 'this.sayingEnd(typeText(' '(typeText(' --tests "node scripts/test-in-electron.mjs --bail 1 test/built-app-failures.test.ts" --out <scratch>/mut-app
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (40.5s)
```

```
agentic mutate test/page-documents.ts --timeout 3000 --replace 'return held(await this.page.evaluate<Truth>(arrived), what, shown) ? true' 'return (await this.page.evaluate<Truth>(arrived)) ? true' --tests "node scripts/test-in-electron.mjs --bail 1 test/built-app-failures.test.ts" --out <scratch>/mut-docs
red: the cases failed against the mutation (exit 1) (7.5s)
```

```
agentic mutate test/keyboard-trail.ts --timeout 3000 --replace 'if (held(await app.evaluate<Truth>(truthOf(has)), `the keyboard ${what}`, has)) return;' 'if (await app.evaluate(`Boolean(${has})`)) return;' --tests "node scripts/test-in-electron.mjs --bail 1 test/built-app-failures.test.ts" --out <scratch>/mut-kt
red: the cases failed against the mutation (exit 1) (7.5s)
```

**The new app cases with the daemon 2 s late**, once before its line in the log and once between that line and `daemon.json`. A case that waits for what it reads passes both, so `SURVIVED` is the verdict asked for here:

```
agentic mutate src/daemon/main.ts --timeout 110 --replace '  const standing = readDiscovery(runDir);' '  await new Promise((resolve) => setTimeout(resolve, 2000)); const standing = readDiscovery(runDir);' --replace '  writeDiscovery(runDir, { port' '  await new Promise((resolve) => setTimeout(resolve, 2000)); writeDiscovery(runDir, { port' --tests "node scripts/test-in-electron.mjs test/built-app-failures.test.ts" --out <scratch>/late
agentic mutate: 2 mutants, 0 red, 2 SURVIVED, 0 with no verdict (48.8s)
```

`<scratch>` is the phase's scratch folder outside the repository.

**The suites run**, in `apps/desktop` through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, at `d3252e810`: `built-app-stop`, `built-app-user-data`, `daemon-restart`, `keep-awake`, `page-scale`, `role-bundle-app`, `run-folder-hold-app`, `unsaved-edit-kept`, `kept-findings-view`, `built-app-gh`, `line-comments-view`, `built-app-presses`, `slowed-page`, `built-app-failures`, `menu-dialogs`, `terminal-basics`, `work-item-form`, `running-case`, `single-instance-app`, `built-app-navigation` and `worktrees-listed`, `Tests  174 passed (174)`, and the same files with `OWLERY_TEST_SLOW=1`, `Tests  174 passed (174)`. At `d5949bf26` the files `page-documents`, `limits`, `citations`, `built-app`, `file-sizes` and `layers`, with the three of the new modules, exit 0. At `87339e978`, which changes comments, the new files with `built-app-user-data`, `citations` and `file-sizes`, `Tests  57 passed (57)`.

Cases that drive another program:

- `apps/desktop/test/built-app-failures.test.ts` "fails a wait, a reload and a read of the keyboard whose expression is a promise": each call at lines 33 to 36 stands on the loaded page alone, shown reached by the start's wait for it at line 17 and, after the reload at line 35, by that call's own wait for the new document; the reload at line 38 waits for the daemon's state in the page it loads
- `apps/desktop/test/built-app-failures.test.ts` "says nothing of the daemon while the daemon the app started runs": the read of the daemon's id at line 45 stands on `daemon.json` written, shown reached by the wait for the status line at line 42; the failed wait at line 50 stands on the killed process gone, shown reached by the wait at line 49; the failed calls at lines 54 to 61 stand on the next daemon's line in the log and on the page loaded anew, shown reached by the waits for that daemon's `daemon.json`, which it writes after the line, at line 51 and for the status line at line 52
- `apps/desktop/test/menu-dialogs.test.ts` "keeps a worktree ready from a repository's settings": each press of the box at lines 222, 235 and 250 stands on the dialog that shows the state, shown reached by the waits at lines 220, 232 and 247; each turn-off at lines 235 and 250 stands on the worktree listed, shown reached by the waits at lines 234 and 249; the reads after a Save stand on the dialog closed, shown reached by the wait of `dialogClosed`; the removals are read by the waits at lines 238 and 253
- `apps/desktop/test/menu-dialogs.test.ts` "sets a setup of the person's own and turns keeping on in one Save": the turn-off at lines 284 to 286 stands on the setup kept and the worktree listed, shown reached by the waits at lines 282 and 283; the removal is read by the wait at line 288
- `apps/desktop/test/line-comments-view.test.ts` "shows the same pending comments in the same order after a quit and a start of the app": the read of the kept files at line 391 stands on the three comments the case before it left, shown reached by that case's wait for their count; the reads at lines 397 to 401 stand on the tab drawn, shown reached by the waits at lines 397, 398 and 400; the read of git at line 407 stands on the daemon's answer to the send, shown reached by the waits at lines 405 and 406
- `apps/desktop/test/built-app-user-data.test.ts` "removes the folder of a random name it made at the stop of a run that a signal ends": the stop at line 109 stands on the daemon's process, shown reached by the wait at line 108; the reads at lines 111 and 112 stand on the stop's return
- `apps/desktop/test/work-item-form.test.ts` "is left at rest by the hook after a case that failed with the Issue field's list open": the hook at line 648 stands on the list open, shown reached by the wait at line 646; the read at line 649 stands on the hook's own waits for what each press closed; the press at line 651 stands on the form open, shown reached by the waits of `openForm`
- `apps/desktop/test/kept-findings-view.test.ts` "are counted, listed, copied and marked as the person needs them": its changed line is a comment; the read of the clipboard at line 130 waits for the copied issue, and each other read stands on the wait before it
- none in `apps/desktop/test/daemon-ends.test.ts`, `apps/desktop/test/page-truth.test.ts`: a run folder the case writes and expressions run in the case's process; `apps/desktop/test/worktrees-listed.test.ts`: git run to its end in the case's thread; each other test file the phase changed: the limit of a group or a hook, or an import, and no case's line
