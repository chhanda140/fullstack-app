const router = require('express').Router();
const auth = require('../middleware/authMiddleware');

// In-memory data (acts like a simple DB for the demo)
let leads = [
  { id: 1, company: 'Acme Corp',  status: 'New',    value: '₹1,20,000', contact: 'Raj Mehta'   },
  { id: 2, company: 'TechNova',   status: 'Active', value: '₹85,000',   contact: 'Sara Iyer'   },
  { id: 3, company: 'BuildFast',  status: 'Won',    value: '₹2,00,000', contact: 'Dev Sharma'  },
  { id: 4, company: 'CloudPeak',  status: 'New',    value: '₹60,000',   contact: 'Nisha Rao'   },
];

let tasks = [
  { id: 1, title: 'Follow up with Acme Corp',    due: 'Today',      done: false },
  { id: 2, title: 'Send TechNova proposal',       due: 'Tomorrow',   done: true  },
  { id: 3, title: 'Schedule BuildFast demo',      due: 'Friday',     done: false },
  { id: 4, title: 'Review CloudPeak requirements',due: 'Next Week',  done: false },
];

let users = [
  { id: 1, name: 'Riya Sharma', role: 'Admin',   email: 'riya@company.com'  },
  { id: 2, name: 'Amit Dey',    role: 'Manager', email: 'amit@company.com'  },
  { id: 3, name: 'Priya Nair',  role: 'Agent',   email: 'priya@company.com' },
  { id: 4, name: 'Karan Bose',  role: 'Agent',   email: 'karan@company.com' },
];

let nextId = { leads: 5, tasks: 5, users: 5 };

// ── LEADS ──────────────────────────────────────────────
router.get('/leads', auth, (req, res) => res.json(leads));

router.post('/leads', auth, (req, res) => {
  const lead = { id: nextId.leads++, ...req.body };
  leads.push(lead);
  res.status(201).json(lead);
});

router.put('/leads/:id', auth, (req, res) => {
  const idx = leads.findIndex(l => l.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Lead not found' });
  leads[idx] = { ...leads[idx], ...req.body };
  res.json(leads[idx]);
});

router.delete('/leads/:id', auth, (req, res) => {
  leads = leads.filter(l => l.id !== parseInt(req.params.id));
  res.json({ message: 'Lead deleted' });
});

// ── TASKS ──────────────────────────────────────────────
router.get('/tasks', auth, (req, res) => res.json(tasks));

router.post('/tasks', auth, (req, res) => {
  const task = { id: nextId.tasks++, done: false, ...req.body };
  tasks.push(task);
  res.status(201).json(task);
});

router.put('/tasks/:id', auth, (req, res) => {
  const idx = tasks.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  tasks[idx] = { ...tasks[idx], ...req.body };
  res.json(tasks[idx]);
});

router.delete('/tasks/:id', auth, (req, res) => {
  tasks = tasks.filter(t => t.id !== parseInt(req.params.id));
  res.json({ message: 'Task deleted' });
});

// ── USERS ──────────────────────────────────────────────
router.get('/users', auth, (req, res) => res.json(users));

router.post('/users', auth, (req, res) => {
  const user = { id: nextId.users++, ...req.body };
  users.push(user);
  res.status(201).json(user);
});

router.delete('/users/:id', auth, (req, res) => {
  users = users.filter(u => u.id !== parseInt(req.params.id));
  res.json({ message: 'User deleted' });
});

module.exports = router;
