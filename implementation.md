# Implementation Architecture & Phases

## Architecture
- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Express.js with transient memory array.

## Minimal Bug Schema
- `id`: String (UUID)
- `title`: String
- `status`: String (Open, In Progress, Closed)
- `priority`: String (Low, Medium, High)
- `createdAt`: ISO Date String

## Background "Grill Task"
A worker running every 30 seconds to find unhandled "High" priority bugs and prepend "[ESCALATED]" to their title.

## Development Phases
- [x] Phase 1: Initialize Documentation (`skills.md`, `implementation.md`)
- [x] Phase 2: Create Folder Structure & Workspace
- [x] Phase 3: Execute Implementation: Backend
- [x] Phase 4: Execute Implementation: Frontend
- [x] Phase 5: Execute Implementation: QA Automation

## Feature: Priority Filter Dropdown
- **Requirements**: Add a dropdown filter in the UI dashboard header to allow users to filter bug cards by their priority (Low, Medium, High). The dropdown should also include an "All" option (default) to show all bugs regardless of priority.
- **API Endpoint Changes**: None. The filtering will be handled on the client-side using the existing data retrieved from `GET /bugs`. 
- **UI Impact**: 
  - Add a select dropdown element to the `Dashboard.jsx` header (next to the "New Bug" button).
  - Update the rendering logic in `Dashboard.jsx` to filter the displayed `bugs` based on the selected priority state before mapping them into their respective status columns.
