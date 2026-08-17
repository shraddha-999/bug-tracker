# Feature Collaboration

## Requirements
- [x] Add `description` (free text) to the bug model, settable at creation and editable afterward.
- [x] Add `assignee` (references a mock user id) to the bug model, settable at creation and editable afterward.
- [x] Ship a small mock user directory (`GET /users`) since there is no real auth system in this project.
- [x] Enforce RBAC on the backend: `Viewer` (read + comment only), `Developer` (create/edit, no delete), `Admin` (full access including delete). The acting user is identified via an `x-user-id` request header rather than a real session/login.
- [x] Add drag-and-drop on the Kanban board: dragging a card to a different column issues the same `PUT /bugs/:id` status update the manual dropdown already uses. Viewers cannot drag.
- [x] Add threaded comments: `POST /bugs/:id/comments`, rendered oldest-first in the bug detail view, open to any authenticated role including Viewer.
- [x] Add per-ticket activity history distinct from the existing global `ACTIVITY_LOG.md` file — an in-memory `history[]` array on each bug recording status/priority/title/description/assignee changes and comments, with actor + timestamp, shown in the bug detail modal.

## Edge Cases
- Reassigning to an unknown user id must be rejected with 400.
- A Viewer must still be able to open a bug and read its description/comments/history — only mutation is blocked.
- Deleting is Admin-only; Developers can edit but not delete, matching common Jira-style RBAC.
- The global audit log (`ACTIVITY_LOG.md`) is left untouched for CREATE/UPDATE/DELETE; per-ticket `history[]` is additive and also captures COMMENTED events which the global log does not.

## Grill Questions
1. No real login exists in this app (in-memory backend, no persistence). Is a mock "current user" switcher (stored in `localStorage`, sent as `x-user-id`) an acceptable stand-in for RBAC demonstration purposes, or is real auth expected?
2. Should Developers be restricted to editing only bugs assigned to them, or can any Developer edit any bug? Implemented as the latter (any Developer/Admin can edit any bug) to match the simplicity of the rest of the app.
