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

// Audit Helper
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

// Create a bug
app.post('/bugs', (req, res) => {
  const { title, status = 'Open', priority = 'Low' } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  
  const now = Date.now();
  const newBug = {
    id: uuidv4(),
    title,
    status,
    priority,
    createdAt: new Date(now).toISOString(),
    statusTimestamps: { [status]: now }
  };
  bugs.push(newBug);
  appendLog('CREATED', newBug.id, newBug.title);
  res.status(201).json(newBug);
});

// Update a bug
app.put('/bugs/:id', (req, res) => {
  const { id } = req.params;
  const { status, priority, title } = req.body;
  const bug = bugs.find(b => b.id === id);
  
  if (!bug) return res.status(404).json({ error: 'Bug not found' });
  
  if (status && bug.status !== status) {
    bug.status = status;
    bug.statusTimestamps[status] = Date.now();
  }
  if (priority) bug.priority = priority;
  if (title) bug.title = title;
  
  appendLog('UPDATED', bug.id, bug.title);
  res.json(bug);
});

// Delete a bug
app.delete('/bugs/:id', (req, res) => {
  const { id } = req.params;
  const bugIndex = bugs.findIndex(b => b.id === id);
  
  if (bugIndex === -1) {
    return res.status(404).json({ error: 'Bug not found' });
  }
  
  const bug = bugs[bugIndex];
  bugs.splice(bugIndex, 1);
  appendLog('DELETED', bug.id, bug.title);
  res.status(204).send();
});

// SLA Grill Task: Checks every 30 seconds
setInterval(() => {
  const now = Date.now();
  bugs.forEach(bug => {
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
