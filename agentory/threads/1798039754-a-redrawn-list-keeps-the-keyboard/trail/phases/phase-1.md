# Phase 1: 1798039754-a-redrawn-list-keeps-the-keyboard

## What this phase found

**The holder that counts is the element the check read, and no other.** K12 and K13 of `frame/design.md` count a press on "an element holding the one named" where the check read a holder. The build counts only the very element the check read at the point (`apps/desktop/test/built-app-presses.ts#standingExpression`), because a press that slides from that holder to the ground around it is as much beside its target as one that slides off a field. A holder the page draws anew between the check and the press makes the press a miss, and it is sent again. A press counted as a miss is kept from the page whole, so no press reaches the page twice.

**No built-app file but the harness's own presses through a holder.** A run of the built-app files with an uncommitted line in `pressElement` and `holdPress`, which noted each check that read a holder, noted only `#inert` of `apps/desktop/test/built-app-presses.test.ts`. The files a plain run of the script skips, such as the screenshots, are not in that reading. The run was `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, and it passed with 64 files and 12 skipped.

**The rule's text stands in both editions of `docs/testing.md` *Waits* now**, and not at the settle, as this repository writes a rule in the phase that makes it true. Its sentence names the very element the check read, so it differs from the text in `## Rule changes`.

K12 was seen red against the harness before the change:

```
agentic red --from 181d537df --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t K12'" apps/desktop/test/built-app-presses.ts
agentic red: red (exit 1 with the paths as 181d537df holds them, exit 0 at HEAD 0cbdb1f9d; 0 of 1 paths did not stand at 181d537df, and 0 files of HEAD's were taken out; 4.9s)
```

The first mutant counts no holder, and K13 and K12 fail. The second counts any holder once the check read one, and K12 fails:

```
agentic mutate apps/desktop/test/built-app-presses.ts --replace "(aimed(on) || on === holder)" "aimed(on)" --replace "(aimed(on) || on === holder)" "(aimed(on) || (holder !== null && on.contains(element)))" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t K1[23]'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.5s)
```
