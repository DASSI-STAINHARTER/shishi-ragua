// שמירת המשימות בקובץ JSON, כדי שלא ייעלמו כשהשרת מופעל מחדש
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'tasks.json');

const DEFAULT_TASKS = [
  ['לבשל מרק עוף', 'בישולים', 'אמא', 40],
  ['לאפות חלות', 'בישולים', 'שרה', 60],
  ['להכין סלטים', 'בישולים', 'רחל', 30],
  ['לקנות ירקות ופירות', 'קניות', 'אבא', 45],
  ['לקנות פרחים לשולחן', 'קניות', 'אבא', 15],
  ['לשטוף את הרצפה', 'ניקיון', 'שרה', 30],
  ['לסדר את הסלון', 'ניקיון', 'יוסי', 20],
  ['לערוך את השולחן', 'סידורים', 'רחל', 15],
  ['לגהץ חולצות לבנות', 'סידורים', 'אמא', 25],
  ['להוריד את האשפה', 'סידורים', 'יוסי', 5]
];

function defaults() {
  return DEFAULT_TASKS.map(([title, category, person, minutes]) => ({
    id: randomUUID(), title, category, person, minutes, done: false
  }));
}

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('קובץ הנתונים לא נקרא, מתחילים מחדש:', err.message);
    return defaults();
  }
}

function save(tasks) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  // כותבים לקובץ זמני ואז מחליפים, כדי שהקובץ לא ייפגם באמצע כתיבה
  fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(tasks, null, 2));
  fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
}

module.exports = { load, save, defaults };
