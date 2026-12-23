# Closing memo: 1798062723-a-work-item-without-its-folder-shows-its-records

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide checks and the typecheck of the broad gate on the finished work item | the broad run: the narrow runs of phase 1 are in its phase record |

## Not done

The log line `the work the branch of work item <id> took was not read: spawn git ENOENT`, which the daemon writes where the head of a branch whose folder is gone is read, stays. `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.tookOf` runs git in the missing folder, as it did before this work, and the issue asks for the records alone.
