Closes #1107. Where the person gave Owlery a release's merge and its tag in "Open a release", Owlery now merges that release's settle pull request too. Before, the close stopped at the settle's pull request and waited for the person to merge it. Owlery merges it only where its head is still the settle's commit as Owlery's code reads it again. It does not merge a pull request GitHub already reads merged or closed, or one whose base or head moved. Its sentence under the pull request says why where it holds. The close then goes on to the release's pull request at its next read.

Owlery now reads a pull request's base again on GitHub right before it merges a release's pull request or a settle's, as #918 made it do for a work item's. Both merges go through one module, `release-merge.ts`. The sentence of a repository's settings now says Owlery merges no work item's pull request into the branches the person merges, and merges only a release's and its settle's there, where the person gave Owlery the release's merge.

The cases hold it against a bare remote and a stand-in for GitHub. The first real close of a release with a settle on GitHub is left to the person (#1354, `gaps.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
