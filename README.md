# Agentic Bug Tracker

A disciplined, narrow-scope Full-Stack Bug Tracker designed to showcase advanced agentic development practices, continuous integration workflows, and dynamic user interfaces. 

## 🏗️ Architecture
- **Frontend**: React (scaffolded via Vite), styled with Tailwind CSS. Incorporates custom hooks (`useBugs.js`) to encapsulate API interactions and state lifecycle management cleanly without component clutter.
- **Backend**: Express.js REST API relying on an in-memory transient data array, allowing for rapid testing without persistent database dependencies.
- **Automated QA**: A standalone `test-api.js` script verifies system idempotency, validating all CRUD endpoints through a sequential integration test suite.

## ✨ Core Features
- **Kanban Task Management**: View, filter, and organize bugs across "Open", "In Progress", and "Closed" statuses.
- **Priority Filtering**: Dynamic UI dropdowns to filter visible bugs by priority (Low, Medium, High, CRITICAL).
- **Background SLA Enforcement (Grill Task)**: A Node.js event-loop worker runs every 30 seconds to inspect bug durations. Any "High" priority bug remaining in the "Open" column for more than 60 seconds is automatically upgraded to "CRITICAL", flagged with an `[SLA BREACH]` title prefix, and rendered with a flashing red border on the frontend.
- **Activity Audit Logging**: Every bug creation, update, and deletion is asynchronously appended to a timestamped Markdown log file (`ACTIVITY_LOG.md`), viewable directly within the application via a modal.
- **Time Tracking Metrics**: The system tracks status transition timestamps in real-time, calculating and displaying precisely how long a bug spends in each column within the ticket detail view.

## 🤖 Autonomous SDLC Pipeline
This repository is bound by a strict, human-in-the-loop 4-Phase State Machine defined in `.agent-protocol.md`:
1. **Feasibility & Spec**: Granular requirement breakdown.
2. **Technical Design**: Schema and UI definition on a dedicated feature branch.
3. **Autonomous Test-Driven Execution**: Self-healing QA loops to ensure 100% build passing before proceeding.
4. **Synchronization**: Conventional commits and final reporting.
