# Closing memo: 1798035599-a-field-a-build-does-not-know-survives-a-write

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the built-app files among it, the repository-wide lint and the typecheck over the finished change | recorded in `trail/gate.md`: the work item's gate passed at `6e7f6915a` against 5ef761397, with the typecheck and every test file |

## Not done

The files that `frame/design.md` *Out* leaves to #1306, those of settings among them, can still lose a field the build does not know at a write, on the grounds given there.
