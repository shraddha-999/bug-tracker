# Technical Design: Feature SLA

## Modifications Required
- **Backend (`backend/server.js`)**:
  - Update the background `setInterval` task (every 30 seconds).
  - Iterate over `bugs`. If `bug.priority === 'High'` and `bug.status === 'Open'`.
  - Check how long it has been in the 'Open' column by comparing `Date.now()` with `bug.createdAt` (or a dedicated status timestamp if available). If `> 60000` ms (60 seconds):
    - `bug.priority = 'CRITICAL'`
    - Prepend `[SLA BREACH]` to `bug.title` if not already prepended.
- **Frontend (`frontend/src/components/Dashboard.jsx`)**:
  - The UI mapping logic needs to handle the `CRITICAL` priority.
  - In the bug card rendering, if `bug.priority === 'CRITICAL'`, inject Tailwind classes `animate-pulse border-red-500` to the card container for the flashing red border.

## Test Assertions
- `test-api.js` must verify that after waiting 65 seconds (or manually manipulating timestamps in memory), the SLA worker automatically transitions a High priority bug to CRITICAL and prepends `[SLA BREACH]`.
