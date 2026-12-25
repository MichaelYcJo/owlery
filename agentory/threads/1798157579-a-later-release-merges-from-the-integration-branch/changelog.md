# Changelog: a later release merges from the same branch

Issue #1696: where you answered that Owlery merges a release and tags it, Owlery merged only the first release from a branch such as `release/next`. That merge left a commit on `main` that the branch does not hold, so every later release waited for a merge you had to make by hand.

- **Owlery merges and tags the later releases too.** It goes on where the commits of `main` that the release's branch lacks change nothing, as the merge commits of earlier releases do. The merge then leaves exactly the files the checks ran on.
- **A release stays held where the commits of `main` it lacks changed files**, such as a fix made on `main` or an earlier release squashed into it, even if the release's branch holds the same change. The release's row now names up to three of those files and the two ways on: merge `main` into the release's branch by a merge commit, or merge the pull request on GitHub yourself. If the repository's folder lacks a part of the two branches' history, as a shallow clone can, the row gives the command that brings the rest of the history.

A release that an earlier version left waiting for this reason goes on by itself once the new version runs.
