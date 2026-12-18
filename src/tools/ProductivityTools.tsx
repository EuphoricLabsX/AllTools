import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

function playChime(enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // ignore audio restrictions
  }
}

/* 28. Pomodoro Timer */
export const PomodoroTimer: React.FC = () => {
  const { preferences } = useApp();
  const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
  const durations = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const [secondsLeft, setSecondsLeft] = useState(durations.focus);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('alltools_pomodoro_sessions') || '0');
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime(preferences.soundAlerts);
          if (mode === 'focus') {
            setSessions((s) => {
              const next = s + 1;
              try {
                localStorage.setItem('alltools_pomodoro_sessions', String(next));
              } catch {
                // ignore
              }
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, preferences.soundAlerts]);

  const switchMode = (next: 'focus' | 'short' | 'long') => {
    setMode(next);
    setRunning(false);
    setSecondsLeft(durations[next]);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className={`${cardCls} max-w-xl mx-auto flex flex-col items-center gap-gutter-lg text-center`}>
      <div className="inline-flex p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        {[
          { id: 'focus', label: 'Focus (25m)' },
          { id: 'short', label: 'Short Break (5m)' },
          { id: 'long', label: 'Long Break (15m)' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id as 'focus' | 'short' | 'long')}
            className={`px-3 py-1.5 rounded-md font-label text-label-md transition-colors whitespace-nowrap ${
              mode === m.id
                ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="font-mono text-6xl font-medium tracking-tight tabular-nums text-light-on-surface dark:text-dark-on-surface py-4">
        {mm}:{ss}
      </div>

      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="px-6 py-2.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-lg"
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(durations[mode]);
          }}
          className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
        >
          Reset
        </button>
      </div>

      <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant w-full flex items-center justify-between text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span>Completed Focus Sessions</span>
        <span className="font-mono font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
          {sessions}
        </span>
      </div>
    </div>
  );
};

/* 29. To-Do List */
interface TodoItem {
  id: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
}

export const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem('alltools_todos');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      { id: '1', text: 'Review project pull requests', priority: 'high', done: false },
      { id: '2', text: 'Organize weekly notes', priority: 'medium', done: true },
    ];
  });
  const [draft, setDraft] = useState('');
  const [priority, setPriority] = useState<TodoItem['priority']>('medium');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  useEffect(() => {
    try {
      localStorage.setItem('alltools_todos', JSON.stringify(todos));
    } catch {
      // ignore
    }
  }, [todos]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setTodos((prev) => [{ id: String(Date.now()), text: draft.trim(), priority, done: false }, ...prev]);
    setDraft('');
  };

  const visible = todos.filter((t) => (filter === 'all' ? true : filter === 'active' ? !t.done : t.done));

  return (
    <div className={`${cardCls} max-w-3xl flex flex-col gap-gutter-md`}>
      <form onSubmit={addTodo} className="flex flex-col sm:flex-row gap-gutter-sm">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a new task..."
          className={`${inputCls} flex-1`}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TodoItem['priority'])}
          className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap"
        >
          Add Task
        </button>
      </form>

      <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
        <div className="flex items-center gap-2">
          {(['all', 'active', 'done'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded font-label text-label-md capitalize ${
                filter === f
                  ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setTodos((p) => p.filter((t) => !t.done))}
          className="font-label text-label-sm text-light-on-surface-variant hover:text-light-error"
        >
          Clear completed
        </button>
      </div>

      <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {visible.length === 0 ? (
          <p className="py-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No tasks in this view.
          </p>
        ) : (
          visible.map((t) => (
            <div key={t.id} className="py-3 flex items-center justify-between gap-3">
              <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() =>
                    setTodos((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
                  }
                />
                <span className={`truncate ${t.done ? 'line-through opacity-50' : ''}`}>{t.text}</span>
              </label>
              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`font-label text-label-sm capitalize ${
                    t.priority === 'high'
                      ? 'text-light-error dark:text-dark-error'
                      : t.priority === 'medium'
                      ? 'text-warning'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {t.priority}
                </span>
                <button
                  type="button"
                  onClick={() => setTodos((p) => p.filter((x) => x.id !== t.id))}
                  aria-label="Delete task"
                  className="text-light-on-surface-variant hover:text-light-error"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* 30. Notes Manager */
interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
}

export const NotesManager: React.FC = () => {
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem('alltools_notes');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 'n1',
        title: 'Quick Scratchpad',
        body: 'Store meeting notes, snippets, and reminders locally inside your browser.',
        updatedAt: Date.now(),
      },
    ];
  });
  const [activeId, setActiveId] = useState<string>(notes[0]?.id || '');
  const [search, setSearch] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('alltools_notes', JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase()),
  );
  const current = notes.find((n) => n.id === activeId) || notes[0];

  const createNote = () => {
    const item: NoteItem = {
      id: String(Date.now()),
      title: 'Untitled Note',
      body: '',
      updatedAt: Date.now(),
    };
    setNotes((p) => [item, ...p]);
    setActiveId(item.id);
  };

  const updateCurrent = (patch: Partial<NoteItem>) => {
    if (!current) return;
    setNotes((p) =>
      p.map((n) => (n.id === current.id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
    );
  };

  const deleteCurrent = () => {
    if (!current) return;
    const remaining = notes.filter((n) => n.id !== current.id);
    setNotes(remaining);
    setActiveId(remaining[0]?.id || '');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className={inputCls}
          />
          <button
            type="button"
            onClick={createNote}
            className="px-3 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap"
          >
            + New
          </button>
        </div>
        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActiveId(n.id)}
              className={`w-full text-left py-2.5 px-2 rounded transition-colors ${
                current?.id === n.id ? 'bg-light-surface-container dark:bg-dark-surface-container-high' : ''
              }`}
            >
              <div className="font-title text-title-sm truncate">{n.title || 'Untitled Note'}</div>
              <div className="font-body text-body-sm text-light-on-surface-variant truncate">
                {n.body || 'Empty note'}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-sm`}>
        {current ? (
          <>
            <div className="flex items-center gap-2">
              <input
                value={current.title}
                onChange={(e) => updateCurrent({ title: e.target.value })}
                placeholder="Note title..."
                className={`${inputCls} font-semibold`}
              />
              <button
                type="button"
                onClick={deleteCurrent}
                aria-label="Delete note"
                className="px-3 py-2 rounded border border-light-outline-variant text-light-error"
              >
                Delete
              </button>
            </div>
            <textarea
              rows={12}
              value={current.body}
              onChange={(e) => updateCurrent({ body: e.target.value })}
              placeholder="Write your note..."
              className={inputCls}
            />
          </>
        ) : (
          <p className="text-center py-12 text-body-sm text-light-on-surface-variant">
            Create a note to start writing.
          </p>
        )}
      </div>
    </div>
  );
};

/* 31. Countdown Timer */
export const CountdownTimer: React.FC = () => {
  const { preferences } = useApp();
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(5 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime(preferences.soundAlerts);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, preferences.soundAlerts]);

  const applyCustom = (h: number, m: number, s: number) => {
    setRunning(false);
    setHours(h);
    setMinutes(m);
    setSeconds(s);
    setRemaining(h * 3600 + m * 60 + s);
  };

  const hh = String(Math.floor(remaining / 3600)).padStart(2, '0');
  const mm = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <div className={`${cardCls} max-w-xl mx-auto flex flex-col items-center gap-gutter-lg`}>
      <div className="font-mono text-5xl sm:text-6xl font-medium tabular-nums py-2">
        {hh}:{mm}:{ss}
      </div>

      <div className="grid grid-cols-3 gap-gutter-sm w-full max-w-sm">
        <div>
          <label className="block font-label text-label-sm mb-1">Hours</label>
          <input
            type="number"
            min={0}
            max={99}
            value={hours}
            onChange={(e) => applyCustom(Math.max(0, Number(e.target.value)), minutes, seconds)}
            className={`${inputCls} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Minutes</label>
          <input
            type="number"
            min={0}
            max={59}
            value={minutes}
            onChange={(e) => applyCustom(hours, Math.max(0, Math.min(59, Number(e.target.value))), seconds)}
            className={`${inputCls} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Seconds</label>
          <input
            type="number"
            min={0}
            max={59}
            value={seconds}
            onChange={(e) => applyCustom(hours, minutes, Math.max(0, Math.min(59, Number(e.target.value))))}
            className={`${inputCls} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {[
          { label: '1m', m: 1 },
          { label: '5m', m: 5 },
          { label: '10m', m: 10 },
          { label: '15m', m: 15 },
          { label: '30m', m: 30 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyCustom(0, p.m, 0)}
            className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          disabled={remaining === 0}
          className="px-6 py-2.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-lg disabled:opacity-40"
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => applyCustom(hours, minutes, seconds)}
          className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

/* 32. Daily Planner */
const PLANNER_HOURS = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`);

export const DailyPlanner: React.FC = () => {
  const [blocks, setBlocks] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('alltools_daily_planner');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { '09:00': 'Deep work focus block', '12:00': 'Lunch break', '14:00': 'Project review' };
  });

  useEffect(() => {
    try {
      localStorage.setItem('alltools_daily_planner', JSON.stringify(blocks));
    } catch {
      // ignore
    }
  }, [blocks]);

  return (
    <div className={`${cardCls} max-w-3xl flex flex-col gap-gutter-md`}>
      <div className="flex items-center justify-between">
        <h2 className="font-title text-title-md">Hourly Time Blocks</h2>
        <button
          type="button"
          onClick={() => setBlocks({})}
          className="font-label text-label-md text-light-error dark:text-dark-error hover:underline"
        >
          Clear Day
        </button>
      </div>
      <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {PLANNER_HOURS.map((hr) => (
          <div key={hr} className="py-2 flex items-center gap-gutter-md">
            <span className="w-16 font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              {hr}
            </span>
            <input
              value={blocks[hr] || ''}
              onChange={(e) => setBlocks((p) => ({ ...p, [hr]: e.target.value }))}
              placeholder="Schedule task or block..."
              className={inputCls}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

/* 33. Task Organizer (Kanban) */
interface KanbanCard {
  id: string;
  title: string;
  col: 'todo' | 'doing' | 'done';
}

export const TaskOrganizer: React.FC = () => {
  const [cards, setCards] = useState<KanbanCard[]>(() => {
    try {
      const saved = localStorage.getItem('alltools_kanban');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      { id: 'k1', title: 'Draft release notes', col: 'todo' },
      { id: 'k2', title: 'Build regex tester', col: 'doing' },
      { id: 'k3', title: 'Publish color picker', col: 'done' },
    ];
  });
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('alltools_kanban', JSON.stringify(cards));
    } catch {
      // ignore
    }
  }, [cards]);

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCards((p) => [...p, { id: String(Date.now()), title: newTitle.trim(), col: 'todo' }]);
    setNewTitle('');
  };

  const move = (id: string, dir: -1 | 1) => {
    const order: KanbanCard['col'][] = ['todo', 'doing', 'done'];
    setCards((p) =>
      p.map((c) => {
        if (c.id !== id) return c;
        const nextIdx = Math.max(0, Math.min(2, order.indexOf(c.col) + dir));
        return { ...c, col: order[nextIdx] };
      }),
    );
  };

  const columns: { id: KanbanCard['col']; title: string }[] = [
    { id: 'todo', title: 'To Do' },
    { id: 'doing', title: 'In Progress' },
    { id: 'done', title: 'Done' },
  ];

  return (
    <div className="flex flex-col gap-gutter-md">
      <form onSubmit={addCard} className="flex gap-2 max-w-md">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New task card..."
          className={inputCls}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap"
        >
          Add Card
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        {columns.map((col) => {
          const items = cards.filter((c) => c.col === col.id);
          return (
            <div key={col.id} className={`${cardCls} flex flex-col gap-gutter-sm`}>
              <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
                <h2 className="font-title text-title-sm">{col.title}</h2>
                <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                  {items.length}
                </span>
              </div>
              <div className="flex flex-col gap-2 min-h-[140px]">
                {items.map((card) => (
                  <div
                    key={card.id}
                    className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
                  >
                    <span className="font-body text-body-sm">{card.title}</span>
                    <div className="flex items-center justify-between text-label-sm">
                      <div className="flex items-center gap-2">
                        {col.id !== 'todo' && (
                          <button type="button" onClick={() => move(card.id, -1)} className="hover:text-light-primary">
                            ← Move
                          </button>
                        )}
                        {col.id !== 'done' && (
                          <button type="button" onClick={() => move(card.id, 1)} className="hover:text-light-primary">
                            Move →
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCards((p) => p.filter((x) => x.id !== card.id))}
                        className="text-light-error"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 34. Habit Tracker */
interface HabitRow {
  id: string;
  name: string;
  days: boolean[];
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const HabitTracker: React.FC = () => {
  const [habits, setHabits] = useState<HabitRow[]>(() => {
    try {
      const saved = localStorage.getItem('alltools_habits');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      { id: 'h1', name: 'Read 20 pages', days: [true, true, true, false, true, false, false] },
      { id: 'h2', name: '30m Exercise', days: [true, false, true, true, false, false, false] },
    ];
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('alltools_habits', JSON.stringify(habits));
    } catch {
      // ignore
    }
  }, [habits]);

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setHabits((p) => [...p, { id: String(Date.now()), name: draft.trim(), days: Array(7).fill(false) }]);
    setDraft('');
  };

  const toggleDay = (id: string, idx: number) => {
    setHabits((p) =>
      p.map((h) =>
        h.id === id ? { ...h, days: h.days.map((d, i) => (i === idx ? !d : d)) } : h,
      ),
    );
  };

  return (
    <div className={`${cardCls} flex flex-col gap-gutter-md overflow-x-auto`}>
      <form onSubmit={addHabit} className="flex gap-2 max-w-md">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a weekly habit..."
          className={inputCls}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap"
        >
          Add
        </button>
      </form>

      <table className="w-full text-left border-collapse min-w-[540px]">
        <thead>
          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface-variant">
            <th className="py-2 pr-4">Habit</th>
            {DAYS.map((d) => (
              <th key={d} className="py-2 text-center w-12">
                {d}
              </th>
            ))}
            <th className="py-2 text-right">Weekly</th>
            <th className="py-2 text-right w-10"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {habits.map((h) => {
            const doneCount = h.days.filter(Boolean).length;
            return (
              <tr key={h.id}>
                <td className="py-3 pr-4 font-title text-title-sm">{h.name}</td>
                {h.days.map((done, i) => (
                  <td key={i} className="py-3 text-center">
                    <button
                      type="button"
                      onClick={() => toggleDay(h.id, i)}
                      aria-label={`${h.name} ${DAYS[i]}`}
                      className={`w-7 h-7 rounded border inline-flex items-center justify-center transition-colors ${
                        done
                          ? 'bg-light-primary dark:bg-dark-primary-container text-white border-transparent'
                          : 'border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      {done && <span className="material-symbols-outlined text-[16px]">check</span>}
                    </button>
                  </td>
                ))}
                <td className="py-3 text-right font-mono text-mono-sm tabular-nums">{doneCount}/7</td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setHabits((p) => p.filter((x) => x.id !== h.id))}
                    className="text-light-on-surface-variant hover:text-light-error"
                    aria-label="Remove habit"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
