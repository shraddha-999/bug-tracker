# Feature Time Tracking

## Requirements
- [ ] Add a `statusTimestamps` object to the Bug schema to track when a bug enters each status (e.g., `{ Open: 'timestamp', 'In Progress': 'timestamp' }`).
- [ ] Update the creation logic in the backend to set the initial timestamp for 'Open'.
- [ ] When a bug status changes (requires an update endpoint), record the new timestamp.
- [ ] Calculate the duration spent in each column based on current time or subsequent timestamps.
- [ ] Create a Ticket Detail Modal in the frontend.
- [ ] Display a metrics section in the modal: "Time in Todo: X seconds", "Time in Progress: Y seconds".

## Edge Cases
- What if a bug goes back to a previous column? Does the timer reset or accumulate?
- How frequently should the frontend update the "X seconds" metric? Live ticking, or static upon fetch?

## Grill Questions
1. Should the time track cumulative time if a ticket goes back and forth between columns, or just the time since the *last* status change?
2. Since we don't have a detail modal yet (only the dashboard cards and a create modal), should clicking a bug card open this new modal?
