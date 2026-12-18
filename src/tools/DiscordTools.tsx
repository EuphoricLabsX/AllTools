import React, { useMemo, useState } from 'react';
import { CopyButton } from '../components/CopyButton';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';
const labelCls =
  'block font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5';

/* 1. Discord Timestamp Generator */
export const DiscordTimestampGenerator: React.FC = () => {
  const toLocalInput = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [dateTimeStr, setDateTimeStr] = useState<string>(() => toLocalInput(new Date()));

  const dateObj = useMemo(() => {
    const parsed = new Date(dateTimeStr);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [dateTimeStr]);

  const unix = Math.floor(dateObj.getTime() / 1000);

  const relativeString = (target: Date) => {
    const diffSec = Math.round((target.getTime() - Date.now()) / 1000);
    const abs = Math.abs(diffSec);
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    if (abs < 60) return rtf.format(diffSec, 'second');
    if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
    return rtf.format(Math.round(diffSec / 86400), 'day');
  };

  const formats = [
    {
      flag: 't',
      name: 'Short Time',
      preview: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      flag: 'T',
      name: 'Long Time',
      preview: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    },
    {
      flag: 'd',
      name: 'Short Date',
      preview: dateObj.toLocaleDateString(),
    },
    {
      flag: 'D',
      name: 'Long Date',
      preview: dateObj.toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' }),
    },
    {
      flag: 'f',
      name: 'Short Date & Time',
      preview: dateObj.toLocaleString([], {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
    {
      flag: 'F',
      name: 'Long Date & Time',
      preview: dateObj.toLocaleString([], {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
    {
      flag: 'R',
      name: 'Relative Time',
      preview: relativeString(dateObj),
    },
  ];

  const adjustHours = (delta: number) => {
    const next = new Date(dateObj.getTime() + delta * 3600 * 1000);
    setDateTimeStr(toLocalInput(next));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div>
          <label htmlFor="ts-datetime" className={labelCls}>
            Select Date &amp; Time
          </label>
          <input
            id="ts-datetime"
            type="datetime-local"
            value={dateTimeStr}
            onChange={(e) => setDateTimeStr(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDateTimeStr(toLocalInput(new Date()))}
            className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Set to Now
          </button>
          <button
            type="button"
            onClick={() => adjustHours(1)}
            className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            +1 Hour
          </button>
          <button
            type="button"
            onClick={() => adjustHours(24)}
            className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            +1 Day
          </button>
          <button
            type="button"
            onClick={() => adjustHours(168)}
            className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            +1 Week
          </button>
        </div>

        <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className={labelCls}>Unix Epoch (seconds)</span>
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-md tabular-nums">
            <span>{unix}</span>
            <CopyButton text={String(unix)} label="Copy" />
          </div>
        </div>
      </div>

      <div className={`${cardCls} lg:col-span-2 overflow-x-auto`}>
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
          Discord Syntax Formats
        </h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Style</th>
              <th className="py-2 pr-4">Rendered Preview</th>
              <th className="py-2 pr-4">Code</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {formats.map((f) => {
              const code = `<t:${unix}:${f.flag}>`;
              return (
                <tr key={f.flag} className="text-body-sm">
                  <td className="py-3 pr-4 font-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {f.name}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="px-2 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
                      {f.preview}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-mono-sm text-light-primary dark:text-dark-primary whitespace-nowrap tabular-nums">
                    {code}
                  </td>
                  <td className="py-3 text-right">
                    <CopyButton text={code} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 2. Discord Embed Builder */
interface EmbedField {
  id: string;
  name: string;
  value: string;
  inline: boolean;
}

export const DiscordEmbedBuilder: React.FC = () => {
  const [author, setAuthor] = useState('AllTools Updates');
  const [title, setTitle] = useState('Release v2.4 — Client-Side Suite');
  const [url, setUrl] = useState('https://alltools.example.com');
  const [description, setDescription] = useState(
    'Fast, zero-clutter utilities for Discord communities and developers. Everything renders locally in your browser.',
  );
  const [color, setColor] = useState('#2563EB');
  const [footer, setFooter] = useState('Powered by EuphoricLabsX');
  const [includeTimestamp, setIncludeTimestamp] = useState(true);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [fields, setFields] = useState<EmbedField[]>([
    { id: '1', name: 'Status', value: 'Operational', inline: true },
    { id: '2', name: 'Tools', value: '56 Utilities', inline: true },
  ]);

  const addField = () => {
    setFields((prev) => [
      ...prev,
      { id: String(Date.now()), name: 'New Field', value: 'Field value', inline: false },
    ]);
  };

  const updateField = (id: string, patch: Partial<EmbedField>) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
  };

  const embedJson = useMemo(() => {
    const colorInt = parseInt(color.replace('#', ''), 16) || 0;
    const obj: Record<string, unknown> = {
      embeds: [
        {
          ...(author ? { author: { name: author } } : {}),
          ...(title ? { title } : {}),
          ...(url ? { url } : {}),
          ...(description ? { description } : {}),
          color: colorInt,
          ...(thumbnailUrl ? { thumbnail: { url: thumbnailUrl } } : {}),
          ...(fields.length
            ? {
                fields: fields.map((f) => ({
                  name: f.name || '\u200b',
                  value: f.value || '\u200b',
                  inline: f.inline,
                })),
              }
            : {}),
          ...(footer ? { footer: { text: footer } } : {}),
          ...(includeTimestamp ? { timestamp: new Date().toISOString() } : {}),
        },
      ],
    };
    return JSON.stringify(obj, null, 2);
  }, [author, title, url, description, color, footer, includeTimestamp, thumbnailUrl, fields]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Embed Configuration
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div>
            <label className={labelCls}>Author Name</label>
            <input value={author} onChange={(e) => setAuthor(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-transparent cursor-pointer"
              />
              <input value={color} onChange={(e) => setColor(e.target.value)} className={`${inputCls} font-mono`} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div>
            <label className={labelCls}>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Title URL (optional)</label>
            <input value={url} onChange={(e) => setUrl(e.target.value)} className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div>
            <label className={labelCls}>Footer Text</label>
            <input value={footer} onChange={(e) => setFooter(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Thumbnail URL (optional)</label>
            <input
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 font-body text-body-sm cursor-pointer">
          <input
            type="checkbox"
            checked={includeTimestamp}
            onChange={(e) => setIncludeTimestamp(e.target.checked)}
            className="rounded border-light-outline-variant"
          />
          <span>Include ISO timestamp</span>
        </label>

        <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-sm">Fields ({fields.length})</span>
            <button
              type="button"
              onClick={addField}
              className="px-3 py-1 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
            >
              + Add Field
            </button>
          </div>
          {fields.map((f) => (
            <div
              key={f.id}
              className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <input
                  value={f.name}
                  onChange={(e) => updateField(f.id, { name: e.target.value })}
                  placeholder="Field name"
                  className={inputCls}
                />
                <label className="inline-flex items-center gap-1.5 text-label-md whitespace-nowrap cursor-pointer">
                  <input
                    type="checkbox"
                    checked={f.inline}
                    onChange={(e) => updateField(f.id, { inline: e.target.checked })}
                  />
                  <span>Inline</span>
                </label>
                <button
                  type="button"
                  onClick={() => removeField(f.id)}
                  aria-label="Remove field"
                  className="text-light-error dark:text-dark-error p-1"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
              <input
                value={f.value}
                onChange={(e) => updateField(f.id, { value: e.target.value })}
                placeholder="Field value"
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Live Preview & JSON */}
      <div className="flex flex-col gap-gutter-lg">
        <div className={cardCls}>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
            Discord Message Preview
          </h2>
          <div className="rounded-md bg-[#313338] text-[#DBDEE1] p-4 font-body">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#5865F2] flex items-center justify-center text-white font-semibold shrink-0">
                AT
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-white text-sm">AllTools Bot</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#5865F2] text-white text-[10px] font-semibold">
                    APP
                  </span>
                  <span className="text-xs text-[#949BA4]">Today at 12:00 PM</span>
                </div>

                {/* Embed Container */}
                <div
                  className="rounded bg-[#2B2D31] p-3.5 max-w-lg"
                  style={{ borderLeft: `4px solid ${color}` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {author && <div className="text-xs font-semibold text-white mb-1">{author}</div>}
                      {title && (
                        <div className="text-sm font-semibold text-[#00A8FC] mb-1 break-words">
                          {title}
                        </div>
                      )}
                      {description && (
                        <p className="text-[13px] leading-relaxed text-[#DBDEE1] whitespace-pre-wrap mb-2">
                          {description}
                        </p>
                      )}
                    </div>
                    {thumbnailUrl && (
                      <img
                        src={thumbnailUrl}
                        alt="Embed thumbnail"
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded object-cover shrink-0 bg-[#1E1F22]"
                      />
                    )}
                  </div>

                  {fields.length > 0 && (
                    <div className="grid grid-cols-12 gap-2 mt-2">
                      {fields.map((f) => (
                        <div key={f.id} className={f.inline ? 'col-span-4' : 'col-span-12'}>
                          <div className="text-xs font-semibold text-white">{f.name}</div>
                          <div className="text-xs text-[#DBDEE1] break-words">{f.value}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(footer || includeTimestamp) && (
                    <div className="text-[11px] text-[#949BA4] mt-3 flex items-center gap-1.5">
                      {footer && <span>{footer}</span>}
                      {footer && includeTimestamp && <span>•</span>}
                      {includeTimestamp && <span>Today at 12:00 PM</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between mb-gutter-sm">
            <h2 className="font-title text-title-sm">Generated JSON Payload</h2>
            <CopyButton text={embedJson} label="Copy JSON" />
          </div>
          <pre className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm overflow-x-auto max-h-72">
            {embedJson}
          </pre>
        </div>
      </div>
    </div>
  );
};

/* 3. Discord Webhook Message Builder */
export const DiscordWebhookBuilder: React.FC = () => {
  const [username, setUsername] = useState('Community Notifier');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [content, setContent] = useState('Weekly changelog is live! Check out the new tools below.');
  const [embedTitle, setEmbedTitle] = useState('Changelog Highlights');
  const [embedDesc, setEmbedDesc] = useState('• Added 10 new Everyday Utilities\n• Improved Regex highlighting');
  const [embedColor, setEmbedColor] = useState('#15803D');
  const [includeEmbed, setIncludeEmbed] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState('https://discord.com/api/webhooks/YOUR_ID/YOUR_TOKEN');

  const payload = useMemo(() => {
    const colorInt = parseInt(embedColor.replace('#', ''), 16) || 0;
    return JSON.stringify(
      {
        username: username || undefined,
        avatar_url: avatarUrl || undefined,
        content,
        ...(includeEmbed
          ? {
              embeds: [
                {
                  title: embedTitle,
                  description: embedDesc,
                  color: colorInt,
                },
              ],
            }
          : {}),
      },
      null,
      2,
    );
  }, [username, avatarUrl, content, includeEmbed, embedTitle, embedDesc, embedColor]);

  const curlCmd = `curl -X POST "${webhookUrl}" -H "Content-Type: application/json" -d '${payload.replace(/\n/g, ' ')}'`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Webhook Identity &amp; Message</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div>
            <label className={labelCls}>Webhook Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Avatar URL (optional)</label>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Message Content</label>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
          <label className="inline-flex items-center gap-2 font-title text-title-sm cursor-pointer">
            <input
              type="checkbox"
              checked={includeEmbed}
              onChange={(e) => setIncludeEmbed(e.target.checked)}
            />
            <span>Attach Rich Embed</span>
          </label>
          {includeEmbed && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Embed Title</label>
                  <input value={embedTitle} onChange={(e) => setEmbedTitle(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Color</label>
                  <input
                    type="color"
                    value={embedColor}
                    onChange={(e) => setEmbedColor(e.target.value)}
                    className="w-full h-10 rounded border border-light-outline-variant bg-transparent cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Embed Description</label>
                <textarea rows={3} value={embedDesc} onChange={(e) => setEmbedDesc(e.target.value)} className={inputCls} />
              </div>
            </>
          )}
        </div>

        <div>
          <label className={labelCls}>Target Webhook URL (for cURL generation only)</label>
          <input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className={`${inputCls} font-mono text-mono-sm`} />
        </div>
      </div>

      <div className="flex flex-col gap-gutter-lg">
        <div className={cardCls}>
          <h2 className="font-title text-title-md mb-gutter-md">Live Preview</h2>
          <div className="rounded-md bg-[#313338] text-[#DBDEE1] p-4">
            <div className="flex items-start gap-3">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Webhook avatar"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover shrink-0 bg-[#5865F2]"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#5865F2] flex items-center justify-center text-white font-semibold shrink-0">
                  {(username || 'W')[0].toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-white text-sm">{username || 'Webhook'}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#5865F2] text-white text-[10px] font-semibold">
                    APP
                  </span>
                </div>
                {content && <p className="text-sm text-[#DBDEE1] whitespace-pre-wrap mb-2">{content}</p>}
                {includeEmbed && (
                  <div className="rounded bg-[#2B2D31] p-3" style={{ borderLeft: `4px solid ${embedColor}` }}>
                    {embedTitle && <div className="text-sm font-semibold text-white mb-1">{embedTitle}</div>}
                    {embedDesc && (
                      <div className="text-[13px] text-[#DBDEE1] whitespace-pre-wrap">{embedDesc}</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between mb-gutter-sm">
            <h2 className="font-title text-title-sm">Webhook JSON Payload</h2>
            <div className="flex items-center gap-2">
              <CopyButton text={curlCmd} label="Copy cURL" />
              <CopyButton text={payload} label="Copy JSON" />
            </div>
          </div>
          <pre className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm overflow-x-auto max-h-64">
            {payload}
          </pre>
        </div>
      </div>
    </div>
  );
};

/* 4. Discord Markdown Preview */
export const DiscordMarkdownPreview: React.FC = () => {
  const [markdown, setMarkdown] = useState(
    `# Community Rules & Announcements\nWelcome to the server! Please read carefully:\n\n- Be **respectful** and *constructive*\n- Use __underline__ or ~~strikethrough~~ sparingly\n- Hide plot details with ||spoiler tags||\n- Share inline snippets like \`npm run build\`\n\n> Pro tip: Pin important channels for new members.\n\n\`\`\`json\n{ "status": "ready", "tools": 56 }\n\`\`\``,
  );
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<number, boolean>>({});

  const wrapSelection = (before: string, after = before) => {
    setMarkdown((prev) => `${prev}${prev.endsWith('\n') || prev === '' ? '' : ' '}${before}text${after}`);
  };

  const renderInline = (text: string, lineIdx: number) => {
    const tokens = text.split(/(\|\|[^|]+\|\||`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*]+\*)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('||') && tok.endsWith('||')) {
        const key = lineIdx * 100 + i;
        const shown = revealedSpoilers[key];
        return (
          <button
            key={i}
            type="button"
            onClick={() => setRevealedSpoilers((p) => ({ ...p, [key]: !p[key] }))}
            className={`px-1 rounded transition-colors ${
              shown ? 'bg-[#4E5058] text-[#DBDEE1]' : 'bg-[#1E1F22] text-transparent hover:opacity-90'
            }`}
            title="Click to reveal spoiler"
          >
            {tok.slice(2, -2)}
          </button>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 rounded bg-[#1E1F22] font-mono text-[12px] text-[#E9ECEF]">
            {tok.slice(1, -1)}
          </code>
        );
      }
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return <strong key={i} className="font-bold text-white">{tok.slice(2, -2)}</strong>;
      }
      if (tok.startsWith('__') && tok.endsWith('__')) {
        return <u key={i}>{tok.slice(2, -2)}</u>;
      }
      if (tok.startsWith('~~') && tok.endsWith('~~')) {
        return <del key={i} className="opacity-75">{tok.slice(2, -2)}</del>;
      }
      if (tok.startsWith('*') && tok.endsWith('*')) {
        return <em key={i}>{tok.slice(1, -1)}</em>;
      }
      return <React.Fragment key={i}>{tok}</React.Fragment>;
    });
  };

  const renderLines = () => {
    const lines = markdown.split('\n');
    const nodes: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBuffer: string[] = [];

    lines.forEach((line, idx) => {
      if (line.trim().startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeBuffer = [];
        } else {
          nodes.push(
            <pre
              key={`code-${idx}`}
              className="my-2 p-3 rounded bg-[#2B2D31] border border-[#1E1F22] font-mono text-[12px] text-[#DBDEE1] overflow-x-auto"
            >
              {codeBuffer.join('\n')}
            </pre>,
          );
          inCodeBlock = false;
        }
        return;
      }
      if (inCodeBlock) {
        codeBuffer.push(line);
        return;
      }
      if (line.startsWith('### ')) {
        nodes.push(<h3 key={idx} className="text-base font-bold text-white mt-2">{renderInline(line.slice(4), idx)}</h3>);
      } else if (line.startsWith('## ')) {
        nodes.push(<h2 key={idx} className="text-lg font-bold text-white mt-2">{renderInline(line.slice(3), idx)}</h2>);
      } else if (line.startsWith('# ')) {
        nodes.push(<h1 key={idx} className="text-xl font-bold text-white mt-1">{renderInline(line.slice(2), idx)}</h1>);
      } else if (line.startsWith('> ')) {
        nodes.push(
          <div key={idx} className="border-l-4 border-[#4E5058] pl-3 my-1 text-[#DBDEE1]">
            {renderInline(line.slice(2), idx)}
          </div>,
        );
      } else if (line.startsWith('- ')) {
        nodes.push(
          <div key={idx} className="flex items-start gap-2 pl-2">
            <span>•</span>
            <span>{renderInline(line.slice(2), idx)}</span>
          </div>,
        );
      } else {
        nodes.push(
          <p key={idx} className="min-h-[1.25rem]">
            {renderInline(line, idx)}
          </p>,
        );
      }
    });
    return nodes;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'B', title: 'Bold', fn: () => wrapSelection('**') },
              { label: 'I', title: 'Italic', fn: () => wrapSelection('*') },
              { label: 'U', title: 'Underline', fn: () => wrapSelection('__') },
              { label: 'S', title: 'Strikethrough', fn: () => wrapSelection('~~') },
              { label: 'Spoiler', title: 'Spoiler', fn: () => wrapSelection('||') },
              { label: 'Code', title: 'Inline Code', fn: () => wrapSelection('`') },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.fn}
                title={b.title}
                className="px-2.5 py-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-light-primary"
              >
                {b.label}
              </button>
            ))}
          </div>
          <CopyButton text={markdown} label="Copy Markdown" />
        </div>
        <textarea
          rows={14}
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          className={`${inputCls} font-mono text-mono-md`}
        />
      </div>

      <div className={cardCls}>
        <div className="flex items-center justify-between mb-gutter-md">
          <h2 className="font-title text-title-md">Live Discord Render</h2>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Click spoilers to reveal
          </span>
        </div>
        <div className="rounded-md bg-[#313338] text-[#DBDEE1] p-4 text-sm leading-relaxed">
          {renderLines()}
        </div>
      </div>
    </div>
  );
};

/* 5. Discord Server Planner */
interface ServerChannel {
  id: string;
  name: string;
  type: 'text' | 'voice' | 'announcement';
  isPrivate: boolean;
}

interface ServerCategory {
  id: string;
  name: string;
  channels: ServerChannel[];
}

export const DiscordServerPlanner: React.FC = () => {
  const [serverName, setServerName] = useState('EuphoricLabsX Community');
  const [categories, setCategories] = useState<ServerCategory[]>([
    {
      id: 'cat-1',
      name: 'INFORMATION',
      channels: [
        { id: 'c1', name: 'welcome-and-rules', type: 'announcement', isPrivate: false },
        { id: 'c2', name: 'announcements', type: 'announcement', isPrivate: false },
      ],
    },
    {
      id: 'cat-2',
      name: 'COMMUNITY',
      channels: [
        { id: 'c3', name: 'general-chat', type: 'text', isPrivate: false },
        { id: 'c4', name: 'showcase', type: 'text', isPrivate: false },
        { id: 'c5', name: 'Community Hangout', type: 'voice', isPrivate: false },
      ],
    },
    {
      id: 'cat-3',
      name: 'STAFF',
      channels: [
        { id: 'c6', name: 'mod-log', type: 'text', isPrivate: true },
      ],
    },
  ]);
  const [newCatName, setNewCatName] = useState('');
  const [newChannelInputs, setNewChannelInputs] = useState<Record<string, { name: string; type: ServerChannel['type'] }>>({});

  const addCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name: trimmed.toUpperCase(), channels: [] },
    ]);
    setNewCatName('');
  };

  const addChannel = (catId: string) => {
    const entry = newChannelInputs[catId];
    const name = entry?.name.trim();
    if (!name) return;
    const type = entry?.type || 'text';
    const formatted = type === 'voice' ? name : name.toLowerCase().replace(/\s+/g, '-');
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? {
              ...c,
              channels: [
                ...c.channels,
                { id: `ch-${Date.now()}`, name: formatted, type, isPrivate: false },
              ],
            }
          : c,
      ),
    );
    setNewChannelInputs((prev) => ({ ...prev, [catId]: { name: '', type } }));
  };

  const togglePrivate = (catId: string, chId: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? {
              ...c,
              channels: c.channels.map((ch) =>
                ch.id === chId ? { ...ch, isPrivate: !ch.isPrivate } : ch,
              ),
            }
          : c,
      ),
    );
  };

  const removeChannel = (catId: string, chId: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId ? { ...c, channels: c.channels.filter((ch) => ch.id !== chId) } : c,
      ),
    );
  };

  const markdownExport = useMemo(() => {
    const lines = [`# ${serverName}`];
    categories.forEach((cat) => {
      lines.push(`\n## ${cat.name}`);
      cat.channels.forEach((ch) => {
        const prefix = ch.type === 'voice' ? '[Voice]' : ch.type === 'announcement' ? '[News]' : '#';
        lines.push(`- ${prefix} ${ch.name}${ch.isPrivate ? ' (Private)' : ''}`);
      });
    });
    return lines.join('\n');
  }, [serverName, categories]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-md`}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
          <div className="flex-1">
            <label className={labelCls}>Server Name</label>
            <input value={serverName} onChange={(e) => setServerName(e.target.value)} className={inputCls} />
          </div>
          <div className="flex items-center gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category..."
              className={inputCls}
            />
            <button
              type="button"
              onClick={addCategory}
              className="px-3 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md whitespace-nowrap shrink-0"
            >
              Add Category
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {categories.map((cat) => {
            const draft = newChannelInputs[cat.id] || { name: '', type: 'text' as const };
            return (
              <div
                key={cat.id}
                className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md uppercase tracking-wider">{cat.name}</span>
                  <button
                    type="button"
                    onClick={() => setCategories((p) => p.filter((x) => x.id !== cat.id))}
                    className="text-light-error dark:text-dark-error font-label text-label-sm hover:underline"
                  >
                    Delete Category
                  </button>
                </div>

                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {cat.channels.map((ch) => (
                    <div key={ch.id} className="py-2 flex items-center justify-between gap-2 text-body-sm">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">
                          {ch.type === 'voice' ? 'volume_up' : ch.type === 'announcement' ? 'campaign' : 'tag'}
                        </span>
                        <span className="font-mono text-mono-sm">{ch.name}</span>
                        {ch.isPrivate && (
                          <span className="text-label-sm text-warning">· Private</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePrivate(cat.id, ch.id)}
                          className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                        >
                          {ch.isPrivate ? 'Make Public' : 'Make Private'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeChannel(cat.id, ch.id)}
                          aria-label="Remove channel"
                          className="text-light-on-surface-variant hover:text-light-error"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    value={draft.name}
                    onChange={(e) =>
                      setNewChannelInputs((p) => ({
                        ...p,
                        [cat.id]: { ...draft, name: e.target.value },
                      }))
                    }
                    placeholder="Channel name..."
                    className={`${inputCls} flex-1 min-w-[140px]`}
                  />
                  <select
                    value={draft.type}
                    onChange={(e) =>
                      setNewChannelInputs((p) => ({
                        ...p,
                        [cat.id]: { ...draft, type: e.target.value as ServerChannel['type'] },
                      }))
                    }
                    className="px-2.5 py-2 rounded bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
                  >
                    <option value="text">Text</option>
                    <option value="voice">Voice</option>
                    <option value="announcement">Announcement</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => addChannel(cat.id)}
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container font-label text-label-md hover:border-light-primary"
                  >
                    Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Discord Sidebar Preview */}
      <div className="flex flex-col gap-gutter-md">
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-gutter-sm">
            <h2 className="font-title text-title-sm">Channel Tree Preview</h2>
            <CopyButton text={markdownExport} label="Copy Plan" />
          </div>
          <div className="rounded-md bg-[#2B2D31] text-[#949BA4] p-3 text-sm">
            <div className="font-semibold text-white pb-2 mb-2 border-b border-[#1E1F22]">
              {serverName || 'My Server'}
            </div>
            <div className="flex flex-col gap-3">
              {categories.map((cat) => (
                <div key={cat.id}>
                  <div className="text-[11px] font-semibold uppercase tracking-wider mb-1 text-[#949BA4]">
                    ▾ {cat.name}
                  </div>
                  <div className="flex flex-col gap-0.5 pl-1">
                    {cat.channels.map((ch) => (
                      <div key={ch.id} className="flex items-center justify-between px-1.5 py-1 rounded hover:bg-[#35373C] text-[#DBDEE1]">
                        <span className="flex items-center gap-1.5 truncate">
                          <span className="material-symbols-outlined text-[15px] text-[#80848E]">
                            {ch.type === 'voice' ? 'volume_up' : ch.type === 'announcement' ? 'campaign' : 'tag'}
                          </span>
                          <span className="truncate">{ch.name}</span>
                        </span>
                        {ch.isPrivate && (
                          <span className="material-symbols-outlined text-[13px] text-[#80848E]">lock</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 6. Discord Profile Preview */
export const DiscordProfilePreview: React.FC = () => {
  const [displayName, setDisplayName] = useState('EuphoricLabsX');
  const [username, setUsername] = useState('euphoriclabsx');
  const [pronouns, setPronouns] = useState('they/them');
  const [statusText, setStatusText] = useState('Building client-side tools');
  const [bio, setBio] = useState(
    'Full-stack developer & community organizer.\nOpen for collaborations and design reviews.',
  );
  const [bannerColor, setBannerColor] = useState('#004AC6');
  const [accentColor, setAccentColor] = useState('#2563EB');
  const [cardTheme, setCardTheme] = useState<'dark' | 'light'>('dark');

  const isDarkCard = cardTheme === 'dark';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Customize Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div>
            <label className={labelCls}>Display Name</label>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div>
            <label className={labelCls}>Pronouns</label>
            <input value={pronouns} onChange={(e) => setPronouns(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Custom Status</label>
            <input value={statusText} onChange={(e) => setStatusText(e.target.value)} className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls}>About Me (Bio)</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className={inputCls} />
        </div>
        <div className="grid grid-cols-3 gap-gutter-sm">
          <div>
            <label className={labelCls}>Banner</label>
            <input
              type="color"
              value={bannerColor}
              onChange={(e) => setBannerColor(e.target.value)}
              className="w-full h-10 rounded border border-light-outline-variant cursor-pointer"
            />
          </div>
          <div>
            <label className={labelCls}>Accent</label>
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-full h-10 rounded border border-light-outline-variant cursor-pointer"
            />
          </div>
          <div>
            <label className={labelCls}>Card Theme</label>
            <select
              value={cardTheme}
              onChange={(e) => setCardTheme(e.target.value as 'dark' | 'light')}
              className={inputCls}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>
      </div>

      <div className={`${cardCls} flex items-center justify-center`}>
        <div
          className={`w-full max-w-sm rounded-lg overflow-hidden shadow-lg border ${
            isDarkCard ? 'bg-[#111214] text-[#DBDEE1] border-[#2B2D31]' : 'bg-white text-[#1E1F22] border-slate-200'
          }`}
        >
          <div className="h-24 w-full" style={{ backgroundColor: bannerColor }} />
          <div className="px-4 pb-4 relative">
            <div
              className={`w-20 h-20 rounded-full -mt-10 border-4 flex items-center justify-center text-2xl font-bold text-white ${
                isDarkCard ? 'border-[#111214]' : 'border-white'
              }`}
              style={{ backgroundColor: accentColor }}
            >
              {(displayName || 'U')[0].toUpperCase()}
            </div>
            <div
              className={`mt-3 p-3 rounded-md ${
                isDarkCard ? 'bg-[#1E1F22]' : 'bg-slate-100'
              }`}
            >
              <div className="font-bold text-lg">{displayName || 'Display Name'}</div>
              <div className="text-xs opacity-75">
                {username || 'username'} {pronouns ? `· ${pronouns}` : ''}
              </div>
              {statusText && (
                <div className="text-xs mt-2 pt-2 border-t border-black/10 dark:border-white/10">
                  {statusText}
                </div>
              )}
              <div className="mt-3 pt-2 border-t border-black/10 dark:border-white/10">
                <div className="text-[11px] font-semibold uppercase tracking-wider opacity-70 mb-1">
                  About Me
                </div>
                <p className="text-xs whitespace-pre-wrap leading-relaxed">{bio}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
