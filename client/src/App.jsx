import { useEffect, useState } from 'react';
import * as api from './api.js';
import { TITLE, SUBTITLE } from './config.js';

const CATEGORIES = ['בישולים', 'קניות', 'ניקיון', 'סידורים'];
const EMPTY = { title: '', person: '', category: CATEGORIES[0], minutes: 15 };

const sumMinutes = list => list.reduce((sum, t) => sum + t.minutes, 0);

function formatTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} דק׳`;
  return m ? `${h}:${String(m).padStart(2, '0')} שעות` : h === 1 ? 'שעה' : `${h} שעות`;
}

export default function App() {
  const [tasks, setTasks] = useState(null);
  const [version, setVersion] = useState(null);
  const [person, setPerson] = useState(null); // null = כולם
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  // מריץ פעולה מול השרת, ומציג הודעה אם משהו נכשל
  async function run(action) {
    try {
      setError('');
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    run(async () => setTasks(await api.getTasks()));
    api.getVersion().then(setVersion).catch(() => {});
  }, []);

  const toggle = task => run(async () => {
    const updated = await api.setDone(task.id, !task.done);
    setTasks(list => list.map(t => (t.id === updated.id ? updated : t)));
  });

  const remove = task => run(async () => {
    await api.removeTask(task.id);
    setTasks(list => list.filter(t => t.id !== task.id));
  });

  const add = event => {
    event.preventDefault();
    run(async () => {
      const created = await api.addTask(form);
      setTasks(list => [...list, created]);
      setForm({ ...EMPTY, person: form.person, category: form.category });
      setPerson(null);
    });
  };

  const reset = () => {
    if (!window.confirm('להתחיל שבוע חדש? הלוח יחזור לרשימה הקבועה.')) return;
    run(async () => {
      setTasks(await api.resetWeek());
      setPerson(null);
    });
  };

  const field = name => ({
    value: form[name],
    onChange: e => setForm({ ...form, [name]: e.target.value })
  });

  const list = tasks || [];
  const people = [...new Set(list.map(t => t.person))];
  const active = people.includes(person) ? person : null;
  const left = list.filter(t => !t.done);
  const percent = list.length ? Math.round(((list.length - left.length) / list.length) * 100) : 0;
  const visible = active ? list.filter(t => t.person === active) : list;

  return (
    <div className="page">
      <header>
        <div>
          <h1>{TITLE}</h1>
          <p>{SUBTITLE}</p>
        </div>
        {tasks && (
          <div className="summary">
            <strong>{left.length ? `נשארו ${formatTime(sumMinutes(left))}` : 'הכול מוכן!'}</strong>
            <span>{list.length - left.length} מתוך {list.length} משימות בוצעו</span>
            <div className="bar" role="progressbar" aria-label="התקדמות" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
              <i style={{ width: `${percent}%` }} />
            </div>
          </div>
        )}
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {!tasks && !error && <p className="loading">טוען את הלוח…</p>}

      {tasks && (
        <>
          <nav aria-label="סינון לפי בן משפחה">
            <button aria-pressed={!active} onClick={() => setPerson(null)}>כולם</button>
            {people.map(name => {
              const mine = left.filter(t => t.person === name);
              return (
                <button key={name} aria-pressed={active === name} onClick={() => setPerson(name)}>
                  {name} <small>{mine.length ? formatTime(sumMinutes(mine)) : 'סיים/ה'}</small>
                </button>
              );
            })}
          </nav>

          <main>
            {CATEGORIES.map(category => {
              const items = visible.filter(t => t.category === category);
              return (
                <section key={category}>
                  <h2>{category}</h2>
                  {!items.length && <p className="empty">אין כאן משימות</p>}
                  <ul>
                    {items.map(task => (
                      <li key={task.id} className={task.done ? 'done' : ''}>
                        <label>
                          <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
                          <span>
                            <b>{task.title}</b>
                            <small>{task.person} · {formatTime(task.minutes)}</small>
                          </span>
                        </label>
                        <button className="remove" onClick={() => remove(task)} aria-label={`מחיקת ${task.title}`}>×</button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </main>

          <form onSubmit={add}>
            <h2>משימה חדשה</h2>
            <label className="wide">מה צריך לעשות<input required maxLength="60" {...field('title')} /></label>
            <label>מי אחראי<input required maxLength="20" list="people" {...field('person')} /></label>
            <datalist id="people">{people.map(p => <option key={p} value={p} />)}</datalist>
            <label>סוג<select {...field('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
            <label>כמה דקות<input required type="number" min="1" max="600" {...field('minutes')} /></label>
            <button className="primary">הוספה ללוח</button>
          </form>
        </>
      )}

      <footer>
        {tasks && <button onClick={reset}>התחלת שבוע חדש</button>}
        {version && (
          <span>
            גרסה <bdi>{version.commit.slice(0, 7)}</bdi>, עלתה ב-{new Date(version.startedAt).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' })}
          </span>
        )}
      </footer>
    </div>
  );
}
