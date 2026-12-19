# Phase 1: 1797704554-a-person-publishes-a-draft-release-from-the-window

## What this phase found

**The frame holds as written, read against `frame/design.md` and `frame/plan.md` at `ba32a3edf`.** The plan's *Judgments of the run* holds no correction row. `agentory/follow-up.md` does not stand in the tree, so no row of it waits on this work.

**Gap of the frame: H4 hands `gh` the note on its standard input, and `apps/desktop/src/daemon/github.ts#runProcess` closed every process's standard input.** The build gave `runProcess` an option `input`: with it the process reads that text on a pipe that then ends, and without it the standard input stays closed as before. The choice keeps H4's call as the frame states it (`--notes-file -`), where a file of the note would have changed the call's arguments, which the stand-ins match. The proofer of the round that reads phase 1 reads it; it is a seam, broken below.

**Where the subject is built.** *Scope* item 5 says the subject is "built once by the builder of its group in `daemon-parts.ts`". `daemon-parts.ts` holds the record of the parts and the builders stand in `daemon-wiring-*.ts`, as that file's head comment says. The build names the part `publishDraft` in `daemon-parts.ts#DaemonParts` and builds it in `daemon-wiring-work-items.ts#wireWorkItems`, beside the drafts' subject, whose `readNow` it calls. This is the frame's sentence as `daemon-parts.ts` reads it, and no departure.

**What the drafts' read gives the press (*Scope* item 3).** The frame names the fields and leaves their form open. `draft-releases.ts#ReadDrafts` gains `nameWithOwner`, the repository's `<owner>/<name>` or null, and `releases`, one `ReleaseMark` (`tag`, `draft`, `prerelease`) for each node of the answer that holds a tag, in the answer's order, a draft's only where the permission pushes. The `drafts` it gives stay as they were. An answer without the new fields reads as no name and no prerelease, so the screenshot run's stand-in `apps/desktop/test/fixtures/sample-gh/gh`, which prints neither, still reads. Phase 3 adds `isLatest` and the asset to the same read, and `ReleaseMark` is where they fit. Judged against `docs/architecture.md` *Overall layout* (the read stays one subject).

**The sentences of the presses, which phase 2's dialog shows as they stand.** Each refusal is one sentence with a full stop, and each ends with what the press does not do: "composes no note" for H1, "publishes nothing" for H2. They are: `Owlery keeps no repository <id>, so it …`; `Your permission on <owner>/<name> is <permission>, which does not push, so GitHub shows you no draft and Owlery …`; `GitHub holds no release of the tag <tag> among the newest 100 releases of <owner>/<name> now, so it was deleted or is older than those, and Owlery …`; `The release <tag> of <owner>/<name> is published already, so Owlery …`. A `gh` that stands nowhere, is not logged in or fails gives the sentence the drafts' read or `daemon-pull-request.ts#PullRequestSubject.githubCli` gives, with a full stop and its first letter in capitals, except where it opens with `gh` or `git`, which stays as the command is spelled. GitHub's refusal of the publish gives the first line `gh` printed, as H2 states, and a call that timed out, did not start or was ended by a signal gives `runProcess`'s sentence of it. The `unread` sentences end with a full stop too. Judged against H1 and H2 of `frame/design.md` *Data & interfaces*.

**The remote a missing tag is fetched from.** The build reads each remote's URL with `git config --get-regexp '^remote\..*\.url$'`, which gives the URL as the configuration holds it, before any `insteadOf`, and takes the first remote whose URL names `nameWithOwner`, compared without regard to case. It reads `https://github.com/<owner>/<name>` with or without a user, a `.git` or a `/` at its end, `git@github.com:<owner>/<name>` and `ssh://git@github.com/<owner>/<name>` (`daemon-publish-draft.ts#gitHubRepositoryOf`). The fetch is `git fetch --no-tags --no-write-fetch-head --no-recurse-submodules <remote> refs/tags/<tag>:refs/tags/<tag>`, with no `+`, so it moves no tag the clone holds. Where the tag stays missing, the answer's `since` is null and `note` empty, since no range was read. Judged against *Scope* item 5 and the scenario *The tag is missing*.

**One press at a time covers both messages.** The presses of one repository, H1 and H2 alike, run in one queue, so a note's fetch and a publish of the same repository never run at once. The frame says "the presses of one repository"; the build read both messages as presses.

**The box for a prerelease.** The daemon passes the box as H2 carries it. H1 answers `latest` false for a prerelease draft, and *Scope* item 8 has the window disable the box there, so a window of this work never sends it ticked for one.

**The window of this phase.** `apps/desktop/src/renderer/renderer.ts` holds a handler for each kind of message the daemon sends, and its typecheck refuses a kind with none. The build gave `releaseNoteComposed` and `draftReleasePublished` a handler that lets the message go, since no window of this phase sends H1 or H2. Phase 2's builder replaces both with the dialog's.

**What phase 2's builder needs from the test helpers.** `apps/desktop/test/github-stand-in.ts` answers `release edit`, keeps the last publish's standard input (`notes()`), and holds a call whose answer has `wait` until the case calls `go(call)`. `draftsText` takes the repository's `nameWithOwner` as a third argument.

**The run on the real path of *The note*, executed.** The build was bundled into a scratch folder with `node build.mjs <scratch>/build` and the daemon started there in the background, as `NODE_PATH=<root>/apps/desktop/node_modules OWLERY_RUN_DIR=<scratch>/run OWLERY_WORKTREES=<scratch>/worktrees OWLERY_BACKGROUND=1 ELECTRON_RUN_AS_NODE=1 <the app's Electron> <scratch>/build/daemon.js`, `<scratch>` being the phase's scratch folder outside the repository. The daemon needs `NODE_PATH` there because the bundle loads `node-pty` from the app's modules. It ran with the person's `gh`, found on the login shell's `PATH`. The clone was `git clone --no-local` of this worktree at `e0842d5ac` with its remote `origin` set to `https://github.com/MichaelYcJo/owlery.git`. A client added the clone and sent H1 for `v0.11.0`, and no H2. The answer was a `releaseNoteComposed` with `since` `v0.10.4`, `fragments` 10, `unread` null, `latest` true and `prerelease` false, and its note held ten blocks under `#1591`, `#1595`, `#1597`, `#1598`, `#1599`, `#1600`, `#1602`, `#1604`, `#1606` and `#1610`, the ten fragments of G1. With the tag deleted from the clone, a second H1 fetched it from GitHub, the clone then held one tag more, `v0.11.0` at `8cf2f2bcc`, the commit this repository's tag names, and the note was the same text. After both, `gh release view v0.11.0 --json isDraft,tagName` printed `{"isDraft":true,"tagName":"v0.11.0"}`. The publish's run on the real path stays the person's, `frame/questions.md` Q1.

**The cases were shown red with `agentic mutate`, each unit this phase adds broken one change at a time.** The note's composition (`release-note.ts`): full history, the order, the newest commit's text, the adding commit, the heading, the number line, the trimmed end, the range's first tag, the test for a fragment that is no text, the blocks' separator and the filter of a fragment's path.

```
agentic mutate apps/desktop/src/daemon/release-note.ts --replace '"log", "--full-history", ' '"log", ' --replace '"--reverse", ' '' --replace 'if (known !== undefined) known.newest = commit;' 'if (known !== undefined) known.newest = known.newest;' --replace 'else if (status === "A") added.set' 'else if (status !== "X") added.set' --replace '`## ${title.charAt(0).toUpperCase()}${title.slice(1)}`' '`## ${title}`' --replace ': `#${number}\n${body}`;' ': body;' --replace 'text.trimEnd().split' 'text.split' --replace '`${commit}^`])' 'commit])' --replace 'if (text === null || text.includes("\0"))' 'if (text === null)' --replace 'note: blocks.join("\n\n")' 'note: blocks.join("\n")' --replace 'if (!FRAGMENT.test(path)) continue;' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-note.test.ts" --cwd apps/desktop --out <scratch>/mut-release-note
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (99.4s)
```

The box's default (`release-latest.ts`): the prerelease draft, a draft tag of no version, a published prerelease, a draft among the releases, the comparison's direction, the comparison itself and the optional `v`.

```
agentic mutate apps/desktop/src/daemon/release-latest.ts --replace 'if (prerelease) return false;' '' --replace 'if (draft === null) return true;' 'if (draft === null) return false;' --replace 'if (release.draft || release.prerelease) return false;' 'if (release.draft) return false;' --replace 'if (release.draft || release.prerelease) return false;' 'if (release.prerelease) return false;' --replace 'if (left !== right) return left > right;' 'if (left !== right) return left < right;' --replace 'return version !== null && above(version, draft);' 'return version !== null;' --replace '/^v?([0-9]+)' '/^v([0-9]+)' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-latest.test.ts" --cwd apps/desktop --out <scratch>/mut-release-latest
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.9s)
```

The read's new fields (`draft-releases.ts`), in `apps/desktop/test/draft-releases.test.ts`'s case opening "gives the repository's owner and name": the drafts' marks where the permission does not push, the prerelease mark, the two fields of the query and the name.

```
agentic mutate apps/desktop/src/daemon/draft-releases.ts --replace '.filter((mark) => pushes || !mark.draft)' '' --replace 'prerelease: node.isPrerelease === true' 'prerelease: false' --replace '{ nameWithOwner viewerPermission' '{ viewerPermission' --replace 'isDraft isPrerelease url' 'isDraft url' --replace 'const nameWithOwner = typeof repository.nameWithOwner === "string" ? repository.nameWithOwner : null;' 'const nameWithOwner = null;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases.test.ts" --cwd apps/desktop --out <scratch>/mut-draft-releases
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (22.3s)
```

The press (`daemon-publish-draft.ts`): the box's flag, the note on standard input, the read of the drafts at once, the refusal of a published release, of a permission that does not push and of a missing release, the queue of a repository's presses, the close's end of `gh` (red at the case's limit of 60 s, a hang), the fetch of one tag alone, the remote's case, GitHub's first line, and a sentence that opens with `gh`.

```
agentic mutate apps/desktop/src/daemon/daemon-publish-draft.ts --replace 'latest ? "--latest" : "--latest=false"' '"--latest"' --replace 'ended: cli.ended, input: note' 'ended: cli.ended, input: ""' --replace '      this.uses.readDraftsNow(repositoryId);' '' --replace 'if (!release.draft) throw new Refused(' 'if (false) throw new Refused(' --replace 'if (read.permission === null || !PUSH_PERMISSIONS.includes(read.permission)) throw' 'if (false) throw' --replace 'const before = this.lastPress.get(repositoryId) ?? Promise.resolve();' 'const before = Promise.resolve();' --replace 'ended: cli.ended, input: note' 'input: note' --replace '`${ref}:${ref}`' '"refs/tags/*:refs/tags/*"' --replace 'gitHubRepositoryOf(url)?.toLowerCase() === wanted' 'gitHubRepositoryOf(url) === nameWithOwner' --replace ' || said === undefined ? sentence(why) : said);' ' || true ? sentence(why) : said);' --replace '/^(?:gh|git)\b/u.test(said) ? said : ' '' --replace 'if (release === undefined) throw' 'if (release === undefined && false) throw' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts" --cwd apps/desktop --out <scratch>/mut-publish --timeout 400
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (216.7s)
```

**Each seam the change touches was broken once, under `apps/desktop/test/daemon-publish-draft.test.ts`, and a case failed on each.** Each call holds one mutant, so the line quoted is the verdict it printed first, before the cases' output. `github.ts#runProcess`'s write of the input failed the cases opening "publishes with gh release edit" and "publishes with --latest=false":

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'child.stdin.end(options.input);' 'child.stdin.end();' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts" --cwd apps/desktop --out <scratch>/seam-github --timeout 400
red: the cases failed against the mutation (exit 1) (25.1s)
```

`daemon-drafts.ts#DraftsSubject.readNow`'s queued read failed the case opening "publishes with gh release edit", whose row did not go. The command was typed with a new line in each quoted text where `\n` stands below:

```
agentic mutate apps/desktop/src/daemon/daemon-drafts.ts --replace '    return this.queue(id);\n  }\n\n  /** Forgets' '    return Promise.resolve();\n  }\n\n  /** Forgets' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts" --cwd apps/desktop --out <scratch>/seam-daemon-drafts --timeout 400
red: the cases failed against the mutation (exit 1) (51.1s)
```

`daemon-handlers.ts#handlerTable`'s route of `composeReleaseNote` failed the cases opening "reads the releases again", "answers the box unticked" and "fetches the tag":

```
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --replace 'composeReleaseNote: (socket, message) => publishDraft.composeReleaseNote(socket, message),' 'composeReleaseNote: () => undefined,' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts" --cwd apps/desktop --out <scratch>/seam-daemon-handlers --timeout 400
red: the cases failed against the mutation (exit 1) (194.8s)
```

`daemon.ts#Daemon.close`'s call of the press's close failed the case opening "ends the publish's gh at the daemon's close":

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'const publishing = this.parts.publishDraft.close();' 'const publishing = Promise.resolve();' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts" --cwd apps/desktop --out <scratch>/seam-daemon --timeout 400
red: the cases failed against the mutation (exit 1) (27.4s)
```

`daemon-wiring-work-items.ts#wireWorkItems`'s arrow to the drafts' read failed the case opening "publishes with gh release edit":

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts --replace 'readDraftsNow: (repositoryId) => void parts.drafts.readNow(repositoryId)' 'readDraftsNow: () => undefined' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts" --cwd apps/desktop --out <scratch>/seam-daemon-wiring-work-items --timeout 400
red: the cases failed against the mutation (exit 1) (46.8s)
```

**The suites of the phase boundary, executed at `e0842d5ac`.** `pnpm run typecheck` in `apps/desktop` exited 0. `node apps/desktop/scripts/tests-reading.mjs` over the twenty paths `git diff --name-only origin/release/v0.12.0 HEAD -- apps` printed listed 251 test files: 186 of the layers before the built app, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts` among them, and 65 built-app files. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 186 files>` in `apps/desktop` ended `Test Files  186 passed (186)`. `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-note.test.ts test/draft-releases.test.ts test/daemon-publish-draft.test.ts` ended `Test Files  3 passed (3)`. `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` ended `Test Files  1 failed | 57 passed | 7 skipped (65)`, the one file `apps/desktop/test/file-edit.test.ts`. Its first failed case was the one opening "waits with "Save" while its save is on its way", with `AssertionError: expected 'one\r\ntwo\r\nthree\r\n' to be 'one 1\r\ntwo\r\nthree\r\n'`, and ten later cases failed behind a dialog that case left open. The file was run again three times with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts`. At HEAD alone it failed 7 of 18 cases, its first failure another case, the one opening "keeps an unsaved text, with the mark on the tab "Files"", with `Error: the window never showed the stage with the pane in front`. At the base `3ae66377c`, its code put in place under a scratch index as contract rule 22 states, it passed 18 of 18. At HEAD once more it passed 18 of 18. The two failures failed at different cases, and the phase changes no code the file's cases press: the Files tab, its save and its panes. The file reads the phase's change only through the window's bundle. So the build reads it as failing in some runs at HEAD under the machine's load, and does not chase it; the orchestrator's broad gate runs it again.
