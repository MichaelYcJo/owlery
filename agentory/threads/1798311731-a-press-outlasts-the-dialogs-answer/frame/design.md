# Design: a press outlasts the answer the dialogs that remove work wait for (#2071)

The tree as read at `060c452a2`.

## Scope

While a person holds the mouse's main button down, the window keeps the draws the daemon's lists ask for until the release (`apps/desktop/src/renderer/press.ts`, `apps/desktop/src/renderer/draws.ts`). The dialogs that remove a repository and archive, delete or restore a work item draw the daemon's answer to what they asked past that hold, and so does each of the first three, and the dialog that asks before the daemon ends, at an agent's begin or end.

1. **The answers and refusals those four dialogs wait for are taken once no press is held, and only where the dialog still waits for that read** (S1, S2, S3): `takeRemoveLoss`, `takeDeleteLoss`, `takeArchivePlan` and `takeArchivePlanRefused` of `apps/desktop/src/renderer/removal.ts`, and `takeRestorePlan` and `takeRestorePlanRefused` of `apps/desktop/src/renderer/restore.ts`.
2. **What pull request #1925 changed on `main` comes into the release branch with its author named** (S4): the draws a `headless` message asks of the open dialogs wait for the release too.
3. **A plan the archive dialog reads again is taken by that dialog alone** (S3), and dropped where the person closed it. Until now an answer after the close was taken as the menu's press, so the dialog opened again after "Cancel", or the archive ran where the plan left nothing to ask.
4. **A case holds each of the three**, in `apps/desktop/test/dialog-headless-hold.test.ts`, which #1925 wrote. Its start asks for the main process's inspector, which its last dialog is opened through.
5. **The rule on the integration branch says how a change that reached `main` by itself comes into the branch, and how the release then joins `main`** (`docs/roadmap.md` *Releases and the tracker*).

The other dialogs that draw an answer past the hold, the route dialog and the form among them, are issue #2072's.

### Cases left out

The frame leaves out no case of the issue.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a press over the answer | Given one of the four dialogs open and its read unanswered, when the person presses "Cancel", the answer comes, and the person releases, then the dialog draws nothing of the answer before the release and closes at it | the second case of `apps/desktop/test/dialog-headless-hold.test.ts`, red with the hold taken out |
| S2 no press is held | Given the same dialog, when the answer comes with no button down, then the dialog draws it at once, as today | `apps/desktop/test/menu-dialogs.test.ts` and `apps/desktop/test/archive-dialogs.test.ts` |
| S3 the read was replaced or the dialog closed during the press | Given an answer kept for the release, when the release comes and the dialog closed, opened on another work item or asked again, then the kept answer changes nothing there | the third case of `apps/desktop/test/dialog-headless-hold.test.ts` for the archive dialog, whose plan the menu's press asks for too; read in the other functions: each compares the read it was asked for again after the release, and does nothing where its dialog closed |
| S4 an agent begins or ends during a press | Given one of the four dialogs that name an agent open, when one agent ends and another begins during a press on "Cancel", then the list the person read stands until the release, and the dialog closes | the first case of the same file, red with #1925's change taken out |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: it is one phase, and no message, file or setting changes.

## Rule changes

| Rule | Document |
|---|---|
| The dialogs that remove a repository and archive, delete or restore a work item take the daemon's answer to what they asked after the release of a press, and drop one that comes once the person closed them | `docs/architecture.md` and `docs/architecture.ko.md`, the paragraph on a press that outlasts the lists |
| A change that reached `main` by itself comes into the integration branch by a work item, and the release's pull request then goes from a branch that joins the integration branch and `main` in one merge commit whose tree is the integration branch's | `docs/roadmap.md` and `docs/roadmap.ko.md`, the bullet on the integration branch of *Releases and the tracker* |

## Statements of a rewritten fact

### R1 Which dialogs take the daemon's answer after the release

*Scope* item 1 changes it.

```
git grep -n -E '#1645|#1538' -- docs/architecture.md docs/design.md apps/desktop/src/renderer
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, "The repository's settings and the dialog of the records place take the answer to their plan the same way (#1645)" | stands: the dialogs of this work take a sentence of their own after it |

### R2 The integration branch takes no merge of `main` back

*Scope* item 5 changes it.

```
git grep -n -i -E 'takes no merge of|holds nothing the branch' -- docs CLAUDE.md apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `docs/roadmap.md`, *Releases and the tracker*, "The branch takes no merge of `main` back, since" | rewritten |
| `docs/roadmap.md`, the row of release 0.14.0, "every release of this repository is built on one integration branch" | stands: it says what that release brought |

## Removes

- nothing

Framed 2026-12-27 by the orchestrator, before the build.
