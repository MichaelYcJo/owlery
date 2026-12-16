# Questions for the planner: 1797363379-zip-takes-its-folders-permissions (#1324)

The issue left these judgments open, and the tree or a probe answered each. Nobody reopens them here.

- Whether giving the rights back with `chmod -R` changes a mode outside the unpacked folder through a link the zip holds: `frame/design.md` *Grounding*, G5, the row of the symbolic link.
- Whether a zip's entry can take the rights of the folder above the one it unpacks into: `frame/design.md` *Grounding*, G5, the row of the entry `../`.
- Where the text that `reasonOf` passes to the window comes from, which the issue left unjudged: `frame/design.md` *Grounding*, G7, and `frame/plan.md` *Alternatives considered*, the row opening "A reason reads a value".
- Whether an install keeps the library's message once the zip passed the trust check: `frame/plan.md` *Alternatives considered*, the row opening "An install keeps the library's message".

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether a signed app says no text a crafted release chose, on the real path | The issue's third *Done when* line, and S2 and S3 of `frame/design.md`, through the app's own look, download and judgment. No machine of the run can take it: the repository holds no Developer ID certificate, an unsigned build asks GitHub nothing (`docs/architecture.md` *Platforms and their order*), and publishing a release leaves the machine. The run: with a signed Owlery of the release that carries this work installed, publish a later test release whose `latest-mac.yml` names a zip file whose name holds words, and whose zip holds an entry `./` of mode 0444 beside the app. Choose to download. Then read: the dialog's sentence holds none of the file's or the entry's words, and no `owlery-update-*` folder stands in the temporary folder afterwards. Issue #1243, the rehearsal of an update before a release is published, can carry this run. | a person | **Holds**: the row closes. **Does not hold**: the reason or the folder that failed is filed as an issue against `apps/desktop/src/main/update-source.ts` or `apps/desktop/src/main/update-trust.ts`. | The work merges on the `logic` cases of S5, S7 and S8 and the `process` cases of S2, S3 and S6, and the row stands open for the owner's run. | open |
