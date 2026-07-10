# Feature SLA

## Requirements
- [ ] Implement a background worker (or modify the existing one) to run every 30 seconds.
- [ ] Check for bugs with `priority` == 'High' and `status` == 'Open' (or 'Todo' if renamed).
- [ ] Check if the time spent in the current column exceeds 60 seconds.
- [ ] If exceeded, update `priority` to 'CRITICAL'.
- [ ] If exceeded, prepend `[SLA BREACH]` to the title if not already present.
- [ ] In the frontend UI, render any bug card with `priority` == 'CRITICAL' with a flashing red border (e.g., using Tailwind `animate-pulse` and `border-red-500`).

## Edge Cases
- What if a bug's priority changes to High *after* it's been in Todo for >60s? Does it immediately breach?
- Does changing the status reset the SLA timer?

## Grill Questions
1. Should the existing `setInterval` Grill Task be replaced, or should this be a separate background check?
2. Currently, the column is named 'Open'. Should it be renamed to 'Todo' to match your spec?
