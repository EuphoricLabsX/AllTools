import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { useApp } from '../context/AppContext';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

/* 47. Password Generator (Cryptographic CSPRNG) */
export const PasswordGenerator: React.FC = () => {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');

  const generate = () => {
    let charset = '';
    if (upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (numbers) charset += '0123456789';
    if (symbols) charset += '!@#$%^&*()-_=+[]{}|;:,.<>?';
    if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz0123456789';

    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += charset[arr[i] % charset.length];
    }
    setPassword(out);
  };

  useEffect(() => {
    generate();
  }, [length, upper, lower, numbers, symbols]);

  const poolSize =
    (upper ? 26 : 0) + (lower ? 26 : 0) + (numbers ? 10 : 0) + (symbols ? 26 : 0) || 36;
  const entropy = Math.round(length * Math.log2(poolSize));
  const strengthLabel = entropy >= 80 ? 'Strong' : entropy >= 50 ? 'Moderate' : 'Weak';

  return (
    <div className={`${cardCls} max-w-2xl flex flex-col gap-gutter-md`}>
      <div className="p-4 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
        <span className="font-mono text-title-md break-all select-all">{password}</span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={generate}
            aria-label="Regenerate password"
            className="p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
          </button>
          <CopyButton text={password} />
        </div>
      </div>

      <div className="flex items-center justify-between text-body-sm">
        <span>
          Strength: <strong className={entropy >= 80 ? 'text-success' : 'text-warning'}>{strengthLabel}</strong>
        </span>
        <span className="font-mono tabular-nums text-light-on-surface-variant">{entropy} bits of entropy</span>
      </div>

      <div>
        <div className="flex justify-between font-label text-label-sm mb-1">
          <span>Length</span>
          <span className="font-mono tabular-nums">{length} characters</span>
        </div>
        <input
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Uppercase (A-Z)', checked: upper, set: setUpper },
          { label: 'Lowercase (a-z)', checked: lower, set: setLower },
          { label: 'Numbers (0-9)', checked: numbers, set: setNumbers },
          { label: 'Symbols (!@#$)', checked: symbols, set: setSymbols },
        ].map((opt) => (
          <label key={opt.label} className="inline-flex items-center gap-2 text-body-sm cursor-pointer">
            <input type="checkbox" checked={opt.checked} onChange={(e) => opt.set(e.target.checked)} />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

/* 48. Timezone Converter */
const TIMEZONES = [
  { label: 'UTC', zone: 'UTC' },
  { label: 'New York (EST/EDT)', zone: 'America/New_York' },
  { label: 'Los Angeles (PST/PDT)', zone: 'America/Los_Angeles' },
  { label: 'London (GMT/BST)', zone: 'Europe/London' },
  { label: 'Berlin (CET/CEST)', zone: 'Europe/Berlin' },
  { label: 'Mumbai / Delhi (IST)', zone: 'Asia/Kolkata' },
  { label: 'Tokyo (JST)', zone: 'Asia/Tokyo' },
  { label: 'Sydney (AEST/AEDT)', zone: 'Australia/Sydney' },
];

export const TimezoneConverter: React.FC = () => {
  const { preferences } = useApp();
  const [dateTime, setDateTime] = useState(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });

  const baseDate = useMemo(() => {
    const d = new Date(dateTime);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [dateTime]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={`${cardCls} max-w-md`}>
        <label className="block font-label text-label-sm mb-1">Local Reference Date &amp; Time</label>
        <input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className={inputCls} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        {TIMEZONES.map((tz) => (
          <div key={tz.zone} className={cardCls}>
            <div className="font-label text-label-sm text-light-on-surface-variant">{tz.label}</div>
            <div className="font-headline text-headline-md font-mono tabular-nums mt-1">
              {baseDate.toLocaleTimeString([], {
                timeZone: tz.zone,
                hour: '2-digit',
                minute: '2-digit',
                hour12: !preferences.clock24h,
              })}
            </div>
            <div className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              {baseDate.toLocaleDateString([], { timeZone: tz.zone, weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 49. Currency Converter */
const RATES_USD: Record<string, { name: string; rate: number }> = {
  USD: { name: 'US Dollar', rate: 1 },
  EUR: { name: 'Euro', rate: 0.92 },
  GBP: { name: 'British Pound', rate: 0.79 },
  INR: { name: 'Indian Rupee', rate: 84.5 },
  JPY: { name: 'Japanese Yen', rate: 153.2 },
  CAD: { name: 'Canadian Dollar', rate: 1.39 },
  AUD: { name: 'Australian Dollar', rate: 1.53 },
  CHF: { name: 'Swiss Franc', rate: 0.88 },
  SGD: { name: 'Singapore Dollar', rate: 1.34 },
  AED: { name: 'UAE Dirham', rate: 3.67 },
};

export const CurrencyConverter: React.FC = () => {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');

  const usdVal = amount / (RATES_USD[from]?.rate || 1);
  const converted = usdVal * (RATES_USD[to]?.rate || 1);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={`${cardCls} max-w-2xl flex flex-col gap-gutter-md`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm items-end">
          <div>
            <label className="block font-label text-label-sm mb-1">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">From</label>
            <select value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls}>
              {Object.entries(RATES_USD).map(([code, meta]) => (
                <option key={code} value={code}>
                  {code} — {meta.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">To</label>
            <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls}>
              {Object.entries(RATES_USD).map(([code, meta]) => (
                <option key={code} value={code}>
                  {code} — {meta.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-baseline justify-between">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {amount} {from} equals (indicative reference rates)
          </span>
          <span className="font-headline text-headline-lg font-mono tabular-nums text-light-primary dark:text-dark-primary">
            {converted.toFixed(2)} {to}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
        {Object.entries(RATES_USD).map(([code, meta]) => (
          <div key={code} className={`${cardCls} p-gutter-md`}>
            <div className="font-label text-label-sm text-light-on-surface-variant">{code}</div>
            <div className="font-mono text-title-sm tabular-nums mt-1">
              {(usdVal * meta.rate).toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 50. Age Calculator */
export const AgeCalculator: React.FC = () => {
  const [birthDate, setBirthDate] = useState('2000-06-15');
  const [asOfDate, setAsOfDate] = useState(() => new Date().toISOString().slice(0, 10));

  const calc = useMemo(() => {
    const b = new Date(birthDate);
    const t = new Date(asOfDate);
    if (Number.isNaN(b.getTime()) || Number.isNaN(t.getTime()) || b > t) {
      return null;
    }
    let years = t.getFullYear() - b.getFullYear();
    let months = t.getMonth() - b.getMonth();
    let days = t.getDate() - b.getDate();

    if (days < 0) {
      const prevMonth = new Date(t.getFullYear(), t.getMonth(), 0).getDate();
      days += prevMonth;
      months--;
    }
    if (months < 0) {
      months += 12;
      years--;
    }

    const totalDays = Math.floor((t.getTime() - b.getTime()) / 86400000);
    const nextBday = new Date(t.getFullYear(), b.getMonth(), b.getDate());
    if (nextBday < t) nextBday.setFullYear(t.getFullYear() + 1);
    const daysUntilBday = Math.ceil((nextBday.getTime() - t.getTime()) / 86400000);

    return { years, months, days, totalDays, daysUntilBday };
  }, [birthDate, asOfDate]);

  return (
    <div className={`${cardCls} max-w-2xl flex flex-col gap-gutter-lg`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <div>
          <label className="block font-label text-label-sm mb-1">Date of Birth</label>
          <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Calculate As Of</label>
          <input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)} className={inputCls} />
        </div>
      </div>

      {calc ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Exact Age</div>
            <div className="font-headline text-headline-md font-mono tabular-nums mt-1">
              {calc.years}y {calc.months}m {calc.days}d
            </div>
          </div>
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Total Days Lived</div>
            <div className="font-headline text-headline-md font-mono tabular-nums mt-1">
              {calc.totalDays.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Next Birthday</div>
            <div className="font-headline text-headline-md font-mono tabular-nums mt-1">
              {calc.daysUntilBday} days
            </div>
          </div>
        </div>
      ) : (
        <p className="text-body-sm text-light-error">Birth date must be before the target date.</p>
      )}
    </div>
  );
};

/* 51. Stopwatch */
export const Stopwatch: React.FC = () => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsedMs;
    let raf = 0;
    const tick = () => {
      setElapsedMs(performance.now() - startRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const fmt = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const centis = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
  };

  return (
    <div className={`${cardCls} max-w-xl mx-auto flex flex-col items-center gap-gutter-lg`}>
      <div className="font-mono text-6xl font-medium tabular-nums py-2">{fmt(elapsedMs)}</div>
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
          onClick={() => setLaps((p) => [elapsedMs, ...p])}
          disabled={elapsedMs === 0}
          className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg disabled:opacity-40"
        >
          Lap
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setElapsedMs(0);
            setLaps([]);
          }}
          className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
        >
          Reset
        </button>
      </div>

      {laps.length > 0 && (
        <div className="w-full divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant pt-2 max-h-60 overflow-y-auto">
          {laps.map((lap, idx) => (
            <div key={idx} className="py-2 flex justify-between font-mono text-mono-md tabular-nums">
              <span className="text-light-on-surface-variant">Lap {laps.length - idx}</span>
              <span>{fmt(lap)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 52. Digital Clock */
export const DigitalClock: React.FC = () => {
  const { preferences } = useApp();
  const [use24h, setUse24h] = useState(preferences.clock24h);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 250);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={`${cardCls} flex flex-col items-center text-center gap-gutter-sm py-10`}>
        <div className="font-mono text-5xl sm:text-7xl font-medium tabular-nums">
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: !use24h })}
        </div>
        <div className="font-body text-title-md text-light-on-surface-variant">
          {now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        <button
          type="button"
          onClick={() => setUse24h((v) => !v)}
          className="mt-2 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
        >
          Switch to {use24h ? '12-hour' : '24-hour'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        {[
          { city: 'London', zone: 'Europe/London' },
          { city: 'New York', zone: 'America/New_York' },
          { city: 'Tokyo', zone: 'Asia/Tokyo' },
        ].map((c) => (
          <div key={c.city} className={cardCls}>
            <div className="font-label text-label-sm text-light-on-surface-variant">{c.city}</div>
            <div className="font-headline text-headline-md font-mono tabular-nums mt-1">
              {now.toLocaleTimeString([], { timeZone: c.zone, hour: '2-digit', minute: '2-digit', hour12: !use24h })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 53. Date Difference Calculator */
export const DateDifferenceCalculator: React.FC = () => {
  const [start, setStart] = useState('2026-01-01');
  const [end, setEnd] = useState('2026-12-31');

  const diff = useMemo(() => {
    const d1 = new Date(start);
    const d2 = new Date(end);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;
    const min = d1 < d2 ? d1 : d2;
    const max = d1 < d2 ? d2 : d1;
    const totalDays = Math.round((max.getTime() - min.getTime()) / 86400000);
    let weekdays = 0;
    const cur = new Date(min);
    while (cur < max) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) weekdays++;
      cur.setDate(cur.getDate() + 1);
    }
    return { totalDays, weeks: (totalDays / 7).toFixed(1), weekdays, weekends: totalDays - weekdays };
  }, [start, end]);

  return (
    <div className={`${cardCls} max-w-2xl flex flex-col gap-gutter-lg`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <div>
          <label className="block font-label text-label-sm mb-1">Start Date</label>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">End Date</label>
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} />
        </div>
      </div>

      {diff && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Calendar Days</div>
            <div className="font-headline text-headline-md font-mono tabular-nums">{diff.totalDays}</div>
          </div>
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Weeks</div>
            <div className="font-headline text-headline-md font-mono tabular-nums">{diff.weeks}</div>
          </div>
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Weekdays</div>
            <div className="font-headline text-headline-md font-mono tabular-nums">{diff.weekdays}</div>
          </div>
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Weekend Days</div>
            <div className="font-headline text-headline-md font-mono tabular-nums">{diff.weekends}</div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 54. Tip & Split Calculator */
export const TipSplitCalculator: React.FC = () => {
  const [bill, setBill] = useState(86.5);
  const [tipPct, setTipPct] = useState(15);
  const [people, setPeople] = useState(3);

  const tipAmount = (bill * tipPct) / 100;
  const total = bill + tipAmount;
  const perPerson = people > 0 ? total / people : total;

  return (
    <div className={`${cardCls} max-w-xl flex flex-col gap-gutter-md`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <div>
          <label className="block font-label text-label-sm mb-1">Bill Subtotal ($)</label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={bill}
            onChange={(e) => setBill(Math.max(0, Number(e.target.value)))}
            className={`${inputCls} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Split Between (People)</label>
          <input
            type="number"
            min={1}
            max={50}
            value={people}
            onChange={(e) => setPeople(Math.max(1, Number(e.target.value)))}
            className={`${inputCls} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div>
        <label className="block font-label text-label-sm mb-1">Tip Percentage ({tipPct}%)</label>
        <div className="flex flex-wrap gap-2">
          {[10, 15, 18, 20, 25].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setTipPct(p)}
              className={`px-3 py-1.5 rounded font-mono text-mono-sm ${
                tipPct === p
                  ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container'
                  : 'border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              {p}%
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-gutter-md pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <div className="font-label text-label-sm text-light-on-surface-variant">Tip</div>
          <div className="font-headline text-headline-md font-mono tabular-nums">${tipAmount.toFixed(2)}</div>
        </div>
        <div>
          <div className="font-label text-label-sm text-light-on-surface-variant">Total</div>
          <div className="font-headline text-headline-md font-mono tabular-nums">${total.toFixed(2)}</div>
        </div>
        <div>
          <div className="font-label text-label-sm text-light-on-surface-variant">Per Person</div>
          <div className="font-headline text-headline-md font-mono tabular-nums text-light-primary dark:text-dark-primary">
            ${perPerson.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 55. Random Number & Picker */
export const RandomPicker: React.FC = () => {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [numResult, setNumResult] = useState<number>(42);
  const [itemsText, setItemsText] = useState('Pizza\nTacos\nSushi\nPasta\nRamen');
  const [pickedItem, setPickedItem] = useState<string>('Sushi');

  const rollNumber = () => {
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    const span = hi - lo + 1;
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    setNumResult(lo + (arr[0] % span));
  };

  const pickFromList = () => {
    const list = itemsText.split('\n').map((s) => s.trim()).filter(Boolean);
    if (list.length === 0) return;
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    setPickedItem(list[arr[0] % list.length]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Random Number Generator</h2>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-label text-label-sm mb-1">Min</label>
            <input type="number" value={min} onChange={(e) => setMin(Number(e.target.value))} className={`${inputCls} font-mono`} />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Max</label>
            <input type="number" value={max} onChange={(e) => setMax(Number(e.target.value))} className={`${inputCls} font-mono`} />
          </div>
        </div>
        <div className="flex items-center justify-between pt-2">
          <span className="font-headline text-display-lg font-mono tabular-nums text-light-primary dark:text-dark-primary">
            {numResult}
          </span>
          <button
            type="button"
            onClick={rollNumber}
            className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Generate
          </button>
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Random List Picker</h2>
        <textarea rows={5} value={itemsText} onChange={(e) => setItemsText(e.target.value)} className={inputCls} />
        <div className="flex items-center justify-between">
          <div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Selected Winner</div>
            <div className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              {pickedItem}
            </div>
          </div>
          <button
            type="button"
            onClick={pickFromList}
            className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Pick One
          </button>
        </div>
      </div>
    </div>
  );
};

/* 56. Discount & Tax Calculator */
export const DiscountCalculator: React.FC = () => {
  const [price, setPrice] = useState(120);
  const [discount1, setDiscount1] = useState(20);
  const [discount2, setDiscount2] = useState(10);
  const [tax, setTax] = useState(8);

  const afterD1 = price * (1 - discount1 / 100);
  const afterD2 = afterD1 * (1 - discount2 / 100);
  const taxAmt = afterD2 * (tax / 100);
  const finalPrice = afterD2 + taxAmt;
  const saved = price - afterD2;

  return (
    <div className={`${cardCls} max-w-2xl flex flex-col gap-gutter-md`}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
        <div>
          <label className="block font-label text-label-sm mb-1">Original Price ($)</label>
          <input type="number" min={0} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} className={`${inputCls} font-mono`} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Discount (%)</label>
          <input type="number" min={0} max={100} value={discount1} onChange={(e) => setDiscount1(Math.max(0, Number(e.target.value)))} className={`${inputCls} font-mono`} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Extra Off (%)</label>
          <input type="number" min={0} max={100} value={discount2} onChange={(e) => setDiscount2(Math.max(0, Number(e.target.value)))} className={`${inputCls} font-mono`} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Sales Tax (%)</label>
          <input type="number" min={0} max={100} value={tax} onChange={(e) => setTax(Math.max(0, Number(e.target.value)))} className={`${inputCls} font-mono`} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-gutter-md pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <div className="font-label text-label-sm text-light-on-surface-variant">You Save</div>
          <div className="font-headline text-headline-md font-mono tabular-nums text-success">
            ${saved.toFixed(2)}
          </div>
        </div>
        <div>
          <div className="font-label text-label-sm text-light-on-surface-variant">Tax Amount</div>
          <div className="font-headline text-headline-md font-mono tabular-nums">${taxAmt.toFixed(2)}</div>
        </div>
        <div>
          <div className="font-label text-label-sm text-light-on-surface-variant">Final Total</div>
          <div className="font-headline text-headline-md font-mono tabular-nums text-light-primary dark:text-dark-primary">
            ${finalPrice.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};
