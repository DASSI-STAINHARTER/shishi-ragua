const express = require('express');
const { execSync } = require('child_process');
const { randomUUID } = require('crypto');
const store = require('./store');

const PORT = process.env.PORT || 4000;
const CATEGORIES = ['בישולים', 'קניות', 'ניקיון', 'סידורים'];
const MAX_TASKS = 100;

const app = express();
app.use(express.json({ limit: '10kb' }));

let tasks = store.load();

// איזו גרסה מהגיט רצה עכשיו, ומתי היא עלתה
let commit = 'local';
try {
  commit = execSync('git rev-parse HEAD', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] })
    .toString().trim();
} catch { /* אין גיט - עובדים מקומית */ }
const startedAt = new Date().toISOString();

// בודק את הנתונים שהגיעו מהטופס. מחזיר משימה תקינה או הודעת שגיאה
function validate(body) {
  const { title, category, person, minutes } = body || {};
  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  const cleanPerson = typeof person === 'string' ? person.trim() : '';
  const mins = Number(minutes);
  if (!cleanTitle || cleanTitle.length > 60) return { error: 'יש לכתוב שם משימה, עד 60 תווים' };
  if (!cleanPerson || cleanPerson.length > 20) return { error: 'יש לכתוב מי אחראי, עד 20 תווים' };
  if (!CATEGORIES.includes(category)) return { error: 'יש לבחור קטגוריה מהרשימה' };
  if (!Number.isInteger(mins) || mins < 1 || mins > 600) return { error: 'הזמן צריך להיות בין 1 ל-600 דקות' };
  return { task: { title: cleanTitle, category, person: cleanPerson, minutes: mins } };
}

app.get('/api/version', (req, res) => res.json({ commit, startedAt }));

app.get('/api/tasks', (req, res) => res.json(tasks));

app.post('/api/tasks', (req, res) => {
  if (tasks.length >= MAX_TASKS) return res.status(400).json({ error: 'הלוח מלא' });
  const { task, error } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const created = { id: randomUUID(), ...task, done: false };
  tasks.push(created);
  store.save(tasks);
  res.status(201).json(created);
});

app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'המשימה לא נמצאה' });
  if (typeof req.body.done !== 'boolean') return res.status(400).json({ error: 'ערך לא תקין' });
  task.done = req.body.done;
  store.save(tasks);
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'המשימה לא נמצאה' });
  tasks.splice(index, 1);
  store.save(tasks);
  res.status(204).end();
});

// שבוע חדש: חוזרים לרשימה הקבועה
app.post('/api/reset', (req, res) => {
  tasks = store.defaults();
  store.save(tasks);
  res.json(tasks);
});

app.use('/api', (req, res) => res.status(404).json({ error: 'הכתובת לא קיימת' }));

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'שגיאה בשרת' : 'בקשה לא תקינה' });
});

// מאזינים רק מתוך המחשב עצמו. מבחוץ מגיעים דרך nginx
if (require.main === module) {
  app.listen(PORT, '127.0.0.1', () => console.log(`השרת רץ על פורט ${PORT}`));
}

module.exports = app;
