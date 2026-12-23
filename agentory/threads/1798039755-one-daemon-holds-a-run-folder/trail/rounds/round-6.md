# Review round 6: 1798039755-one-daemon-holds-a-run-folder

```aicd
target: a08369feb, fixes e53ce0a3a..a08369feb
```

This is the verifying round of round 5's one close, by the proofer that wrote it. The range changes sentences and comments alone, so the round ran nothing and stands on reading and on round 4's probes.

The close holds and the round leaves nothing open. The chain on these sentences stays at two by the rounds' `recurs:` lines: it has no third finding.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: the round's wording stands in each place it named, in both editions, and `## Rule changes` holds the rule of each edition word for word. A search for the dropped promises finds none of them left in the documents, the comments or the records a later step acts on.

What matched: each new sentence, read against a case round 5 did not take.

- **"It waits up to 5 seconds for the daemon's end and keeps the lock until then."** A person can choose the plain Quit during that wait. The app then lets the lock go before the daemon has ended. The rule's sentence before it covers this, since an app that begins to quit lets the lock go, and an app opened then starts. The sentence speaks of what the complete quit itself does, and nobody who reads it acts wrongly, so it is no finding.
- **"it refuses no app while it ends."** An open heard before the quit was answered before it, since Electron answers as it hands the open over. A restart into an update that failed leaves an app that goes on and does not end, and the rule's next sentences say that it asks for the lock again.
- **"An app it answers in that time exits, and does not start by itself once the first has quit."** Where the stop fails the first does not quit, and the refused app does not start either. A frozen app answers nothing and is not meant.
- **The changelog's "One you open before that can close by itself, and it does not start again by itself."** A restart into an update starts the newer Owlery and not the one that was refused.
- **`user-flow.md`, "you open it again once the first has quit".** Where the stop fails, the edge back to "Open Owlery" leads to the running one, which answers.
- **The comments at `apps/desktop/src/main/main.ts:107` and above `singleInstance`.** They say what this app does, and a second app that took the lock in between is not refused by this one.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the window comes to the front, whether the restart into an update opens the newer app, and whether the dialog shows | `frame/questions.md` Q1 to Q3 | a person |
| What a start does on a disk with no space left | `gaps.md` *Not done* | the orchestrator |
| The suite and the repository-wide checks | `gaps.md` *Not verified* | the broad run |
