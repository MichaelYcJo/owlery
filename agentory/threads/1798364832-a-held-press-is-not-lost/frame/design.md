# Design: a held press is not lost

The tree as read at `d642704981f874f86134c2efac3c9561833373e9`.

An *at-once message* below is one of a kind that H2 names. An *answer* is every other message the daemon sends the window, a refusal among them. A *press* is the mouse's main button held down in the window.

The work was cut after its first phase on 2026-12-28, and this file holds what that phase delivered. #2116 holds the rest. The scenarios keep the numbers they were framed with, since the cases name them, so the numbers have gaps.

## Scope

1. **Every answer waits in one place for the end of a press** (S1 to S8). The window takes each message of the daemon at one point, and that point has the whole handling of an answer wait while a press is held. A kind of message waits unless H2 names it, so a dialog added later, or a new kind of message, waits with nothing written for it. The place is a module of its own, `apps/desktop/src/renderer/answers.ts`: it holds the list of H2 and hands each message to its handler, and `apps/desktop/src/renderer/renderer.ts` keeps the handlers. The five dialogs of the issue, the Files tab whose `folder` answer took the lost "Back" press, and every other surface of `frame/grounding.md` *Surfaces an answer draws* come with it. The holds that dialogs and tabs keep for their own answers stay beside it.
2. **The hold of the answers is H1's, in `apps/desktop/src/renderer/draws.ts`** (S6, S12 to S16). It ends as the Changes tab's hold did, and waits also while a menu of a field stands open, anywhere in the page. What an answer puts in front still goes through `frontDraws` inside the answer's handling, because a drag in the Changes tab ends H1 and not `frontDraws`.

Out of scope: a draw that a person's own act asks for, which is drawn at once as today; what `ready` puts on a page that holds nothing of the daemon's yet, once at each load; a card or submenu that opens and closes as the pointer rests or leaves; and the page's load after the daemon went away.

### Cases left out

No case the issue's words cover is left out. These parts, which the frame held beyond them, are #2116's:

- **What an at-once message still changes under a press or an open menu**: the panes and dialogs an `inbox` closes, the sign-in's section, the entries of the accounts and the machine, and any menu of a field that a draw of the lists closes (S9, S22).
- **What reaches the page from the app's own process, and the end of the refresh's wait and of the form's wait on a base's fetch** (S17, S18). A press or an open menu that outlasts one of those waits keeps an answer that came, and the window acts meanwhile as if none had.
- **A press by the key Space** (S20, S21).
- **The dialogs' and the tabs' own holds**, which the one place makes needless, with the comments that tell of them.

### What the daemon could do beyond the issue

- **The window could tell the daemon that a press was lost.** The page can see a press and a release on one control with no click after them. The daemon could keep each in its log, with the message that came between. A defect of this kind then shows on a person's machine and not only in a loaded run of the suite. Cost: one message kind, one line of the log and a listener in the page.
- **The daemon could send no answer that says what the window holds already.** A `folder` answer equal to the last one draws the view again for nothing. Cost: a comparison for each kind of read, in the window or the daemon.

Neither is part of this work.

## User scenarios & acceptance *(mandatory)*

"The five dialogs" are the route dialog, the dialog that publishes a draft release, the dialog of the shared workflows, the rename dialog and the "New work item" form.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 "Cancel" under an answer | Given each of the five dialogs waiting on an answer, when the person presses "Cancel", the answer arrives and the person lets go, then the click comes and the dialog closes. The answer draws nothing after it and opens nothing | a built-app case for each dialog, with a real press and the daemon's own answer handed over during it |
| S2 the main button under an answer | Given the same with the dialog's main button, then the button does what it does for the dialog as the person saw it, and the answer is drawn after the click where the dialog still waits on it. Where the button needs an answer that was not drawn yet, the dialog says so as it does today before that answer, and the answer then stands | built-app cases: the form's "Create", and one more dialog whose main button is pressable while it waits |
| S3 a refusal | S1 where the daemon refuses the request | built-app cases for the publish dialog, the form and one answer of the shared workflows' dialog |
| S4 the tab "Back" under the Files tab's tree | Given a work item's view with the Files tab in front and its tree just asked, when the `folder` answer arrives during a press on "Back", then the click comes and the back is in front | a built-app case |
| S5 a dialog added later | Given a kind of message that H2 does not name, when it arrives during a press, then its handler has not run before the release and has run once after it | a `logic` case over every kind the handlers' table holds. A kind without a handler does not compile |
| S6 the order | Given several answers during a press, then each is taken once, in the order they came, after the click, and before any answer that comes later. An answer whose handling throws takes no other with it, and its error reaches the page as an uncaught error does today | `logic` cases |
| S7 the lists moved on | Given an answer kept during a press and a later `inbox` that drops the work item, the pane or the repository it is about, then the answer brings nothing back and opens nothing | the S6 and S7 cases of `apps/desktop/test/held-answers.test.ts`, and a built-app case for one of the five dialogs |
| S8 the daemon's own limit | Given a request to an earlier build of the daemon, whose answer arrives during a press that outlasts the window's wait on it, then the window does not say that the daemon did not answer | a `logic` case: an answer counts as come when it arrives |
| S10 notifications | Given a press held in the window, when an `inbox` carries what calls the person, then the notification is raised at once | a built-app case |
| S11 terminals | Given a press held anywhere, then a pane's output goes on being written. The sign-in pane's output is written whole and in order, also where its `started` waited | a `logic` case for the sign-in pane's output |
| S12 an open menu | Given a menu of a field open in any dialog or tab, when an answer arrives, then the menu stays open, and the answer is taken once it closes, by a choice or without one | the S5 case of `apps/desktop/test/held-answers.test.ts`, and a built-app case for one of the five dialogs |
| S13 a drag in the Changes tab | Given a press in the Changes tab on no control and a scroll of that tab under it, then the answers are taken from then on, so the files reached show their lines. A pane, a view or a dialog that an answer puts in front still waits for the release | the S4 case of `apps/desktop/test/held-answers.test.ts` |
| S14 the button is let go outside the window | The page hears the release, so the wait ends then, and no click comes, as for every control | `apps/desktop/test/press.test.ts` holds the end at a release and at the first move without the button |
| S15 the press is cancelled | Where the system or a drag takes the pointer, the wait ends as at a release | `apps/desktop/test/press.test.ts` |
| S16 the window loses the focus | The wait ends ten seconds later, or at the release where that comes first. Where neither the release nor a loss of the focus reaches the page, the wait ends at the pointer's next move or press in it: until then the answers are kept, and the lists are taken and not drawn. Nothing kept is dropped | `apps/desktop/test/press.test.ts`; a `logic` case that a new press, let go, draws what the earlier one kept |
| S19 the connection closes | Given answers kept as the daemon goes away, then they go with the page, which loads again a second later and draws what the daemon then sends. The daemon holds the state, so nothing it did is lost | read in review: the page keeps no answer past its load |

## User flow

The work changes no flow a user follows: each press does what its button says, as it does today with no answer in between.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/renderer/draws.ts` exports `answerDraws`, with one function `draw(run: () => void): void`. It runs `run` at once where no press is held and no `select` of the page stands open. Otherwise it keeps `run` and runs it once after the click. What it keeps runs in the order it was asked for and before anything asked for later, also what a kept run itself asks for. A run that throws stops no other kept run, and its error is reported to the page. The press ends at the release, a cancel, ten seconds after the window lost the focus, or a scroll of the Changes tab under a press that began in it on no control | the build of #2116; the build of each later work item that draws something the daemon did not send |
| H2 | The at-once list, in `apps/desktop/src/renderer/answers.ts`, each with its reason beside it. Taken whole: `ready`, `inbox`, `accounts`, `machine`, `headless`, `headlessDropped`, `replay`, `output`, `exit`, `agent`. Taken in two parts: `started` and `workItemCreated`, of which only the joining of the new session or work item to the window's lists is at once, because a later `inbox` may drop it again; the rest waits as an answer does | the build of #2116; the build of each later work item that adds a kind of message; the reviewer of one that adds a kind to the list |

## Rule changes

| Rule | Document |
|---|---|
| The window takes every message of the daemon after the end of a press, and once no menu of a field stands open, but the kinds one module names, which it takes at once; so a new dialog or a new kind waits unless that module names it | `docs/architecture.md` and `docs/architecture.ko.md`, *Screen framework: Electron* and *화면 프레임워크: Electron*, in the paragraph on a press that outlasts the lists, in place of its list of the dialogs and tabs that wait |
| A refusal waits for the end of a press as every answer does, also one the status line says | the same paragraph of both files, in place of the sentence that such a refusal is said at once |
| What is still drawn while a press is held is named beside the rule: what an at-once message changes with no hold, what the app's own process tells, the end of two waits of the window, and that the lists wait for no open menu and a key holds nothing | the same paragraph of both files, after its sentences on the lists, and in its sentence on a press of another button |

## Statements of a rewritten fact

### R1 Which answers wait for the end of a press

Changed by *Scope* 1 and 2 and by `## Rule changes`.

```
git grep -n -E 'once the button is released|버튼을 뗀 뒤에야' -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "The dialog "Open a release" also takes the daemon's answers it waits for only once the button is released", with the sentences on the other dialogs, on the Changes tab and on a refusal that is not held | rewritten |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, the same sentences | rewritten |

## Removes

- nothing
  why: each hold that stood still has a caller. The dialogs' and the tabs' own go with #2116.

Framed 2026-12-27 by framer, before the build.
