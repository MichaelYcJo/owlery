# Closing memo: 1797542318-the-merge-button-documents-say-disabled-on-a-moved-head

## Not verified

| Item | Who must answer |
|---|---|
| closed The probe of `frame/design.md` G2: the view's offer at a cleared head whose branch's head moved | Round 1's probe (`trail/rounds/round-1.md` `## Probes`), run at `9fef0d291`: in the issue's state `mergeOffer` gives `{"is":"cleared","github":null}` and the button reads "Merge" with `disabled: false`; with GitHub's head at the new commit, or `pushed` empty, the offer is `refused` and the button is disabled (executed by the round). |
| closed The screenshot run phase 1's *Verified by* cell owes (`screenshots` selects `docs/design.md`) | Phase 1's run at the tree of `b9c420dd1`, the last commit that changes `docs/design.md` or its Korean edition: `pnpm --filter @owlery/desktop run screenshots` passed in 198 s, no shot changed, and the work item commits none (executed by the build). |
| closed The suite, the lint and the typecheck at the work item's last commit | Answered by this work item's `trail/gate.md`: the broad gate at `5581d8609` ran the typecheck and every test file for the change since `132afee09` and passed, and at `c9e47abb9`, the merge of the release branch after which the branch changed only records, it ran the typecheck and the 218 test files the change since reached, where `pull-request-comments-view.test.ts` and `ready-setup-run-pty.test.ts` failed and passed when the gate ran them again. The change is to documents alone. The repository has no lint command: neither `package.json` nor `apps/desktop/package.json` has a `lint` script. The settle of release 0.10.2. |

## Not done

Nothing of the frame's scope.
