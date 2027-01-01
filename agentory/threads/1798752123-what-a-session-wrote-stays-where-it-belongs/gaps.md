# Closing memo: 1798752123-what-a-session-wrote-stays-where-it-belongs

## Not verified

```aicd
unverified: 1
item: The whole suite, the lint and the typecheck of the repository at phase 1's tree, among them the built-app files that put a stand-in for git or gh on the PATH
answerer: the broad run: the orchestrator, at the broad gate
state: open
```

## Not done

Phase 1:

- **The cost of each start is measured and not lowered.** Each start of git now also looks up what the folders of `PATH` are. Beside other runs on one Mac, a start for a worktree takes 1.3 ms at the median with 6 folders on `PATH` and 4.5 ms with 47, and one for a main checkout 0.9 ms and 3.5 ms. A kept answer would save part of it, and would be wrong once a folder changes, so none was built.
- **Of the programs on `PATH`, `git` and `gh` alone are read for a link into a worktree.** Another program that git or `gh` starts by its name, such as a filter, a signer or `ssh`, still runs where a link in a folder of `PATH` leads into a worktree. A look at every program there would read thousands of links at each start. A `git` or a `gh` that is a script of the person's and starts a file of a worktree runs that file, and one that is a hard link to a file of a worktree is that file: neither says so by its path.
- **A folder of programs kept in a worktree of a bare repository is left out of `PATH`.** People keep their own settings and programs so, with a folder of their home that leads into that worktree. The repository has no main checkout to read the folder from, so each program there is missing for `git`, for `gh` and in an agent's session. Where the only `gh` stands there, the window names it, says why it does not start and that one outside every worktree does. Where another program stands there, such as `node`, nothing says why it is missing.
- **A folder of `PATH` that is a link to itself ends each start of `git` with `ELOOP`, where a shell passes over it.** Node's own start of a program does this with any `PATH` that holds such a folder, so it was so before this work. A session cannot bring it about, since a folder that leads into its worktree is read from the main checkout.
