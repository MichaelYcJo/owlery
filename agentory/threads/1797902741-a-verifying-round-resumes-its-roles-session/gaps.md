# Closing memo: 1797902741-a-verifying-round-resumes-its-roles-session

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite of the desktop app, its built-app files among them, the repository-wide lint and the typecheck of the merged tree | the broad run: node scripts/gate.mjs |

## Not done

`apps/desktop/src/daemon/main.ts` gives the adapter Owlery's version, and no case fails where that one argument is left out: the digest would then cover an empty version. A case would have to start the built daemon and derive the digest from the built bundle, and what it would catch is a session of another version read as one of the same rules, whose rules text and definition are the same bytes.
