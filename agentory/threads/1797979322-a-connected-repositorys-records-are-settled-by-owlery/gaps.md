# Closing memo: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite over phase 1's change, with the test files that reach a changed file only through other modules or through the built app | recorded in `trail/gate.md`: the runs at `19729eb0e` (typecheck and every test file) and at `c5c24a149` passed |
| closed The whole suite over phase 2's change, with the test files that reach a changed file only through other modules or through the built app | recorded in `trail/gate.md`: the runs at `19729eb0e` (typecheck and every test file) and at `c5c24a149` passed |
| closed A carry opens an issue on GitHub through the real `gh`, and reads its number from what `gh` prints | ran `'node scripts/test-in-electron.mjs test/test_tmp_real.test.ts'` at `bfaef017c`: in a clone at that commit, by a probe file kept out of the tree: the built app with the person's own gh, on a repository whose origin is this one on GitHub and whose upstream is another. gh issue create printed the address of #1858, the commit wrote carried #1858, and the issue's body equals the draft's |
| closed The whole suite over phase 3's change, with every built-app file | recorded in `trail/gate.md`: the runs at `19729eb0e` (typecheck and every test file) and at `c5c24a149` passed |
| closed In the app built from the branch, a person settles a connected repository whose remote is on GitHub, carries a reversed decision from the row to a new issue, and reads the issue on GitHub, the commit in the main checkout and the plan after it | ran `'node scripts/test-in-electron.mjs test/test_tmp_real.test.ts'` at `bfaef017c`: the same probe: from Settle the records… and Carry to an issue…, once to a new issue (#1858) and once to its number. The issue stood in the repository origin names and none in upstream, the record's one commit stood in the main checkout and was not pushed, and the plan after it held the directory under Removes. #1858 was closed afterwards |
| closed The whole suite over phase 4's change, with the test files that reach a changed file only through other modules or through the built app | recorded in `trail/gate.md`: the runs at `19729eb0e` (typecheck and every test file) and at `c5c24a149` passed |

## Not done

nothing
