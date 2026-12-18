import React, { useMemo, useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { useApp } from '../context/AppContext';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    return Object.fromEntries(entries.map(([k, v]) => [k, sortObjectKeys(v)]));
  }
  return value;
}

/* 7. JSON Formatter */
export const JsonFormatter: React.FC = () => {
  const { preferences } = useApp();
  const [input, setInput] = useState(
    '{"app":"AllTools","by":"EuphoricLabsX","categories":["Discord","Developer","Text"],"count":56,"clientSide":true}',
  );
  const [indent, setIndent] = useState<number>(preferences.defaultIndent);
  const [minified, setMinified] = useState(false);
  const [sortKeys, setSortKeys] = useState(false);

  const result = useMemo(() => {
    try {
      const parsed = JSON.parse(input);
      const data = sortKeys ? sortObjectKeys(parsed) : parsed;
      const out = minified ? JSON.stringify(data) : JSON.stringify(data, null, indent);
      return { ok: true as const, output: out };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [input, indent, minified, sortKeys]);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className={`${cardCls} flex flex-wrap items-center justify-between gap-gutter-sm py-3`}>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex p-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {[
              { label: '2 Spaces', fn: () => { setMinified(false); setIndent(2); }, active: !minified && indent === 2 },
              { label: '4 Spaces', fn: () => { setMinified(false); setIndent(4); }, active: !minified && indent === 4 },
              { label: 'Minify', fn: () => setMinified(true), active: minified },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.fn}
                className={`px-3 py-1 rounded-sm font-label text-label-md whitespace-nowrap ${
                  b.active
                    ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-body-sm cursor-pointer">
            <input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} />
            <span>Sort keys</span>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={result.ok ? result.output : ''} disabled={!result.ok} label="Copy Output" />
          <button
            type="button"
            onClick={() => setInput('')}
            className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className={cardCls}>
          <label className="block font-title text-title-sm mb-2">Raw JSON Input</label>
          <textarea
            rows={14}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className={inputCls}
          />
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-title text-title-sm">Formatted Output</span>
            <span
              className={`font-label text-label-sm ${
                result.ok ? 'text-success' : 'text-light-error dark:text-dark-error'
              }`}
            >
              {result.ok ? 'Valid JSON' : 'Syntax Error'}
            </span>
          </div>
          {result.ok ? (
            <textarea rows={14} readOnly value={result.output} className={inputCls} />
          ) : (
            <div className="p-gutter-md rounded bg-light-error-container text-on-error-container font-mono text-mono-sm">
              {result.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 8. JSON Validator */
export const JsonValidator: React.FC = () => {
  const [input, setInput] = useState('{\n  "service": "AllTools",\n  "version": 2,\n  "active": true\n}');

  const inspection = useMemo(() => {
    const bytes = new Blob([input]).size;
    try {
      const parsed = JSON.parse(input);
      const countNodes = (v: unknown): { keys: number; depth: number } => {
        if (Array.isArray(v)) {
          const child = v.map(countNodes);
          return {
            keys: child.reduce((a, b) => a + b.keys, 0),
            depth: 1 + Math.max(0, ...child.map((c) => c.depth)),
          };
        }
        if (v && typeof v === 'object') {
          const entries = Object.values(v as Record<string, unknown>);
          const child = entries.map(countNodes);
          return {
            keys: entries.length + child.reduce((a, b) => a + b.keys, 0),
            depth: 1 + Math.max(0, ...child.map((c) => c.depth)),
          };
        }
        return { keys: 0, depth: 0 };
      };
      const meta = countNodes(parsed);
      return {
        valid: true as const,
        type: Array.isArray(parsed) ? 'Array' : typeof parsed === 'object' && parsed !== null ? 'Object' : typeof parsed,
        bytes,
        keys: meta.keys,
        depth: meta.depth,
      };
    } catch (err) {
      const msg = (err as Error).message;
      const posMatch = msg.match(/position (\d+)/i);
      let line = 1;
      let col = 1;
      if (posMatch) {
        const pos = Number(posMatch[1]);
        const slice = input.slice(0, pos);
        const lines = slice.split('\n');
        line = lines.length;
        col = lines[lines.length - 1].length + 1;
      }
      return { valid: false as const, message: msg, line, col, bytes };
    }
  }, [input]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} lg:col-span-2`}>
        <label className="block font-title text-title-sm mb-2">JSON Document</label>
        <textarea
          rows={14}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          className={inputCls}
        />
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Validation Report</h2>
        {inspection.valid ? (
          <div className="p-gutter-md rounded bg-success-container text-on-success-container flex items-center gap-2 font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
            <span>Valid JSON Syntax</span>
          </div>
        ) : (
          <div className="p-gutter-md rounded bg-light-error-container text-on-error-container flex flex-col gap-1">
            <div className="flex items-center gap-2 font-label text-label-lg">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>Invalid JSON</span>
            </div>
            <p className="font-mono text-mono-sm">{inspection.message}</p>
            <p className="font-mono text-mono-sm tabular-nums">
              Line {inspection.line}, Column {inspection.col}
            </p>
          </div>
        )}

        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-sm">
          <div className="py-2.5 flex justify-between">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Payload Size</span>
            <span className="font-mono tabular-nums">{inspection.bytes} B</span>
          </div>
          {inspection.valid && (
            <>
              <div className="py-2.5 flex justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Root Type</span>
                <span className="font-mono">{inspection.type}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Keys</span>
                <span className="font-mono tabular-nums">{inspection.keys}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Max Depth</span>
                <span className="font-mono tabular-nums">{inspection.depth}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* 9. Base64 Encoder */
export const Base64Encoder: React.FC = () => {
  const [input, setInput] = useState('Hello AllTools! UTF-8 ready: ✓');
  const [urlSafe, setUrlSafe] = useState(false);

  const encoded = useMemo(() => {
    try {
      const bytes = new TextEncoder().encode(input);
      let binary = '';
      bytes.forEach((b) => {
        binary += String.fromCharCode(b);
      });
      let b64 = btoa(binary);
      if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return b64;
    } catch {
      return '';
    }
  }, [input, urlSafe]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Plain Text (UTF-8)</span>
          <label className="inline-flex items-center gap-1.5 text-body-sm cursor-pointer">
            <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />
            <span>URL-safe Base64</span>
          </label>
        </div>
        <textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Encoded Base64</span>
          <CopyButton text={encoded} />
        </div>
        <textarea rows={10} readOnly value={encoded} className={inputCls} />
      </div>
    </div>
  );
};

/* 10. Base64 Decoder */
export const Base64Decoder: React.FC = () => {
  const [input, setInput] = useState('SGVsbG8gQWxsVG9vbHMhIFVURi04IHJlYWR5OiDinJM=');

  const result = useMemo(() => {
    try {
      let clean = input.trim().replace(/-/g, '+').replace(/_/g, '/');
      while (clean.length % 4 !== 0) clean += '=';
      const binary = atob(clean);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return { ok: true as const, text: new TextDecoder().decode(bytes) };
    } catch {
      return { ok: false as const, error: 'Invalid Base64 input string.' };
    }
  }, [input]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <span className="font-title text-title-sm">Base64 Input</span>
        <textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Decoded Output</span>
          <CopyButton text={result.ok ? result.text : ''} disabled={!result.ok} />
        </div>
        {result.ok ? (
          <textarea rows={10} readOnly value={result.text} className={inputCls} />
        ) : (
          <div className="p-gutter-md rounded bg-light-error-container text-on-error-container font-body text-body-sm">
            {result.error}
          </div>
        )}
      </div>
    </div>
  );
};

/* 11. URL Encoder */
export const UrlEncoder: React.FC = () => {
  const [input, setInput] = useState('https://alltools.app/search?q=json formatter & tag=dev+tools');
  const [mode, setMode] = useState<'component' | 'uri'>('component');

  const encoded = useMemo(() => {
    try {
      return mode === 'component' ? encodeURIComponent(input) : encodeURI(input);
    } catch {
      return '';
    }
  }, [input, mode]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Raw URL / Text</span>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'component' | 'uri')}
            className="px-2.5 py-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            <option value="component">encodeURIComponent</option>
            <option value="uri">encodeURI (keep protocol)</option>
          </select>
        </div>
        <textarea rows={9} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Percent-Encoded Output</span>
          <CopyButton text={encoded} />
        </div>
        <textarea rows={9} readOnly value={encoded} className={inputCls} />
      </div>
    </div>
  );
};

/* 12. URL Decoder */
export const UrlDecoder: React.FC = () => {
  const [input, setInput] = useState('https://alltools.app/search?q=json%20formatter&category=developer&sort=popular');

  const result = useMemo(() => {
    try {
      const decoded = decodeURIComponent(input.replace(/\+/g, ' '));
      let params: [string, string][] = [];
      try {
        const u = new URL(decoded);
        params = Array.from(u.searchParams.entries());
      } catch {
        if (decoded.includes('?')) {
          const qs = decoded.split('?')[1];
          params = Array.from(new URLSearchParams(qs).entries());
        }
      }
      return { ok: true as const, decoded, params };
    } catch {
      return { ok: false as const, error: 'Malformed percent-encoding sequence.' };
    }
  }, [input]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
          <span className="font-title text-title-sm">Encoded URL</span>
          <textarea rows={7} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
        </div>
        <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
          <div className="flex items-center justify-between">
            <span className="font-title text-title-sm">Decoded URL</span>
            <CopyButton text={result.ok ? result.decoded : ''} disabled={!result.ok} />
          </div>
          {result.ok ? (
            <textarea rows={7} readOnly value={result.decoded} className={inputCls} />
          ) : (
            <div className="p-gutter-md rounded bg-light-error-container text-on-error-container text-body-sm">
              {result.error}
            </div>
          )}
        </div>
      </div>

      {result.ok && result.params.length > 0 && (
        <div className={cardCls}>
          <h2 className="font-title text-title-sm mb-3">Parsed Query Parameters</h2>
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {result.params.map(([k, v], i) => (
              <div key={`${k}-${i}`} className="py-2 flex items-center justify-between gap-4 font-mono text-mono-sm">
                <span className="text-light-primary dark:text-dark-primary">{k}</span>
                <span className="text-light-on-surface dark:text-dark-on-surface break-all">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* 13. HTML Formatter */
function formatHtmlString(raw: string, indentStr: string): string {
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
  const tokens = raw.replace(/>\s+</g, '><').trim().split(/(<[^>]+>)/g).filter(Boolean);
  let depth = 0;
  const lines: string[] = [];

  for (const tok of tokens) {
    if (tok.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${indentStr.repeat(depth)}${tok}`);
    } else if (tok.startsWith('<')) {
      const tagMatch = tok.match(/^<([a-zA-Z0-9-]+)/);
      const tag = tagMatch ? tagMatch[1].toLowerCase() : '';
      const selfClosing = tok.endsWith('/>') || tok.startsWith('<!') || voidTags.has(tag);
      lines.push(`${indentStr.repeat(depth)}${tok}`);
      if (!selfClosing) depth++;
    } else if (tok.trim()) {
      lines.push(`${indentStr.repeat(depth)}${tok.trim()}`);
    }
  }
  return lines.join('\n');
}

export const HtmlFormatter: React.FC = () => {
  const { preferences } = useApp();
  const [input, setInput] = useState('<div class="card"><h2>AllTools</h2><p>Fast client-side HTML formatter.</p><button>Run</button></div>');
  const [minify, setMinify] = useState(false);

  const output = useMemo(() => {
    if (minify) return input.replace(/\n+/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
    return formatHtmlString(input, ' '.repeat(preferences.defaultIndent));
  }, [input, minify, preferences.defaultIndent]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">HTML Input</span>
          <label className="inline-flex items-center gap-1.5 text-body-sm cursor-pointer">
            <input type="checkbox" checked={minify} onChange={(e) => setMinify(e.target.checked)} />
            <span>Minify</span>
          </label>
        </div>
        <textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Formatted HTML</span>
          <CopyButton text={output} />
        </div>
        <textarea rows={12} readOnly value={output} className={inputCls} />
      </div>
    </div>
  );
};

/* 14. CSS Formatter */
export const CssFormatter: React.FC = () => {
  const { preferences } = useApp();
  const [input, setInput] = useState('.card{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid #e5e7eb}.card:hover{border-color:#004ac6}');
  const [minify, setMinify] = useState(false);

  const output = useMemo(() => {
    if (minify) {
      return input
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s*([{}:;,])\s*/g, '$1')
        .replace(/;}/g, '}')
        .trim();
    }
    const pad = ' '.repeat(preferences.defaultIndent);
    return input
      .replace(/\s*\{\s*/g, ' {\n' + pad)
      .replace(/;\s*/g, ';\n' + pad)
      .replace(new RegExp(`\\n${pad}\\}`, 'g'), '\n}')
      .replace(/\}\s*/g, '}\n\n')
      .replace(new RegExp(`${pad}$`), '')
      .trim();
  }, [input, minify, preferences.defaultIndent]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">CSS Input</span>
          <label className="inline-flex items-center gap-1.5 text-body-sm cursor-pointer">
            <input type="checkbox" checked={minify} onChange={(e) => setMinify(e.target.checked)} />
            <span>Minify</span>
          </label>
        </div>
        <textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Formatted CSS</span>
          <CopyButton text={output} />
        </div>
        <textarea rows={12} readOnly value={output} className={inputCls} />
      </div>
    </div>
  );
};

/* 15. JavaScript Formatter */
export const JavascriptFormatter: React.FC = () => {
  const { preferences } = useApp();
  const [input, setInput] = useState('function greet(name){if(!name){return "Hello";}return `Hello, ${name}`;}');
  const [minify, setMinify] = useState(false);

  const output = useMemo(() => {
    if (minify) {
      return input
        .replace(/\/\/.*$/gm, '')
        .replace(/\n+/g, ' ')
        .replace(/\s*([{}();,:])\s*/g, '$1')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }
    const pad = ' '.repeat(preferences.defaultIndent);
    let depth = 0;
    const raw = input.replace(/;\s*/g, ';\n').replace(/\{\s*/g, '{\n').replace(/\}\s*/g, '\n}\n');
    return raw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        if (line.startsWith('}')) depth = Math.max(0, depth - 1);
        const out = `${pad.repeat(depth)}${line}`;
        if (line.endsWith('{')) depth++;
        return out;
      })
      .join('\n');
  }, [input, minify, preferences.defaultIndent]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">JavaScript Input</span>
          <label className="inline-flex items-center gap-1.5 text-body-sm cursor-pointer">
            <input type="checkbox" checked={minify} onChange={(e) => setMinify(e.target.checked)} />
            <span>Minify</span>
          </label>
        </div>
        <textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)} className={inputCls} />
      </div>
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex items-center justify-between">
          <span className="font-title text-title-sm">Formatted JavaScript</span>
          <CopyButton text={output} />
        </div>
        <textarea rows={12} readOnly value={output} className={inputCls} />
      </div>
    </div>
  );
};

/* 16. Regex Tester */
export const RegexTester: React.FC = () => {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [testText, setTestText] = useState(
    'Contact support@euphoriclabsx.com or hello@euphoriclabsx.com for help.\nInvalid: user@localhost',
  );

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
  };

  const analysis = useMemo(() => {
    if (!pattern) return { ok: true as const, matches: [] as RegExpExecArray[], segments: [{ text: testText, match: false }] };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const matches: RegExpExecArray[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(testText)) !== null && guard < 200) {
        matches.push(m);
        if (m[0].length === 0) re.lastIndex++;
        guard++;
      }

      const segments: { text: string; match: boolean }[] = [];
      let cursor = 0;
      for (const match of matches) {
        if (match.index > cursor) {
          segments.push({ text: testText.slice(cursor, match.index), match: false });
        }
        if (match[0].length > 0) {
          segments.push({ text: match[0], match: true });
        }
        cursor = match.index + match[0].length;
      }
      if (cursor < testText.length) {
        segments.push({ text: testText.slice(cursor), match: false });
      }
      return { ok: true as const, matches, segments };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [pattern, flags, testText]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="flex flex-col sm:flex-row gap-gutter-sm">
          <div className="flex-1 flex items-center rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3">
            <span className="font-mono text-light-on-surface-variant">/</span>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Regular expression..."
              className="flex-1 py-2 px-1 bg-transparent font-mono text-mono-md focus:outline-none"
            />
            <span className="font-mono text-light-on-surface-variant">/{flags}</span>
          </div>
          <div className="flex items-center gap-2">
            {['g', 'i', 'm', 's'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFlag(f)}
                className={`w-9 h-9 rounded font-mono text-mono-sm border transition-colors ${
                  flags.includes(f)
                    ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border-transparent'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {!analysis.ok && (
          <div className="p-3 rounded bg-light-error-container text-on-error-container font-mono text-mono-sm">
            {analysis.error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
          <span className="font-title text-title-sm">Test String</span>
          <textarea rows={9} value={testText} onChange={(e) => setTestText(e.target.value)} className={inputCls} />
        </div>

        <div className={`${cardCls} flex flex-col gap-gutter-md`}>
          <div className="flex items-center justify-between">
            <span className="font-title text-title-sm">Highlighted Matches</span>
            <span className="font-mono text-mono-sm tabular-nums text-light-primary dark:text-dark-primary">
              {analysis.ok ? `${analysis.matches.length} match${analysis.matches.length === 1 ? '' : 'es'}` : 'Error'}
            </span>
          </div>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md whitespace-pre-wrap break-words min-h-[140px]">
            {analysis.ok
              ? analysis.segments.map((seg, i) =>
                  seg.match ? (
                    <mark
                      key={i}
                      className="px-0.5 rounded bg-light-primary/20 dark:bg-dark-primary/30 text-light-primary dark:text-dark-primary font-medium"
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <React.Fragment key={i}>{seg.text}</React.Fragment>
                  ),
                )
              : null}
          </div>
          {analysis.ok && analysis.matches.length > 0 && (
            <div className="max-h-40 overflow-y-auto divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-mono-sm font-mono">
              {analysis.matches.map((m, idx) => (
                <div key={idx} className="py-1.5 flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">#{idx + 1} (idx {m.index})</span>
                  <span className="truncate">{m[0]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* Color helpers */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0, g: 74, b: 198 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function rgbToCmyk(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

function luminance(r: number, g: number, b: number) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/* 17. Color Picker */
export const ColorPicker: React.FC = () => {
  const [hex, setHex] = useState('#004AC6');
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const lum = luminance(rgb.r, rgb.g, rgb.b);
  const contrastWhite = ((1 + 0.05) / (lum + 0.05)).toFixed(2);
  const contrastBlack = ((lum + 0.05) / 0.05).toFixed(2);

  const hexStr = hex.toUpperCase();
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div className="h-36 rounded-md border border-light-outline-variant dark:border-dark-outline-variant flex items-end p-4" style={{ backgroundColor: hexStr }}>
          <span className="px-2.5 py-1 rounded bg-white/90 text-slate-900 font-mono text-mono-sm">
            {hexStr}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            aria-label="Pick color"
            className="w-12 h-11 rounded border border-light-outline-variant cursor-pointer"
          />
          <input value={hex} onChange={(e) => setHex(e.target.value)} className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant text-body-sm">
          <div>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Contrast on White: </span>
            <span className="font-mono font-medium tabular-nums">{contrastWhite}:1</span>
          </div>
          <div>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Contrast on Black: </span>
            <span className="font-mono font-medium tabular-nums">{contrastBlack}:1</span>
          </div>
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Color Values</h2>
        {[
          { label: 'HEX', val: hexStr },
          { label: 'RGB', val: rgbStr },
          { label: 'HSL', val: hslStr },
        ].map((row) => (
          <div
            key={row.label}
            className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2"
          >
            <div>
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {row.label}
              </div>
              <div className="font-mono text-mono-md">{row.val}</div>
            </div>
            <CopyButton text={row.val} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* 18. Color Converter */
export const ColorConverter: React.FC = () => {
  const [hexInput, setHexInput] = useState('#2563EB');

  const validHex = /^#?[0-9A-Fa-f]{6}$/.test(hexInput.trim())
    ? `#${hexInput.trim().replace('#', '').toUpperCase()}`
    : '#2563EB';
  const rgb = hexToRgb(validHex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);

  const outputs = [
    { label: 'HEX', value: validHex },
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: 'CMYK', value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
  ];

  return (
    <div className={`${cardCls} flex flex-col gap-gutter-lg`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md">
        <div
          className="w-16 h-12 rounded border border-light-outline-variant shrink-0"
          style={{ backgroundColor: validHex }}
        />
        <div className="flex-1">
          <label className="block font-label text-label-md mb-1">Enter HEX Color (e.g. #2563EB)</label>
          <input value={hexInput} onChange={(e) => setHexInput(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        {outputs.map((o) => (
          <div
            key={o.label}
            className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2"
          >
            <div>
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {o.label}
              </div>
              <div className="font-mono text-mono-md">{o.value}</div>
            </div>
            <CopyButton text={o.value} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* 19. HTML Live Preview */
export const HtmlLivePreview: React.FC = () => {
  const [html, setHtml] = useState(
    `<div class="box">\n  <h2>Hello from AllTools</h2>\n  <p>Edit HTML and CSS to see instant updates.</p>\n  <button onclick="this.textContent='Clicked!'">Click Me</button>\n</div>`,
  );
  const [css, setCss] = useState(
    `body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; color: #0f172a; }\n.box { background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; }\nbutton { background: #004ac6; color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; }`,
  );

  const srcDoc = useMemo(
    () => `<!doctype html><html><head><style>${css}</style></head><body>${html}</body></html>`,
    [html, css],
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md">
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-title text-title-sm">HTML</span>
            <CopyButton text={html} label="Copy HTML" />
          </div>
          <textarea rows={7} value={html} onChange={(e) => setHtml(e.target.value)} className={inputCls} />
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-title text-title-sm">CSS</span>
            <CopyButton text={css} label="Copy CSS" />
          </div>
          <textarea rows={6} value={css} onChange={(e) => setCss(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <span className="font-title text-title-sm">Sandboxed Live Preview</span>
        <iframe
          title="HTML Live Preview"
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          className="w-full h-[420px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-white"
        />
      </div>
    </div>
  );
};
