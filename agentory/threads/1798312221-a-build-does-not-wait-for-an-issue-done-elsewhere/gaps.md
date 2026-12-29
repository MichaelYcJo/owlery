# Closing memo: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

## Not verified

```aicd
unverified: 1
item: The run on the real path of phase 1: in a scratch clone with the person's real gh, a build that names #1248, whose pull request #2058 merged into origin/release/next, starts and holds the base, and one that names #2006, which nothing closes, rests; nothing is written to GitHub. Bound: 25 minutes.
answerer: before the preflight: the orchestrator, by skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path*
state: closed
closure: ran `bash <scratch>/run.sh` at `c785ba0d45e7cdd8d55c3244f48ca703c537b4c4`: exit 0, 7 minutes with the build of the app, of the bound of 25. The build that names #1248 took the base in, with #2058's merge, and started the crafter, a stand-in; the one that names #2006 rested, its branch where it stood. The app read GitHub 6 times and asked for no write. Left unread: a chain at rest that starts again once its issue closes
```

```aicd
unverified: 2
item: The list of calls in apps/desktop/test/screenshots.test.ts, which now expects the read of the two issues the scene's build waits for: no run of the screenshots took it in phase 1.
answerer: before the preflight: the builder of phase 2, whose Verified by cell names pnpm --filter @owlery/desktop run screenshots
state: closed
closure: ran `pnpm --filter @owlery/desktop run screenshots` at `226e496399d151a85341e7665c329b43964c3999`: exit 0, 3 cases passed, the list of calls with the reads of #51 and #52 among them
```

```aicd
unverified: 3
item: The whole suite and the repository-wide lint.
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `716bbe3cf364`, passed
```

```aicd
unverified: 4
item: The line of phase 2 on the real path, inside the run and the bound of row 1: in the inbox of the built app, the work item that names #2006 stands under "Needs you" and its line reads "Build waits for #2006".
answerer: before the preflight: the orchestrator, by skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path*
state: closed
closure: ran `bash <scratch>/run.sh` at `c785ba0d45e7cdd8d55c3244f48ca703c537b4c4`: exit 0, in the same run: the work item that names #2006 stood under "Needs you" and its line read "Build waits for #2006"
```

## Not done

Both are cases the *Decision* column of `frame/design.md` *Cases left out* reads `deferred` for.

- **The daemon has ended while a build waits, #2049.** The daemon ends a minute after the last window, agent and running chain, and a chain at rest on the hold keeps it no longer. The build then starts at the daemon's next start, which reads the hold at once, and not before. A stay for a wait with no end needs the bound and the measurement of memory #2049 asks for.
- **A closing keyword that stands only inside an HTML comment or an indented code block, #2063.** The description of a merged pull request then counts as closing the issue, and the build starts though the issue's work may not be done. `closingIssues` reads it so, and the release's own close reads the same function, so #2063 changes it for both.
