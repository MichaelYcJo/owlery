# Closing memo: 1798039755-one-daemon-holds-a-run-folder

## Not verified

| Item | Who must answer |
|---|---|
| The built-app test files that read the changed paths and that phase 1 did not run, the rest of the suite, and the repository-wide checks of the gate | the broad run |

## Not done

- No case mounts a disk that takes no file lock. A disk image of such a kind was not made: the cases take the system's refusal from a named pipe, and the daemon treats each refusal but "held" alike.
- The daemon does not look whether the `daemon.lock` it holds is still the file of that name. A person who deletes the file by hand while a daemon runs lets a second one start, as before this work. Nothing of Owlery's deletes it.
