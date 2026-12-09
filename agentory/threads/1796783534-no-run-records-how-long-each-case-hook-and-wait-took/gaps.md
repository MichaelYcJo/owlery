# Closing memo: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

## Not verified

- nothing
  why: Phase 1's *Verified by* cell gives every run to the builder, and each ran on the real path as `trail/phases/phase-1.md` names it.

## Not done

Phase 1 left four sets of places out of the lister, each because H3 of `frame/design.md` names no kind for it, and a new kind is the framer's to fold:

- Each call of `pause` of `apps/desktop/test/waits.ts`, 220 of them in G6's probe at `a514c1d1`. A pause's span reaches the one `setTimeout` inside `pause`, which the lister lists once as `timer`, and no caller's span is listed.
- A `timeout` a helper hands on to a call of `node:child_process`, as `gate` of `apps/desktop/test/gate-reruns.test.ts` hands its parameter `timeout = 60_000`. The lister lists the option at the call, here the shorthand `timeout`, and follows no helper for `process` as it does for `wait`.
- A timer written in a string that a case hands the built app's page, such as `setTimeout` in the evaluated scripts of `apps/desktop/test/built-app-presses.test.ts`. `timer` is a call in code, and `clock` alone reads strings.
- An option whose name ends in `Ms` that a case hands the daemon, such as `commitPollMs: 20`, which sets the daemon's own timers. No kind of H3 is a property of an options object.
