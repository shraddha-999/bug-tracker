# Core Engineering Concepts

1. **Custom React Hooks**: Leveraging hooks (`useBugs.js`) for clean separation of concerns, managing data fetching and component state lifecycle independently.
2. **RESTful Design**: Building a stateless API with clear CRUD endpoints (`GET`, `POST`, `DELETE`) ensuring idempotency where applicable.
3. **Node.js Event-Loop Workers**: Utilizing `setInterval` for non-blocking background tasks, like the auto-escalation of high-priority bugs ("Grill Task").
4. **Defensive TDD**: Writing automated QA scripts (`test-api.js`) to rigorously validate endpoints before frontend integration.
