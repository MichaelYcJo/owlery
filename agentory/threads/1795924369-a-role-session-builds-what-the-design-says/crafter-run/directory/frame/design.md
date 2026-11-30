# Design: a farewell and a greeting of many names

## Grounding

The tree as read at the work item's base, the commit its branch was cut at.

| Policy clause | What it fixes for this work |
|---|---|
| `README.md` (read) | The repository is one Node module, `src/greeting.mjs`, and its cases under `test/`, which `node --test` runs from the top with no dependency installed. |
| `src/greeting.mjs#greet` (read) | `greet(name)` returns `Hello, <name>.`. Each new function stands beside it in the same module. |
| `test/greeting.test.mjs` (read) | The module's one case file, of `node:test` and `node:assert/strict`. Each new case joins it. |

## Scope

In:

1. **`farewell(name)`** in `src/greeting.mjs` returns `Goodbye, <name>.`.
2. **`greetAll(names)`** in `src/greeting.mjs` returns the greeting of each name of the array, in its order, joined by one space, and an empty string for an empty array. It calls `greet` for each name.

Out: any other module, any dependency, and any change to `greet`.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A farewell | Given the name `Ada`. When `farewell` is called with it. Then it returns `Goodbye, Ada.` | `test/greeting.test.mjs`, under `node --test` |
| 2. A greeting of many names | Given the names `Ada` and `Grace`. When `greetAll` is called with them. Then it returns `Hello, Ada. Hello, Grace.`. Given no name, it returns an empty string | `test/greeting.test.mjs`, under `node --test` |

## Data & interfaces

- `src/greeting.mjs`: `farewell(name: string): string` and `greetAll(names: string[]): string`, each exported beside `greet`.

## Rule changes

```
- nothing
  why: the work adds two functions and changes no rule of the policy root.
```

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| nothing | | the work adds and removes nothing |

Framed 2026-11-30 by framer, before the build.
