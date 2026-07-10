# Technical Design: Feature Audit

## Modifications Required
- **Backend (`backend/server.js`)**:
  - Add a helper function `appendLog(action, bugId, title)` that uses `fs.appendFile` to append rows to `ACTIVITY_LOG.md`.
  - Format: `| YYYY-MM-DD HH:mm:ss | ACTION | Bug #ID: Title |\n`
  - Call this helper in `POST /bugs` (ACTION: CREATED) and `DELETE /bugs/:id` (ACTION: DELETED).
  - Call this in the new `PUT /bugs/:id` endpoint (ACTION: UPDATED).
  - Create endpoint `GET /logs` that reads and returns the contents of `ACTIVITY_LOG.md` (or an empty string if it doesn't exist).
- **Frontend**:
  - **`App.jsx` or `Dashboard.jsx`**: Add a "Logs" button to the header.
  - **`LogsModal.jsx`**: Create a new modal component that triggers a fetch to `GET /logs` on mount.
  - Render the raw markdown text inside a `<pre>` or code block.

## Test Assertions
- `test-api.js` must verify that after creating and deleting a bug, `GET /logs` returns content containing the string `CREATED` and `DELETED` with the respective bug titles.
