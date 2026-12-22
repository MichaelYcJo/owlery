# Closing memo: 1797897092-the-records-and-the-bundle-name-the-method-aicd

## Not verified

| Item | Who must answer |
|---|---|
| closed S3 and issue #1632's Done when item: role:run:crafter reads a builder from each of the two record commits, and the two differ. No run reached the case, which starts crafter sessions | ran `env OWLERY_ROLE_KEEP=<scratch>/role-run/kept pnpm run role:run:crafter` at `647f38267`: exit 0, 1 passed and 5 skipped, with two crafter sessions on the person's login. The two record commits of the run's repository each hold an `AICD-Built-By` line, and the two name two sessions |
| closed The suite as a whole, the repository-wide lint and the typecheck at the tree that merges | ran `node scripts/gate.mjs` at `56830cb01`: every test file and the typecheck ran, and the one file that failed passed when the gate ran it again, as `trail/gate.md` holds |

## Not done

nothing
