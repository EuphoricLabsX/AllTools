import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';

export const CommandPalette: React.FC = () => {
  const { searchOpen, setSearchOpen, openTool, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS.slice(0, 8);
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)),
    ).slice(0, 12);
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!searchOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(results.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      openTool(results[selectedIndex].id);
      setSearchOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-start justify-center pt-[12vh] px-4"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Quick search tools"
    >
      <div
        className="w-full max-w-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-gutter-sm px-gutter-md py-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            search
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 56+ tools by name, category, or keyword..."
            className="flex-1 bg-transparent text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant font-body text-body-md focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="px-2 py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {results.length === 0 ? (
            <div className="p-gutter-lg text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[28px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                search_off
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No tools matched &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate({ type: 'all-tools' });
                }}
                className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
              >
                Browse All Tools
              </button>
            </div>
          ) : (
            results.map((tool, index) => {
              const active = index === selectedIndex;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(index)}
                  onClick={() => {
                    openTool(tool.id);
                    setSearchOpen(false);
                  }}
                  className={`w-full text-left px-gutter-md py-3 flex items-center justify-between gap-gutter-md transition-colors ${
                    active
                      ? 'bg-light-surface-container dark:bg-dark-surface-container-high'
                      : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="w-8 h-8 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                      <span className="material-symbols-outlined text-[18px]">{tool.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {tool.name}
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {tool.categoryLabel} · {tool.shortDescription}
                      </div>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                    arrow_forward
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-gutter-md py-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open tool</span>
          </div>
          <div className="flex items-center gap-2">
            {CATEGORIES.slice(0, 3).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate({ type: 'category', categoryId: cat.id });
                }}
                className="hover:text-light-primary dark:hover:text-dark-primary"
              >
                {cat.shortName}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
