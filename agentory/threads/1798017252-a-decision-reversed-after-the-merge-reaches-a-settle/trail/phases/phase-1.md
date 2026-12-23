# Phase 1: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

## What this phase found

The frame held against the tree. What follows is what a reader acts on beyond the plan's cells.

**Gaps of the frame, filled.**

- The temporary repository hides more than the checkout's other remotes (`apps/desktop/src/daemon/origin-repository.ts`, `alone`). Its `git` and `gh` run without the person's global and system git configuration, without `GIT_*` variables and without `GH_REPO`, since each can name a remote or a repository that would answer for `origin`. Judged against `frame/design.md` S19 and `docs/architecture.md` *Records are committed to the repository*. Read by a person whose `gh` needs a `GIT_*` variable or a global `url.insteadOf` inside that read; `git remote get-url` in the checkout has applied `insteadOf` before. That `GIT_CONFIG_NOSYSTEM` keeps the system configuration out rests on git, and no case holds it: unverified, answered by the proofer's reading.
- The daemon's close does not wait for a draft's read, so the repository is removed by a listener on the close's signal, besides the read's own `finally`. `frame/plan.md` *Alternatives considered* leaves an empty repository to a killed daemon alone.
- A check of the exit of `git init` and `git remote add` blocks the draft, since a folder that is no repository leaves `git` to find one above it.

**Departures.**

- `docs/architecture.md` *Records are committed to the repository*, in each edition, holds one sentence after the `to:` text of the `## Rule changes` item on a carry that waited: a carry to a number that wrote the decision between the two has the third told what the checkout says (S16). Without it the rule read as wider than the code.
- The comment on `mayStand` in `apps/desktop/src/shared/protocol-carry.ts` is rewritten: a carry to a number that waited is told nothing of the first, so the old sentence was wider than the code after the change too.

**For phase 2.** `CarrySubject.carry` reads `own.refused` before anything of the checkout or of `gh`, and a check a worktree's carry adds goes after that line. `CarrySubject.goesTo` takes the folder of the checkout, and a worktree's folder can be given to it (`frame/grounding.md` G6). `daemon-carry.ts`'s `takeBack` clears the refusal after a written decision.

**seen red.** The cases of S13 and S14 in `apps/desktop/test/daemon-carry.test.ts` failed on the order of the reads as it stood, before `daemon-carry.ts` was changed, run in `apps/desktop`:

```
node scripts/test-in-electron.mjs test/daemon-carry.test.ts
      Tests  2 failed | 17 passed (19)
```

The case of S15 in `apps/desktop/test/carry-dialog.test.ts` was seen red:

```
agentic red --from 717c54256 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/carry-dialog.test.ts'" apps/desktop/src/daemon/daemon-carry.ts
agentic red: red (exit 1 with the paths as 717c54256 holds them, exit 0 at HEAD 44988c402; 0 of 1 paths did not stand at 717c54256, and 0 files of HEAD's were taken out; 103.0s)
```

**Mutation claims**, run in `apps/desktop`, `<scratch>` being the phase's scratch directory. The seam broken is the call from `daemon-carry.ts` to `origin-repository.ts#originRepository`, by the mutants of the unit's own reads. Mutants of the early read of the refusal, of its exemption for a given number and of `takeBack`:

```
agentic mutate src/daemon/daemon-carry.ts --replace 'if (!("issue" in to) && own.refused !== null) throw own.refused;' '' --replace 'if (!("issue" in to) && own.refused !== null) throw own.refused;' 'if (own.refused !== null) throw own.refused;' --replace '      this.takeBack(own);' '' --tests "node scripts/test-in-electron.mjs test/daemon-carry.test.ts --bail=0" --out <scratch>/m-carry
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (130.4s)
```

Mutants of the temporary repository and of what it hides. The survivor is the check of git's exit, which the next claim holds:

```
agentic mutate src/daemon/origin-repository.ts --replace 'overSsh(address) ? await viewedAlone' 'false ? await viewedAlone' --replace 'GIT_CONFIG_GLOBAL: devNull, ' '' --replace '!name.startsWith("GIT_") && ' '' --replace ' && name !== "GH_REPO"' '' --replace 'cli.ended?.addEventListener("abort", remove, { once: true });' '' --replace '    cli.ended?.removeEventListener("abort", remove);
    remove();' '    cli.ended?.removeEventListener("abort", remove);' --replace 'if (why !== null) throw new Error(why);' '' --replace '!address.includes("://") && ' '' --tests "node scripts/test-in-electron.mjs test/origin-repository.test.ts test/daemon-carry.test.ts --bail=0" --out <scratch>/m-origin
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (145.4s)
```

After the case "blocks the draft with git's words, and runs no gh" in `apps/desktop/test/origin-repository.test.ts` was added:

```
agentic mutate src/daemon/origin-repository.ts --replace 'if (why !== null) throw new Error(why);' '' --tests "node scripts/test-in-electron.mjs test/origin-repository.test.ts" --out <scratch>/m-git
red: the cases failed against the mutation (exit 1) (10.5s)
```

**The real run for #1857.** A daemon built from this branch ran as its own process with the machine's `gh` 2.92.0, a login shell whose `PATH` holds first an `ssh` that runs `/usr/bin/ssh -F <config>`, `GH_REPO` naming another repository, and a temporary checkout with `origin` at `git@work:cli/cli.git`. `draftCarry` answered `https://github.com/cli/cli` for that address and for `ssh://git@work/cli/cli.git`, and for `git@nowhere:cli/cli.git` beside an `upstream` that resolves answered the refusal holding the address and `gh`'s words. No temporary repository was left after any of the three, and nothing was written to GitHub.

**The set run.** The test files `tests-reading.mjs` prints for the phase's changed paths, run in `apps/desktop` as `node scripts/test-in-electron.mjs <the files>`: 329 files passed and 14 were skipped, 3832 cases passed and 27 skipped, exit 0. The run started at `44988c402`, and the comments and the two document sentences of `a03dc64a6` were written while it ran.
