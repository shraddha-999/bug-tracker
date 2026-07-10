# Feature Audit

## Requirements
- [ ] Intercept backend events for Bug Creation (`POST /bugs`), Update (not yet implemented but implied), and Deletion (`DELETE /bugs/:id`).
- [ ] Construct a markdown table row string: `| YYYY-MM-DD HH:mm:ss | ACTION | Bug #ID: Title |`.
- [ ] Asynchronously append this row to `ACTIVITY_LOG.md` in the root directory.
- [ ] Create a `GET /logs` endpoint in the backend to read the contents of `ACTIVITY_LOG.md`.
- [ ] Create a 'Logs' button in the frontend header.
- [ ] Implement a 'Logs' modal in the frontend that fetches from `GET /logs` and displays the raw markdown text.

## Edge Cases
- Concurrency issues if multiple requests try to append to `ACTIVITY_LOG.md` simultaneously.
- What if the file doesn't exist yet? Ensure creation with table headers.

## Grill Questions
1. We don't have an update endpoint (`PUT /bugs/:id`) yet. Should I implement it as part of this feature, or just log CREATE and DELETE for now?
2. Do you want the Logs modal to parse the markdown into an HTML table, or strictly display the raw text string as requested?
