# Closing memo: 1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten

## Not verified

- nothing
  why: each promise of phase 1 was reached by a run the phase took, as `trail/phases/phase-1.md` records; the broad gate is the orchestrator's, as it is for every work item.

## Not done

**The case's own writes that a stand-in's call reads were left.** `closeGh` of `apps/desktop/test/daemon-release-close.test.ts` gives the case `set`, which writes a file with `writeFileSync` over one a call of the stand-in reads, such as `merged-80` at line 236 while the release's close reads the pull request every 200 ms. Such a write also stands empty for a moment. Its writer is the case and not a stand-in, so it is outside the class of `frame/design.md` *Scope* item 3, and no run measured whether a call reads it in that moment. The reader is the orchestrator, which decides whether it is an issue of its own.

**The members found in the three files of #1477 were named and not fixed**, as `frame/design.md` *Scope* gives them to #1477: in `apps/desktop/test/release-gh.ts`, the call of `make` rewrites `milestones.json` with `>` while a call of `list` may `cat` it; in `apps/desktop/test/github-stand-in.ts`, the stand-in of line 123 writes its note in two writes into a file `noted` reads, whose readers this phase did not read.
