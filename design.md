# Technical Design: Priority Filter Dropdown

## Execution & Git Workflow
Per the user's feedback, the execution will follow a strict Git workflow:
1. Initialize the git repository and commit the current base state to `main` (since git was not initialized during initial setup).
2. Create and checkout a new branch: `feat/priority-filter`.
3. Implement the changes below.
4. Verify the changes (QA loop).
5. Commit the changes to `feat/priority-filter`.
6. Merge `feat/priority-filter` into `main`.

## File Modifications

### `frontend/src/components/Dashboard.jsx`
- **State Logic**: 
  - Import `useState` if not already fully utilized.
  - Add a new state variable: `const [priorityFilter, setPriorityFilter] = useState('All');`
- **Render Logic Changes**:
  - Create a derived variable `filteredBugs` that filters the `bugs` array from `useBugs()` based on `priorityFilter`. If `priorityFilter === 'All'`, return all bugs. Otherwise, only return bugs matching the selected priority.
  - Update the rendering block that maps over statuses to use `filteredBugs` instead of `bugs`.
- **UI Modifications**:
  - In the header, right before the "New Bug" button, insert a `<select>` dropdown.
  - The dropdown options will be: `All`, `Low`, `Medium`, and `High`.
  - Add Tailwind CSS classes to style the dropdown consistently with the dark theme (e.g., `bg-slate-900 border-slate-700 text-slate-200`).

## Database Schema / API Route Contracts
- **No changes required.** The filtering is purely a frontend visual separation; the backend continues to supply the full bug list.
