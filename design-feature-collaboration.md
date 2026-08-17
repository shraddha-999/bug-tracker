# Technical Design: Feature Collaboration

## Modifications Required
- **Backend (`backend/server.js`)**:
  - Add an in-memory `USERS` array (`id`, `name`, `role`) and `GET /users`.
  - Add `requireUser` middleware: resolves `req.user` from the `x-user-id` header, 401 if missing/unknown.
  - Add `requireRole(minRole)` middleware using a role rank (`Viewer < Developer < Admin`), 403 if insufficient.
  - Extend the bug object with `description`, `assignee`, `comments: []`, `history: []`.
  - `POST /bugs` and `PUT /bugs/:id` require `Developer`+; `DELETE /bugs/:id` requires `Admin`; `POST /bugs/:id/comments` requires any authenticated user.
  - `addHistory(bug, actor, action, details)` helper appends `{id, timestamp, actor, action, details}` on every create/status/priority/title/description/assignee change and on comment.
- **Frontend**:
  - `hooks/useCurrentUser.js`: fetches `/users`, tracks the mock-logged-in user id in `localStorage`, exposes `switchUser`.
  - `hooks/useBugs.js`: accepts `userId`, sends it as `x-user-id` on all mutating requests; adds `addComment(id, text)`.
  - `components/UserSwitcher.jsx`: dropdown in the header to switch the acting mock user and show their role badge.
  - `components/BugForm.jsx`: adds a description textarea and an assignee select populated from `/users`.
  - `components/BugDetailModal.jsx`: adds description (editable textarea for Developer/Admin, read-only text for Viewer), assignee select, an Activity History panel rendering `bug.history` reverse-chronologically, and a Comments panel (list + add-comment input, open to all roles).
  - `components/Dashboard.jsx`: cards become `draggable` (Developer/Admin only) using the HTML5 `dataTransfer` API (`text/plain` = bug id); each column is a drop target calling `updateBug(id, { status })` on drop. The "New Bug" button and per-card delete button are conditionally rendered/disabled based on `currentUser.role`.

## Test Assertions
- `test-api.js` (existing script) can be extended to assert: `POST /bugs` without `x-user-id` returns 401; as a Viewer returns 403; as a Developer returns 201 with `description`/`assignee` persisted; `DELETE` as a Developer returns 403 and as an Admin returns 204; `POST /bugs/:id/comments` as a Viewer returns 201 and the comment appears in `GET /bugs`.
