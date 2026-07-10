# Technical Design: Feature Time Tracking

## Modifications Required
- **Backend (`backend/server.js`)**:
  - When creating a bug (`POST /bugs`), initialize `bug.statusTimestamps = { 'Open': Date.now() }`.
  - Introduce an update endpoint (`PUT /bugs/:id`). When updating `status`, set `bug.statusTimestamps[newStatus] = Date.now()`.
- **Frontend**:
  - **`BugDetailModal.jsx`**: Create a new modal that opens when a bug card is clicked in `Dashboard.jsx`.
  - Inside the modal, calculate the time spent in each column based on `statusTimestamps`. 
  - E.g. "Time in Open: X seconds". (If currently in Open, `Date.now() - timestamps['Open']`; if it left Open, `timestamps['In Progress'] - timestamps['Open']`).
  - Add click handlers on the bug cards to open this detail modal and pass the selected bug data.

## Test Assertions
- `test-api.js` must verify `PUT /bugs/:id` successfully updates the status and records a new timestamp in `statusTimestamps`.
