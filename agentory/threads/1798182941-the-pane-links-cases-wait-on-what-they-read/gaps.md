# Closing memo: 1798182941-the-pane-links-cases-wait-on-what-they-read

## Not verified

```aicd
unverified: 1
item: the two cases of #879 in apps/desktop/test/pane-links.test.ts, "makes a path a pane printed a link only where a file or a folder stands at it…" and "shows a path's file in Finder at a click with the Command and the Shift keys held…", pass in ten runs in turn of the hosted app job of check
answerer: before the preflight: the orchestrator, by skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path*: a draft pull request into main from this branch, whose app job is run ten times in turn, 240 minutes at most (frame/plan.md, phase 1)
state: closed
closure: ran `gh run rerun 51762969430` at `069c2c935`: the job `app`, again and again on 2026-12-25, within the bound. The file `pane-links.test.ts` passed whole in the four attempts a runner took (4, 5, 7 and 10), and the tenth failed in another file, `update-app.test.ts`. GitHub gave three attempts no runner. Ten in turn were not reached, so #879 stays open and counts on in the hosted runs after the merge
```

```aicd
unverified: 2
item: the full suite, the repository-wide lint and the typecheck at the work item's head
answerer: the broad run: the orchestrator
state: closed
closure: recorded in `trail/gate.md`: the broad gate passed at `947d0e8b2`, and the file names each test file a plain run skips
```

## Not done

nothing
