# Changelog: a work item's folder that comes back takes edits again

Issue #1225. Where a work item's folder was moved away and back, a file open in its Files tab could stay read-only after the folder's return, saying the folder was gone, until some other change of the work item came.

- **The window learns within three seconds that a work item's folder went or came back**, whatever else changed, so a file open in the Files tab takes typing again once its folder returns.
