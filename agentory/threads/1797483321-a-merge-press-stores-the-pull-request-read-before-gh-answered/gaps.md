# Closing memo: a merge press stores the pull request read before gh answered (#1342)

## Not verified

- nothing
  why: the promise of both *Done when* items is the order of the press's writes against another writer's store, and the cases of S1 and S2 of `frame/design.md` ran it on the daemon, its store and the other writers, shown red against the code before the change; no promise waits on a run the build could not take.

## Not done

- A press whose store holds no pull request at the first write (`current == null` in `store`) has no case: no writer of the daemon clears a stored pull request, and a delete of the work item from disk during the press is no case of this file. The arm sits beside the comparison of the address, which S6 holds, and is read and not run.
- The closing guard in `MergePullRequestSubject.store` survived its mutation, since the press's own checks stand before each store. It stays as the old store held it.
- A case with `pushed` stored while the press waits was not written: no writer of G2 stores `pushed` without a head the person pushed, and S1 and S2 hold the same property for the failed-check event's `output`. The press's two stores carry no field by name, so what holds for one field holds for `pushed`.
