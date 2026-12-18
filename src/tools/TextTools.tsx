import React, { useMemo, useState } from 'react';
import { CopyButton } from '../components/CopyButton';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

/* 20. Word Counter */
export const WordCounter: React.FC = () => {
  const [text, setText] = useState(
    'AllTools brings 56 practical utilities into one fast workspace. Write, format, calculate, and convert directly inside your browser with zero clutter.',
  );

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = text.trim()
      ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = text.trim()
      ? text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readSeconds = Math.ceil((words.length / 200) * 60);
    const speakSeconds = Math.ceil((words.length / 130) * 60);

    const freq: Record<string, number> = {};
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean.length > 2) freq[clean] = (freq[clean] || 0) + 1;
    });
    const topWords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { words: words.length, chars, charsNoSpaces, sentences, paragraphs, readSeconds, speakSeconds, topWords };
  }, [text]);

  const fmtTime = (sec: number) => {
    if (sec === 0) return '0s';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-gutter-md">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.chars },
          { label: 'No Spaces', value: stats.charsNoSpaces },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Paragraphs', value: stats.paragraphs },
          { label: 'Reading Time', value: fmtTime(stats.readSeconds) },
        ].map((m) => (
          <div key={m.label} className={`${cardCls} p-gutter-md`}>
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {m.label}
            </div>
            <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {m.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-sm`}>
          <div className="flex items-center justify-between">
            <span className="font-title text-title-sm">Text Input</span>
            <div className="flex items-center gap-2">
              <CopyButton text={text} />
              <button
                type="button"
                onClick={() => setText('')}
                className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            rows={11}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your text here..."
            className={inputCls}
          />
        </div>

        <div className={`${cardCls} flex flex-col gap-gutter-md`}>
          <div>
            <h2 className="font-title text-title-sm">Speaking Time</h2>
            <p className="font-headline text-headline-md tabular-nums mt-1">{fmtTime(stats.speakSeconds)}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Estimated at 130 words per minute
            </p>
          </div>
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <h2 className="font-title text-title-sm mb-2">Top Keywords</h2>
            {stats.topWords.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Enter text to inspect keyword frequency.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {stats.topWords.map(([word, count]) => (
                  <div key={word} className="flex items-center justify-between text-body-sm">
                    <span className="font-mono text-mono-sm">{word}</span>
                    <span className="tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {count}×
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 21. Character Counter */
export const CharacterCounter: React.FC = () => {
  const [text, setText] = useState('Write concise social posts, SMS alerts, or SEO meta tags.');

  const limits = [
    { name: 'SEO Meta Title', limit: 60 },
    { name: 'SMS Message', limit: 160 },
    { name: 'SEO Meta Description', limit: 160 },
    { name: 'X / Twitter Post', limit: 280 },
    { name: 'Discord Message', limit: 2000 },
  ];

  const len = text.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm tabular-nums">{len} characters</span>
          <div className="flex items-center gap-2">
            <CopyButton text={text} />
            <button
              type="button"
              onClick={() => setText('')}
              className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
            >
              Clear
            </button>
          </div>
        </div>
        <textarea
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type text to check platform character limits..."
          className={inputCls}
        />
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Platform Limits</h2>
        {limits.map((item) => {
          const pct = Math.min(100, Math.round((len / item.limit) * 100));
          const over = len > item.limit;
          return (
            <div key={item.name} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-medium">{item.name}</span>
                <span
                  className={`font-mono text-mono-sm tabular-nums ${
                    over ? 'text-light-error dark:text-dark-error' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {len} / {item.limit}
                </span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    over ? 'bg-light-error dark:bg-dark-error' : 'bg-light-primary dark:bg-dark-primary-container'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 22. Case Converter */
export const CaseConverter: React.FC = () => {
  const [text, setText] = useState('convert any sentence or identifier cleanly');

  const toWords = (s: string) =>
    s
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const transform = (mode: string) => {
    const words = toWords(text);
    switch (mode) {
      case 'upper':
        setText(text.toUpperCase());
        break;
      case 'lower':
        setText(text.toLowerCase());
        break;
      case 'title':
        setText(text.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()));
        break;
      case 'sentence':
        setText(
          text
            .toLowerCase()
            .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()),
        );
        break;
      case 'camel':
        setText(
          words
            .map((w, i) =>
              i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase(),
            )
            .join(''),
        );
        break;
      case 'pascal':
        setText(words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''));
        break;
      case 'snake':
        setText(words.map((w) => w.toLowerCase()).join('_'));
        break;
      case 'kebab':
        setText(words.map((w) => w.toLowerCase()).join('-'));
        break;
      case 'constant':
        setText(words.map((w) => w.toUpperCase()).join('_'));
        break;
      case 'alternating':
        setText(
          text
            .split('')
            .map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()))
            .join(''),
        );
        break;
    }
  };

  const buttons = [
    { id: 'upper', label: 'UPPERCASE' },
    { id: 'lower', label: 'lowercase' },
    { id: 'title', label: 'Title Case' },
    { id: 'sentence', label: 'Sentence case' },
    { id: 'camel', label: 'camelCase' },
    { id: 'pascal', label: 'PascalCase' },
    { id: 'snake', label: 'snake_case' },
    { id: 'kebab', label: 'kebab-case' },
    { id: 'constant', label: 'CONSTANT_CASE' },
    { id: 'alternating', label: 'aLtErNaTiNg' },
  ];

  return (
    <div className={`${cardCls} flex flex-col gap-gutter-md`}>
      <div className="flex flex-wrap gap-2">
        {buttons.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => transform(b.id)}
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            {b.label}
          </button>
        ))}
      </div>
      <textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={inputCls}
      />
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setText('')}
          className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
        >
          Clear
        </button>
        <CopyButton text={text} />
      </div>
    </div>
  );
};

/* 23. Text Cleaner */
export const TextCleaner: React.FC = () => {
  const [input, setInput] = useState(
    '  Hello   world!  \n\n\n  <p>Clean   extra   whitespace</p>   and   “smart quotes”.  ',
  );
  const [trimLines, setTrimLines] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(true);
  const [stripHtml, setStripHtml] = useState(true);
  const [normalizeQuotes, setNormalizeQuotes] = useState(true);

  const output = useMemo(() => {
    let res = input;
    if (stripHtml) res = res.replace(/<[^>]+>/g, '');
    if (normalizeQuotes) res = res.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    let lines = res.split('\n');
    if (trimLines) lines = lines.map((l) => l.trim());
    if (collapseSpaces) lines = lines.map((l) => l.replace(/[ \t]{2,}/g, ' '));
    if (removeEmptyLines) lines = lines.filter((l) => l.length > 0);
    return lines.join('\n');
  }, [input, trimLines, collapseSpaces, removeEmptyLines, stripHtml, normalizeQuotes]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Trim line edges', checked: trimLines, set: setTrimLines },
            { label: 'Collapse spaces', checked: collapseSpaces, set: setCollapseSpaces },
            { label: 'Remove blank lines', checked: removeEmptyLines, set: setRemoveEmptyLines },
            { label: 'Strip HTML tags', checked: stripHtml, set: setStripHtml },
            { label: 'Normalize quotes', checked: normalizeQuotes, set: setNormalizeQuotes },
          ].map((opt) => (
            <label key={opt.label} className="inline-flex items-center gap-1.5 text-body-sm cursor-pointer">
              <input type="checkbox" checked={opt.checked} onChange={(e) => opt.set(e.target.checked)} />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
        <textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-sm">Cleaned Output</h2>
          <CopyButton text={output} />
        </div>
        <textarea rows={10} readOnly value={output} className={inputCls} />
      </div>
    </div>
  );
};

/* 24. Remove Duplicate Lines */
export const RemoveDuplicateLines: React.FC = () => {
  const [input, setInput] = useState('apple\nbanana\napple\norange\nbanana\npear');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [sortOrder, setSortOrder] = useState<'none' | 'asc' | 'desc'>('asc');

  const { output, originalCount, uniqueCount } = useMemo(() => {
    const lines = input.split('\n').filter((l) => l.length > 0);
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const line of lines) {
      const key = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(line);
      }
    }
    if (sortOrder === 'asc') unique.sort((a, b) => a.localeCompare(b));
    if (sortOrder === 'desc') unique.sort((a, b) => b.localeCompare(a));
    return { output: unique.join('\n'), originalCount: lines.length, uniqueCount: unique.length };
  }, [input, caseSensitive, sortOrder]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-body-sm cursor-pointer">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
            />
            <span>Case sensitive</span>
          </label>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'none' | 'asc' | 'desc')}
            className="px-2.5 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            <option value="none">Keep Original Order</option>
            <option value="asc">Sort A → Z</option>
            <option value="desc">Sort Z → A</option>
          </select>
        </div>
        <textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className={`${inputCls} font-mono`} />
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex items-center justify-between">
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {uniqueCount} unique ({originalCount - uniqueCount} duplicates removed)
          </span>
          <CopyButton text={output} />
        </div>
        <textarea rows={10} readOnly value={output} className={`${inputCls} font-mono`} />
      </div>
    </div>
  );
};

/* 25. Fancy Text Generator */
const mapUnicode = (text: string, upperStart: number, lowerStart: number, digitStart?: number) =>
  Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      if (digitStart && code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
      return ch;
    })
    .join('');

export const FancyTextGenerator: React.FC = () => {
  const [text, setText] = useState('EuphoricLabsX 2026');

  const styles = useMemo(
    () => [
      { name: 'Bold Sans', value: mapUnicode(text, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
      { name: 'Italic Sans', value: mapUnicode(text, 0x1d608, 0x1d622) },
      { name: 'Bold Serif', value: mapUnicode(text, 0x1d400, 0x1d41a, 0x1d7ce) },
      { name: 'Monospace', value: mapUnicode(text, 0x1d670, 0x1d68a, 0x1d7f6) },
      { name: 'Double-Struck', value: mapUnicode(text, 0x1d538, 0x1d552, 0x1d7d8) },
      {
        name: 'Fullwidth',
        value: Array.from(text)
          .map((c) => {
            const code = c.charCodeAt(0);
            if (code >= 33 && code <= 126) return String.fromCodePoint(0xff01 + (code - 33));
            return c;
          })
          .join(''),
      },
    ],
    [text],
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={cardCls}>
        <label className="block font-label text-label-md mb-2">Enter Plain Text</label>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {styles.map((s) => (
          <div key={s.name} className={`${cardCls} flex items-center justify-between gap-gutter-md`}>
            <div className="min-w-0">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {s.name}
              </div>
              <div className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface mt-1 break-all">
                {s.value}
              </div>
            </div>
            <CopyButton text={s.value} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* 26. Lorem Ipsum Generator */
const LOREM_WORDS =
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur'.split(
    ' ',
  );

export const LoremIpsumGenerator: React.FC = () => {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [startClassic, setStartClassic] = useState(true);

  const output = useMemo(() => {
    const safeCount = Math.max(1, Math.min(30, count));
    const makeSentence = (seedOffset: number) => {
      const len = 10 + ((seedOffset * 3) % 8);
      const words: string[] = [];
      for (let i = 0; i < len; i++) {
        words.push(LOREM_WORDS[(seedOffset + i) % LOREM_WORDS.length]);
      }
      words[0] = words[0][0].toUpperCase() + words[0].slice(1);
      return `${words.join(' ')}.`;
    };

    if (unit === 'words') {
      const out: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        out.push(LOREM_WORDS[i % LOREM_WORDS.length]);
      }
      if (startClassic && out.length >= 2) {
        out[0] = 'Lorem';
        out[1] = 'ipsum';
      }
      return out.join(' ');
    }
    if (unit === 'sentences') {
      const out: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        if (i === 0 && startClassic) {
          out.push('Lorem ipsum dolor sit amet, consectetur adipiscing elit.');
        } else {
          out.push(makeSentence(i * 5));
        }
      }
      return out.join(' ');
    }
    const paras: string[] = [];
    for (let p = 0; p < safeCount; p++) {
      const sents: string[] = [];
      for (let s = 0; s < 4; s++) {
        if (p === 0 && s === 0 && startClassic) {
          sents.push('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.');
        } else {
          sents.push(makeSentence(p * 17 + s * 7));
        }
      }
      paras.push(sents.join(' '));
    }
    return paras.join('\n\n');
  }, [unit, count, startClassic]);

  return (
    <div className={`${cardCls} flex flex-col gap-gutter-md`}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'paragraphs' | 'sentences' | 'words')}
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
          <input
            type="number"
            min={1}
            max={30}
            value={count}
            onChange={(e) => setCount(Number(e.target.value) || 1)}
            className="w-20 px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md tabular-nums"
          />
          <label className="inline-flex items-center gap-2 text-body-sm cursor-pointer">
            <input
              type="checkbox"
              checked={startClassic}
              onChange={(e) => setStartClassic(e.target.checked)}
            />
            <span>Start with &ldquo;Lorem ipsum&rdquo;</span>
          </label>
        </div>
        <CopyButton text={output} />
      </div>
      <textarea rows={10} readOnly value={output} className={inputCls} />
    </div>
  );
};

/* 27. Text Reverser */
export const TextReverser: React.FC = () => {
  const [input, setInput] = useState('AllTools Workspace\nLine Two Example');
  const [mode, setMode] = useState<'chars' | 'words' | 'each-word' | 'lines'>('chars');

  const output = useMemo(() => {
    switch (mode) {
      case 'chars':
        return Array.from(input).reverse().join('');
      case 'words':
        return input.split(/\s+/).reverse().join(' ');
      case 'each-word':
        return input
          .split('\n')
          .map((line) =>
            line
              .split(' ')
              .map((w) => Array.from(w).reverse().join(''))
              .join(' '),
          )
          .join('\n');
      case 'lines':
        return input.split('\n').reverse().join('\n');
    }
  }, [input, mode]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'chars', label: 'Reverse Characters' },
            { id: 'words', label: 'Reverse Word Order' },
            { id: 'each-word', label: 'Reverse Each Word' },
            { id: 'lines', label: 'Reverse Lines' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id as typeof mode)}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                mode === m.id
                  ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container'
                  : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-sm">Reversed Output</h2>
          <CopyButton text={output} />
        </div>
        <textarea rows={8} readOnly value={output} className={inputCls} />
      </div>
    </div>
  );
};
