const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

let bugs = [];

const LOG_FILE = path.join(__dirname, '..', 'ACTIVITY_LOG.md');

// --- Mock users / RBAC ---
// No real auth system: the frontend sends the acting user's id via the
// `x-user-id` header (simulating a logged-in session) and the backend
// resolves it to a role for permission checks.
const USERS = [
  { id: 'u1', name: 'Shraddha Kesarwani', role: 'Admin' },
  { id: 'u2', name: 'Aditi Rao', role: 'Developer' },
  { id: 'u3', name: 'Rahul Mehta', role: 'Developer' },
  { id: 'u4', name: 'Guest Viewer', role: 'Viewer' },
];

const ROLE_RANK = { Viewer: 0, Developer: 1, Admin: 2 };

function findUser(id) {
  return USERS.find((u) => u.id === id);
}

function requireUser(req, res, next) {
  const user = findUser(req.header('x-user-id'));
  if (!user) return res.status(401).json({ error: 'Unknown or missing user (x-user-id header)' });
  req.user = user;
  next();
}

function requireRole(minRole) {
  return (req, res, next) => {
    if (ROLE_RANK[req.user.role] < ROLE_RANK[minRole]) {
      return res.status(403).json({ error: `Requires ${minRole} role or higher` });
    }
    next();
  };
}

app.get('/users', (req, res) => {
  res.json(USERS);
});

// Audit Helper (global, file-based log)
function appendLog(action, bugId, title) {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const logEntry = `| ${timestamp} | ${action} | Bug #${bugId}: ${title} |\n`;

  if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, '| Timestamp | Action | Details |\n|---|---|---|\n');
  }
  fs.appendFile(LOG_FILE, logEntry, (err) => {
    if (err) console.error('Failed to write log', err);
  });
}

// Per-bug history helper
function addHistory(bug, actor, action, details) {
  bug.history.push({
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    actor: actor.name,
    action,
    details,
  });
}

// Get all bugs
app.get('/bugs', (req, res) => {
  res.json(bugs);
});

// Get logs
app.get('/logs', (req, res) => {
  if (fs.existsSync(LOG_FILE)) {
    res.send(fs.readFileSync(LOG_FILE, 'utf8'));
  } else {
    res.send('No logs available.');
  }
});

// Create a bug (Developer or Admin)
app.post('/bugs', requireUser, requireRole('Developer'), (req, res) => {
  const { title, description = '', status = 'Open', priority = 'Low', assignee = null } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  if (assignee && !findUser(assignee)) {
    return res.status(400).json({ error: 'Unknown assignee' });
  }

  const now = Date.now();
  const newBug = {
    id: uuidv4(),
    title,
    description,
    status,
    priority,
    assignee,
    createdAt: new Date(now).toISOString(),
    statusTimestamps: { [status]: now },
    comments: [],
    history: [],
  };
  addHistory(newBug, req.user, 'CREATED', `Bug created with status "${status}"`);
  bugs.push(newBug);
  appendLog('CREATED', newBug.id, newBug.title);
  res.status(201).json(newBug);
});

// Update a bug (Developer or Admin)
app.put('/bugs/:id', requireUser, requireRole('Developer'), (req, res) => {
  const { id } = req.params;
  const { status, priority, title, description, assignee } = req.body;
  const bug = bugs.find((b) => b.id === id);

  if (!bug) return res.status(404).json({ error: 'Bug not found' });

  if (status && bug.status !== status) {
    addHistory(bug, req.user, 'STATUS_CHANGED', `${bug.status} -> ${status}`);
    bug.status = status;
    bug.statusTimestamps[status] = Date.now();
  }
  if (priority && bug.priority !== priority) {
    addHistory(bug, req.user, 'PRIORITY_CHANGED', `${bug.priority} -> ${priority}`);
    bug.priority = priority;
  }
  if (title && bug.title !== title) {
    addHistory(bug, req.user, 'TITLE_CHANGED', `"${bug.title}" -> "${title}"`);
    bug.title = title;
  }
  if (description !== undefined && bug.description !== description) {
    addHistory(bug, req.user, 'DESCRIPTION_CHANGED', 'Description updated');
    bug.description = description;
  }
  if (assignee !== undefined && bug.assignee !== assignee) {
    if (assignee && !findUser(assignee)) {
      return res.status(400).json({ error: 'Unknown assignee' });
    }
    const fromName = findUser(bug.assignee)?.name || 'Unassigned';
    const toName = findUser(assignee)?.name || 'Unassigned';
    addHistory(bug, req.user, 'ASSIGNEE_CHANGED', `${fromName} -> ${toName}`);
    bug.assignee = assignee;
  }

  appendLog('UPDATED', bug.id, bug.title);
  res.json(bug);
});

// Delete a bug (Admin only)
app.delete('/bugs/:id', requireUser, requireRole('Admin'), (req, res) => {
  const { id } = req.params;
  const bugIndex = bugs.findIndex((b) => b.id === id);

  if (bugIndex === -1) {
    return res.status(404).json({ error: 'Bug not found' });
  }

  const bug = bugs[bugIndex];
  bugs.splice(bugIndex, 1);
  appendLog('DELETED', bug.id, bug.title);
  res.status(204).send();
});

// Add a comment (any authenticated role, including Viewer)
app.post('/bugs/:id/comments', requireUser, (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  const bug = bugs.find((b) => b.id === id);

  if (!bug) return res.status(404).json({ error: 'Bug not found' });
  if (!text || !text.trim()) return res.status(400).json({ error: 'Comment text is required' });

  const comment = {
    id: uuidv4(),
    author: req.user.name,
    authorId: req.user.id,
    text: text.trim(),
    timestamp: new Date().toISOString(),
  };
  bug.comments.push(comment);
  addHistory(bug, req.user, 'COMMENTED', text.trim().slice(0, 80));
  appendLog('COMMENTED', bug.id, bug.title);
  res.status(201).json(comment);
});

// SLA Grill Task: Checks every 30 seconds
setInterval(() => {
  const now = Date.now();
  bugs.forEach((bug) => {
    if (bug.priority === 'High' && bug.status === 'Open') {
      const timeInOpen = now - (bug.statusTimestamps['Open'] || new Date(bug.createdAt).getTime());
      if (timeInOpen > 60000) {
        bug.priority = 'CRITICAL';
        if (!bug.title.startsWith('[SLA BREACH]')) {
          bug.title = `[SLA BREACH] ${bug.title}`;
        }
      }
    }
  });
}, 30000);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
