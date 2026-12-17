# Phase 1: 1797520364-test-probe-for-1388-s-run-on-the-real-pa

## What this phase found

The frame held as written: the build met no departure from it and no gap in it. The commands of S1, S2 and S3 of `frame/design.md` ran at `3a378041eb4278e16842cfb630409846dcdf21f5`, each shown with the last line it printed:

```
tail -n 1 docs/name.md
This line is a probe for #1388 and is never merged.
```

```
git diff --numstat 3bed740131a11ee76d4b6d8831aaee3f07be6935 HEAD -- . ':(exclude)agentory/threads/'
1	0	docs/name.md
```

```
grep -c 'is a probe for #1388' docs/name.md
1
```

The search of S3 can fail: over the same file at the commit the framer read, it prints `0`.

```
git show 3bed740131a11ee76d4b6d8831aaee3f07be6935:docs/name.md | grep -c 'is a probe for #1388'
0
```

No build of this phase was interrupted, so S3's command shows that the line stands once and not that a second build ran.

No test file was run. `node apps/desktop/scripts/tests-reading.mjs docs/name.md` names none, and the plan owes no new case. The documents' check, which the broad gate runs too, passed at the same commit:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```
