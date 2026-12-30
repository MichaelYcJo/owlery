# Closing memo: 1798580922-the-daemon-cases-hold-under-load

## Not verified

```aicd
unverified: 1
item: The whole suite over phase 1's change
answerer: the broad run: the work's first broad gate, which the orchestrator runs, with the typecheck of the whole tree
state: open
```

```aicd
unverified: 2
item: The time of `apps/desktop/test/tests-reading.test.ts` and of its longest case under a whole gate's load, for #1009
answerer: the broad run: the first broad gate's kept times, which the orchestrator reads, with `uptime` before and after
state: open
```

```aicd
unverified: 3
item: The whole suite over phase 2's change: every test file loads the maps at run time
answerer: the broad run: the work's first broad gate, which the orchestrator runs
state: open
```

## Not done

- A module the suite reaches only through an alias or a plugin that a later change adds to `apps/desktop/vitest.config.mts` is not followed by the listing. `frame/design.md` *Cases left out* defers it with nothing owed, and the first broad gate of each work item runs every file.
- A module a test file reaches only by a form of import that vitest follows and the listing does not, such as `import {} from` or a `file:` address, is not listed. `frame/design.md` *Cases left out* names the forms and defers them with nothing owed.
- A command that ends before any reading found its process keeps no memory. `frame/design.md` *Cases left out* defers it with nothing owed.
