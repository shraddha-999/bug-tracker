const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

let bugs = [];

// Get all bugs
app.get('/bugs', (req, res) => {
  res.json(bugs);
});

// Create a bug
app.post('/bugs', (req, res) => {
  const { title, status = 'Open', priority = 'Low' } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  
  const newBug = {
    id: uuidv4(),
    title,
    status,
    priority,
    createdAt: new Date().toISOString()
  };
  bugs.push(newBug);
  res.status(201).json(newBug);
});

// Delete a bug
app.delete('/bugs/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = bugs.length;
  bugs = bugs.filter(bug => bug.id !== id);
  if (bugs.length === initialLength) {
    return res.status(404).json({ error: 'Bug not found' });
  }
  res.status(204).send();
});

// Background Grill Task: Escalates high priority bugs every 30 seconds
setInterval(() => {
  let escalatedCount = 0;
  bugs.forEach(bug => {
    if (bug.priority === 'High' && bug.status !== 'Closed' && !bug.title.startsWith('[ESCALATED]')) {
      bug.title = `[ESCALATED] ${bug.title}`;
      escalatedCount++;
    }
  });
  console.log(`[Grill Task] Checked bugs. Escalated ${escalatedCount} high-priority bugs.`);
}, 30000);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
