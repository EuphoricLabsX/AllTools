import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { CopyButton } from '../components/CopyButton';

const cardCls =
  'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg';
const inputCls =
  'w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

/* 41. Username Generator */
const NICHE_WORDS: Record<string, string[]> = {
  tech: ['dev', 'stack', 'code', 'byte', 'pixel', 'cloud', 'node', 'script', 'sys', 'logic'],
  gaming: ['nova', 'apex', 'shadow', 'drift', 'vortex', 'frost', 'blitz', 'strike', 'echo', 'rift'],
  design: ['studio', 'craft', 'form', 'grid', 'hue', 'mono', 'frame', 'type', 'shape', 'flux'],
  minimal: ['arc', 'zen', 'kai', 'sol', 'elm', 'oak', 'lyn', 'vyn', 'oro', 'lux'],
};

export const UsernameGenerator: React.FC = () => {
  const [keyword, setKeyword] = useState('euphoriclabsx');
  const [niche, setNiche] = useState<'tech' | 'gaming' | 'design' | 'minimal'>('tech');
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [seed, setSeed] = useState(1);

  const handles = useMemo(() => {
    const base = keyword.trim().toLowerCase().replace(/[^a-z0-9]/g, '') || 'creator';
    const pool = NICHE_WORDS[niche];
    const results: string[] = [];
    for (let i = 0; i < 12; i++) {
      const mod = pool[(i + seed) % pool.length];
      const num = includeNumbers ? String(((i * 17 + seed * 13) % 89) + 10) : '';
      if (i % 3 === 0) results.push(`${base}${mod}${num}`);
      else if (i % 3 === 1) results.push(`${mod}_${base}${num}`);
      else results.push(`${base}.${mod}${num}`);
    }
    return results;
  }, [keyword, niche, includeNumbers, seed]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={`${cardCls} flex flex-wrap items-end gap-gutter-md`}>
        <div className="flex-1 min-w-[180px]">
          <label className="block font-label text-label-sm mb-1">Root Keyword</label>
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Style Niche</label>
          <select
            value={niche}
            onChange={(e) => setNiche(e.target.value as typeof niche)}
            className={inputCls}
          >
            <option value="tech">Tech &amp; Dev</option>
            <option value="gaming">Gaming</option>
            <option value="design">Design</option>
            <option value="minimal">Minimal</option>
          </select>
        </div>
        <label className="inline-flex items-center gap-2 py-2 cursor-pointer text-body-sm">
          <input
            type="checkbox"
            checked={includeNumbers}
            onChange={(e) => setIncludeNumbers(e.target.checked)}
          />
          <span>Append numbers</span>
        </label>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
        >
          Regenerate
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {handles.map((h) => (
          <div key={h} className={`${cardCls} p-gutter-md flex items-center justify-between gap-2`}>
            <span className="font-mono text-mono-md truncate">@{h}</span>
            <CopyButton text={h} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* 42. Bio Generator */
export const BioGenerator: React.FC = () => {
  const [role, setRole] = useState('Product Designer & Developer');
  const [focus, setFocus] = useState('fast web tools and clean design systems');
  const [cta, setCta] = useState('Try AllTools below ↓');
  const [platform, setPlatform] = useState<'X / Twitter' | 'Instagram' | 'YouTube' | 'LinkedIn'>('X / Twitter');

  const variations = useMemo(
    () => [
      `${role}. Building ${focus}. ${cta}`,
      `Crafting ${focus} as a ${role}. Sharing daily workflows and tips. ${cta}`,
      `${role} focused on ${focus}. Open to collaborations. ${cta}`,
      `Helping teams ship ${focus}. | ${role} | ${cta}`,
    ],
    [role, focus, cta],
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div>
          <label className="block font-label text-label-sm mb-1">Platform</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value as typeof platform)} className={inputCls}>
            <option>X / Twitter</option>
            <option>Instagram</option>
            <option>YouTube</option>
            <option>LinkedIn</option>
          </select>
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Role / Title</label>
          <input value={role} onChange={(e) => setRole(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">What You Build or Share</label>
          <input value={focus} onChange={(e) => setFocus(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Call to Action</label>
          <input value={cta} onChange={(e) => setCta(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {variations.map((bio, i) => (
          <div key={i} className={`${cardCls} flex flex-col gap-2`}>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {platform} · {bio.length} chars
              </span>
              <CopyButton text={bio} />
            </div>
            <p className="font-body text-body-md">{bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 43. Hashtag Generator */
export const HashtagGenerator: React.FC = () => {
  const [topic, setTopic] = useState('webdev');
  const [platform, setPlatform] = useState<'Instagram' | 'YouTube' | 'TikTok' | 'X'>('Instagram');

  const tags = useMemo(() => {
    const clean = topic.trim().toLowerCase().replace(/[^a-z0-9]/g, '') || 'creative';
    const suffixes = ['tips', 'community', 'workflow', 'guide', 'daily', '2026', 'tools', 'inspiration', 'hacks', 'tutorial', 'design', 'pro'];
    return suffixes.map((s) => `#${clean}${s}`);
  }, [topic]);

  const joined = tags.join(' ');

  return (
    <div className={`${cardCls} flex flex-col gap-gutter-md`}>
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="flex-1">
            <label className="block font-label text-label-sm mb-1">Topic Keyword</label>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Platform</label>
            <select value={platform} onChange={(e) => setPlatform(e.target.value as typeof platform)} className={inputCls}>
              <option>Instagram</option>
              <option>YouTube</option>
              <option>TikTok</option>
              <option>X</option>
            </select>
          </div>
        </div>
        <CopyButton text={joined} label="Copy All Tags" />
      </div>

      <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md leading-relaxed">
        {joined}
      </div>
    </div>
  );
};

/* 44. QR Code Generator (Real qrcode library) */
export const QrCodeGenerator: React.FC = () => {
  const [content, setContent] = useState('https://euphoriclabsx.pages.dev');
  const [fgColor, setFgColor] = useState('#111827');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [margin, setMargin] = useState(2);
  const [svgMarkup, setSvgMarkup] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const text = content || ' ';
    if (canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        text,
        {
          width: 240,
          margin,
          color: { dark: fgColor, light: bgColor },
        },
        () => {},
      );
    }
    QRCode.toString(
      text,
      { type: 'svg', margin, color: { dark: fgColor, light: bgColor } },
      (err, str) => {
        if (!err && str) setSvgMarkup(str);
      },
    );
  }, [content, fgColor, bgColor, margin]);

  const downloadPng = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qrcode.png';
    a.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qrcode.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div>
          <label className="block font-label text-label-sm mb-1">URL or Text Content</label>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="https://example.com"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-3 gap-gutter-sm">
          <div>
            <label className="block font-label text-label-sm mb-1">Foreground</label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-10 rounded border border-light-outline-variant cursor-pointer"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Background</label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-10 rounded border border-light-outline-variant cursor-pointer"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Quiet Margin</label>
            <input
              type="number"
              min={0}
              max={8}
              value={margin}
              onChange={(e) => setMargin(Math.max(0, Math.min(8, Number(e.target.value))))}
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={downloadPng}
            className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Download PNG
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            Download SVG
          </button>
        </div>
      </div>

      <div className={`${cardCls} flex flex-col items-center justify-center gap-gutter-sm`}>
        <canvas
          ref={canvasRef}
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant"
        />
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Scan with any mobile camera to verify
        </span>
      </div>
    </div>
  );
};

/* 45. Image Compressor */
export const ImageCompressor: React.FC = () => {
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState(0);
  const [quality, setQuality] = useState(0.75);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/webp');
  const [fileName, setFileName] = useState('image');

  const compressFile = (src: string, q: number, fmt: 'image/jpeg' | 'image/webp') => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          setCompressedSize(blob.size);
          setCompressedUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        fmt,
        q,
      );
    };
    img.src = src;
  };

  const handleFile = (file?: File) => {
    if (!file) return;
    setFileName(file.name.replace(/\.[^.]+$/, ''));
    setOriginalSize(file.size);
    const url = URL.createObjectURL(file);
    setOriginalUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    compressFile(url, quality, format);
  };

  useEffect(() => {
    if (originalUrl) compressFile(originalUrl, quality, format);
  }, [quality, format]);

  const fmtBytes = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`);
  const savings = originalSize > 0 && compressedSize > 0 ? Math.round(((originalSize - compressedSize) / originalSize) * 100) : 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className={`${cardCls} flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md`}>
        <div>
          <label className="block font-label text-label-sm mb-1">Upload PNG, JPG, or WebP</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="text-body-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div>
            <label className="block font-label text-label-sm mb-1">Quality ({Math.round(quality * 100)}%)</label>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/webp')}
              className="px-2.5 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
            >
              <option value="image/webp">WebP</option>
              <option value="image/jpeg">JPEG</option>
            </select>
          </div>
        </div>
      </div>

      {compressedUrl && (
        <div className={`${cardCls} flex flex-col gap-gutter-md`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-mono-sm tabular-nums">
              Original: {fmtBytes(originalSize)} → Compressed: {fmtBytes(compressedSize)} ({savings}% saved)
            </div>
            <a
              href={compressedUrl}
              download={`${fileName}-compressed.${format === 'image/webp' ? 'webp' : 'jpg'}`}
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
            >
              Download Compressed
            </a>
          </div>
          <img
            src={compressedUrl}
            alt="Compressed preview"
            referrerPolicy="no-referrer"
            className="max-h-96 object-contain rounded border border-light-outline-variant dark:border-dark-outline-variant"
          />
        </div>
      )}
    </div>
  );
};

/* 46. YouTube Thumbnail Preview */
export const YoutubeThumbnailPreview: React.FC = () => {
  const [title, setTitle] = useState('How I Built 56 Client-Side Tools in One Workspace');
  const [channel, setChannel] = useState('EuphoricLabsX');
  const [views, setViews] = useState('142K views · 2 days ago');
  const [duration, setDuration] = useState('12:48');
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  const handleUpload = (file?: File) => {
    if (!file) return;
    setThumbUrl(URL.createObjectURL(file));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className={`${cardCls} flex flex-col gap-gutter-md`}>
        <div>
          <label className="block font-label text-label-sm mb-1">Upload Thumbnail (16:9)</label>
          <input type="file" accept="image/*" onChange={(e) => handleUpload(e.target.files?.[0])} className="text-body-sm" />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Video Title</label>
          <textarea rows={2} value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Channel Name</label>
          <input value={channel} onChange={(e) => setChannel(e.target.value)} className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-label text-label-sm mb-1">Metadata</label>
            <input value={views} onChange={(e) => setViews(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Duration</label>
            <input value={duration} onChange={(e) => setDuration(e.target.value)} className={inputCls} />
          </div>
        </div>
      </div>

      <div className={`${cardCls} lg:col-span-2 flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-sm">Home Feed Mockup</h2>
        <div className="max-w-sm">
          <div className="relative aspect-video rounded-md overflow-hidden bg-gradient-to-br from-slate-800 to-blue-900 flex items-center justify-center text-white">
            {thumbUrl ? (
              <img src={thumbUrl} alt="Thumbnail preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              <span className="font-headline text-title-md px-6 text-center">Upload a 16:9 thumbnail image to preview</span>
            )}
            <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white font-mono text-[11px] tabular-nums">
              {duration}
            </span>
          </div>
          <div className="flex gap-3 mt-3">
            <div className="w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary-container text-white flex items-center justify-center font-semibold shrink-0">
              {channel[0]?.toUpperCase() || 'C'}
            </div>
            <div className="min-w-0">
              <h3 className="font-title text-title-sm line-clamp-2 text-light-on-surface dark:text-dark-on-surface">
                {title}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {channel}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {views}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
