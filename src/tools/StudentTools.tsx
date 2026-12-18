import React, { useEffect, useMemo, useState } from 'react';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

/* Safe math evaluator (recursive descent, no eval) */
function evaluateMath(expr: string, degMode: boolean): number {
  const cleaned = expr.replace(/\s+/g, '');
  let pos = 0;

  const peek = () => cleaned[pos];
  const consume = () => cleaned[pos++];

  const toRad = (v: number) => (degMode ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (degMode ? (v * 180) / Math.PI : v);

  function parseExpression(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const rhs = parsePower();
      if (op === '*') val *= rhs;
      else if (op === '/') {
        if (rhs === 0) throw new Error('Division by zero');
        val /= rhs;
      } else {
        val %= rhs;
      }
    }
    return val;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      consume();
      return val;
    }

    if (/[a-zA-Z]/.test(peek() || '')) {
      let ident = '';
      while (/[a-zA-Z]/.test(peek() || '')) ident += consume();
      if (ident === 'pi' || ident === 'PI') return Math.PI;
      if (ident === 'e') return Math.E;
      if (peek() !== '(') throw new Error(`Expected '(' after ${ident}`);
      consume();
      const arg = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      consume();
      switch (ident) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan':
          return Math.tan(toRad(arg));
        case 'asin':
          return fromRad(Math.asin(arg));
        case 'acos':
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          if (arg < 0) throw new Error('Negative sqrt');
          return Math.sqrt(arg);
        case 'log':
          if (arg <= 0) throw new Error('Non-positive log');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('Non-positive ln');
          return Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        default:
          throw new Error(`Unknown function: ${ident}`);
      }
    }

    let numStr = '';
    while (/[0-9.]/.test(peek() || '')) numStr += consume();
    if (!numStr) throw new Error('Unexpected token');
    const num = Number(numStr);
    if (Number.isNaN(num)) throw new Error('Invalid number');
    return num;
  }

  const res = parseExpression();
  if (pos < cleaned.length) throw new Error('Unexpected trailing input');
  return res;
}

/* 35. Scientific Calculator */
export const ScientificCalculator: React.FC = () => {
  const [expr, setExpr] = useState('sin(30) + sqrt(144)');
  const [degMode, setDegMode] = useState(true);
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const compute = () => {
    try {
      const val = evaluateMath(expr, degMode);
      const formatted = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(10)));
      setError(null);
      setHistory((p) => [{ expr, res: formatted }, ...p].slice(0, 12));
      setExpr(formatted);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const append = (tok: string) => {
    setError(null);
    setExpr((p) => p + tok);
  };

  const keys = [
    ['sin(', 'cos(', 'tan(', 'sqrt(', 'C'],
    ['ln(', 'log(', '(', ')', '/'],
    ['7', '8', '9', '*', '^'],
    ['4', '5', '6', '-', 'pi'],
    ['1', '2', '3', '+', 'e'],
    ['0', '.', '%', 'DEL', '='],
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-md`}>
        <div className="flex items-center justify-between">
          <div className="inline-flex p-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {[
              { label: 'DEG', val: true },
              { label: 'RAD', val: false },
            ].map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => setDegMode(m.val)}
                className={`px-3 py-1 rounded-sm font-mono text-mono-sm ${
                  degMode === m.val
                    ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          {error && <span className="font-label text-label-sm text-light-error">{error}</span>}
        </div>

        <input
          value={expr}
          onChange={(e) => {
            setError(null);
            setExpr(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') compute();
          }}
          className={`${inputCls} font-mono text-xl text-right py-3`}
        />

        <div className="grid grid-cols-5 gap-2">
          {keys.flat().map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (k === '=') compute();
                else if (k === 'C') {
                  setExpr('');
                  setError(null);
                } else if (k === 'DEL') {
                  setExpr((p) => p.slice(0, -1));
                } else {
                  append(k);
                }
              }}
              className={`py-2.5 rounded font-mono text-mono-md transition-colors ${
                k === '='
                  ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-semibold'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-sm">History</h2>
          <button type="button" onClick={() => setHistory([])} className="font-label text-label-sm text-light-on-surface-variant">
            Clear
          </button>
        </div>
        {history.length === 0 ? (
          <p className="text-body-sm text-light-on-surface-variant py-6 text-center">
            Evaluated expressions appear here.
          </p>
        ) : (
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {history.map((h, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setExpr(h.res)}
                className="w-full text-left py-2 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container px-1 rounded"
              >
                <div className="font-mono text-mono-sm text-light-on-surface-variant truncate">{h.expr}</div>
                <div className="font-mono text-mono-md font-medium tabular-nums">= {h.res}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* 36. Percentage Calculator */
export const PercentageCalculator: React.FC = () => {
  const [p1, setP1] = useState(15);
  const [v1, setV1] = useState(240);

  const [x2, setX2] = useState(45);
  const [y2, setY2] = useState(180);

  const [from3, setFrom3] = useState(120);
  const [to3, setTo3] = useState(150);

  const res1 = ((p1 / 100) * v1).toFixed(2);
  const res2 = y2 === 0 ? '—' : ((x2 / y2) * 100).toFixed(2);
  const res3 = from3 === 0 ? '—' : (((to3 - from3) / from3) * 100).toFixed(2);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-sm">What is X% of Y?</h2>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-label-sm mb-1">Percent (%)</label>
            <input type="number" value={p1} onChange={(e) => setP1(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
          </div>
          <div>
            <label className="block text-label-sm mb-1">Value (Y)</label>
            <input type="number" value={v1} onChange={(e) => setV1(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
          </div>
        </div>
        <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-label-sm text-light-on-surface-variant">Result</div>
          <div className="font-headline text-headline-md font-mono tabular-nums text-light-primary dark:text-dark-primary">
            {res1}
          </div>
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-sm">X is what % of Y?</h2>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-label-sm mb-1">Part (X)</label>
            <input type="number" value={x2} onChange={(e) => setX2(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
          </div>
          <div>
            <label className="block text-label-sm mb-1">Total (Y)</label>
            <input type="number" value={y2} onChange={(e) => setY2(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
          </div>
        </div>
        <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-label-sm text-light-on-surface-variant">Percentage</div>
          <div className="font-headline text-headline-md font-mono tabular-nums text-light-primary dark:text-dark-primary">
            {res2}%
          </div>
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-sm">Percentage Change</h2>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-label-sm mb-1">From</label>
            <input type="number" value={from3} onChange={(e) => setFrom3(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
          </div>
          <div>
            <label className="block text-label-sm mb-1">To</label>
            <input type="number" value={to3} onChange={(e) => setTo3(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
          </div>
        </div>
        <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-label-sm text-light-on-surface-variant">Change</div>
          <div className="font-headline text-headline-md font-mono tabular-nums text-light-primary dark:text-dark-primary">
            {Number(res3) > 0 ? `+${res3}%` : `${res3}%`}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 37. GPA Calculator */
const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  F: 0.0,
};

interface CourseRow {
  id: string;
  name: string;
  grade: string;
  credits: number;
}

export const GpaCalculator: React.FC = () => {
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: 'c1', name: 'Algorithms', grade: 'A', credits: 4 },
    { id: 'c2', name: 'Linear Algebra', grade: 'A-', credits: 3 },
    { id: 'c3', name: 'Technical Writing', grade: 'B+', credits: 3 },
  ]);
  const [priorGpa, setPriorGpa] = useState(3.5);
  const [priorCredits, setPriorCredits] = useState(30);

  const summary = useMemo(() => {
    const semCredits = courses.reduce((a, c) => a + (c.credits || 0), 0);
    const semPoints = courses.reduce((a, c) => a + (c.credits || 0) * (GRADE_POINTS[c.grade] ?? 0), 0);
    const semGpa = semCredits > 0 ? semPoints / semCredits : 0;
    const totalCredits = semCredits + priorCredits;
    const totalPoints = semPoints + priorGpa * priorCredits;
    const cumGpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
    return { semCredits, semGpa, totalCredits, cumGpa };
  }, [courses, priorGpa, priorCredits]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-md`}>
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md">Semester Courses</h2>
          <button
            type="button"
            onClick={() =>
              setCourses((p) => [...p, { id: String(Date.now()), name: 'New Course', grade: 'A', credits: 3 }])
            }
            className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            + Add Course
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {courses.map((c) => (
            <div key={c.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={c.name}
                onChange={(e) =>
                  setCourses((p) => p.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))
                }
                placeholder="Course name"
                className={`${inputCls} col-span-6`}
              />
              <select
                value={c.grade}
                onChange={(e) =>
                  setCourses((p) => p.map((x) => (x.id === c.id ? { ...x, grade: e.target.value } : x)))
                }
                className={`${inputCls} col-span-3`}
              >
                {Object.keys(GRADE_POINTS).map((g) => (
                  <option key={g} value={g}>
                    {g} ({GRADE_POINTS[g].toFixed(1)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0.5}
                max={12}
                step={0.5}
                value={c.credits}
                onChange={(e) =>
                  setCourses((p) => p.map((x) => (x.id === c.id ? { ...x, credits: Number(e.target.value) } : x)))
                }
                className={`${inputCls} col-span-2 font-mono tabular-nums`}
              />
              <button
                type="button"
                onClick={() => setCourses((p) => p.filter((x) => x.id !== c.id))}
                className="col-span-1 text-light-error flex justify-center"
                aria-label="Remove course"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">GPA Summary</h2>
        <div className="p-4 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="font-label text-label-sm text-light-on-surface-variant">Semester GPA</div>
          <div className="font-headline text-display-lg font-mono tabular-nums text-light-primary dark:text-dark-primary">
            {summary.semGpa.toFixed(2)}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {summary.semCredits} credits this term
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-label-sm mb-1">Prior GPA</label>
            <input
              type="number"
              step={0.01}
              min={0}
              max={4}
              value={priorGpa}
              onChange={(e) => setPriorGpa(Number(e.target.value))}
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className="block text-label-sm mb-1">Prior Credits</label>
            <input
              type="number"
              min={0}
              value={priorCredits}
              onChange={(e) => setPriorCredits(Number(e.target.value))}
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <span className="font-title text-title-sm">Cumulative GPA</span>
          <span className="font-headline text-headline-md font-mono tabular-nums">
            {summary.cumGpa.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

/* 38. Unit Converter */
const UNIT_DEFS: Record<string, { label: string; units: Record<string, number> }> = {
  length: {
    label: 'Length (base: meters)',
    units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  },
  mass: {
    label: 'Mass (base: grams)',
    units: { g: 1, kg: 1000, mg: 0.001, lb: 453.59237, oz: 28.34952 },
  },
  volume: {
    label: 'Volume (base: liters)',
    units: { L: 1, mL: 0.001, gal: 3.78541, qt: 0.94635, cup: 0.23659 },
  },
  data: {
    label: 'Data (base: bytes)',
    units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
  },
};

export const UnitConverter: React.FC = () => {
  const [category, setCategory] = useState<'length' | 'mass' | 'volume' | 'data' | 'temp'>('length');
  const [value, setValue] = useState(10);
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  const unitKeys = useMemo(
    () => (category === 'temp' ? ['C', 'F', 'K'] : Object.keys(UNIT_DEFS[category].units)),
    [category],
  );

  const changeCategory = (next: typeof category) => {
    setCategory(next);
    const keys = next === 'temp' ? ['C', 'F', 'K'] : Object.keys(UNIT_DEFS[next].units);
    setFromUnit(keys[0]);
    setToUnit(keys[1] || keys[0]);
  };

  const converted = useMemo(() => {
    if (category === 'temp') {
      let celsius = value;
      if (fromUnit === 'F') celsius = ((value - 32) * 5) / 9;
      else if (fromUnit === 'K') celsius = value - 273.15;
      if (toUnit === 'C') return celsius;
      if (toUnit === 'F') return (celsius * 9) / 5 + 32;
      return celsius + 273.15;
    }
    const map = UNIT_DEFS[category].units;
    const base = value * (map[fromUnit] ?? 1);
    return base / (map[toUnit] ?? 1);
  }, [category, value, fromUnit, toUnit]);

  return (
    <div className={`${cardCls} max-w-2xl flex flex-col gap-gutter-md`}>
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'length', label: 'Length' },
          { id: 'mass', label: 'Mass' },
          { id: 'volume', label: 'Volume' },
          { id: 'temp', label: 'Temperature' },
          { id: 'data', label: 'Data' },
        ].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => changeCategory(c.id as typeof category)}
            className={`px-3 py-1.5 rounded font-label text-label-md ${
              category === c.id
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container'
                : 'border border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-end">
        <div className="flex flex-col gap-2">
          <label className="font-label text-label-sm">From</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className={`${inputCls} font-mono tabular-nums`}
            />
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono"
            >
              {unitKeys.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-label text-label-sm">To</label>
          <div className="flex gap-2">
            <input
              readOnly
              value={Number.isFinite(converted) ? Number(converted.toFixed(6)) : '—'}
              className={`${inputCls} font-mono tabular-nums`}
            />
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono"
            >
              {unitKeys.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 39. Study Timetable Generator */
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_SLOTS = ['Morning (9–11)', 'Afternoon (2–4)', 'Evening (7–9)'];

export const StudyTimetableGenerator: React.FC = () => {
  const [subjectsInput, setSubjectsInput] = useState('Mathematics, Computer Science, Physics, Literature');
  const [grid, setGrid] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('alltools_study_timetable');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { 'Mon-Morning (9–11)': 'Mathematics', 'Tue-Afternoon (2–4)': 'Computer Science' };
  });

  useEffect(() => {
    try {
      localStorage.setItem('alltools_study_timetable', JSON.stringify(grid));
    } catch {
      // ignore
    }
  }, [grid]);

  const subjects = subjectsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const autoFill = () => {
    if (subjects.length === 0) return;
    const next: Record<string, string> = {};
    let idx = 0;
    WEEK_DAYS.forEach((d) => {
      TIME_SLOTS.forEach((slot) => {
        if (d === 'Sun' && slot === 'Evening (7–9)') return;
        next[`${d}-${slot}`] = subjects[idx % subjects.length];
        idx++;
      });
    });
    setGrid(next);
  };

  return (
    <div className={`${cardCls} flex flex-col gap-gutter-md overflow-x-auto`}>
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="block font-label text-label-sm mb-1">Subjects (comma separated)</label>
          <input value={subjectsInput} onChange={(e) => setSubjectsInput(e.target.value)} className={inputCls} />
        </div>
        <button
          type="button"
          onClick={autoFill}
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap"
        >
          Auto-Generate Schedule
        </button>
        <button
          type="button"
          onClick={() => setGrid({})}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
        >
          Clear
        </button>
      </div>

      <table className="w-full border-collapse text-left min-w-[680px]">
        <thead>
          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant">
            <th className="py-2 pr-3">Time Slot</th>
            {WEEK_DAYS.map((d) => (
              <th key={d} className="py-2 px-1.5">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {TIME_SLOTS.map((slot) => (
            <tr key={slot}>
              <td className="py-2.5 pr-3 font-label text-label-sm whitespace-nowrap">{slot}</td>
              {WEEK_DAYS.map((d) => {
                const key = `${d}-${slot}`;
                return (
                  <td key={key} className="py-2 px-1">
                    <input
                      value={grid[key] || ''}
                      onChange={(e) => setGrid((p) => ({ ...p, [key]: e.target.value }))}
                      placeholder="—"
                      className="w-full px-2 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* 40. Exam Countdown */
interface ExamItem {
  id: string;
  subject: string;
  date: string;
}

export const ExamCountdown: React.FC = () => {
  const defaultDate = new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 16);
  const [exams, setExams] = useState<ExamItem[]>(() => {
    try {
      const saved = localStorage.getItem('alltools_exams');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [{ id: 'e1', subject: 'Final Mathematics Exam', date: defaultDate }];
  });
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('alltools_exams', JSON.stringify(exams));
    } catch {
      // ignore
    }
  }, [exams]);

  const addExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !date) return;
    setExams((p) => [...p, { id: String(Date.now()), subject: subject.trim(), date }]);
    setSubject('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <form onSubmit={addExam} className={`${cardCls} flex flex-col sm:flex-row gap-2`}>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Exam subject (e.g. Organic Chemistry)..."
          className={`${inputCls} flex-1`}
        />
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={`${inputCls} sm:w-56`}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap"
        >
          Add Exam
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {exams.map((ex) => {
          const target = new Date(ex.date).getTime();
          const diff = Math.max(0, target - nowMs);
          const days = Math.floor(diff / 86400000);
          const hrs = Math.floor((diff % 86400000) / 3600000);
          const mins = Math.floor((diff % 3600000) / 60000);
          const secs = Math.floor((diff % 60000) / 1000);
          return (
            <div key={ex.id} className={`${cardCls} flex items-center justify-between gap-gutter-md`}>
              <div>
                <h2 className="font-title text-title-md">{ex.subject}</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mb-2">
                  {new Date(ex.date).toLocaleString()}
                </p>
                <div className="font-mono text-headline-md tabular-nums text-light-primary dark:text-dark-primary">
                  {days}d {String(hrs).padStart(2, '0')}h {String(mins).padStart(2, '0')}m {String(secs).padStart(2, '0')}s
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExams((p) => p.filter((x) => x.id !== ex.id))}
                aria-label="Delete exam"
                className="text-light-on-surface-variant hover:text-light-error"
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
