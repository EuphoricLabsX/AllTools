import React, { useMemo, useState } from 'react';
import { CATEGORY_MAP, CategoryId, TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';

export const CategoryPage: React.FC<{ categoryId: CategoryId }> = ({ categoryId }) => {
  const { openTool, navigate, isFavorite, toggleFavorite } = useApp();
  const [query, setQuery] = useState('');

  const cat = CATEGORY_MAP[categoryId];
  const tools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter(
      (t) =>
        t.category === categoryId &&
        (!q ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.keywords.some((k) => k.toLowerCase().includes(q))),
    );
  }, [categoryId, query]);

  if (!cat) return null;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-start gap-gutter-md">
          <div className="w-12 h-12 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
            <span className="material-symbols-outlined text-[26px]">{cat.icon}</span>
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {cat.name}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {cat.heroSummary}
            </p>
          </div>
        </div>
        <div className="relative w-full sm:w-64 shrink-0">
          <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-2.5 pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${cat.shortName.toLowerCase()} tools...`}
            className="w-full pl-9 pr-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-sm focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
        </div>
      </section>

      {tools.length === 0 ? (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            search_off
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No {cat.name.toLowerCase()} matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {tools.map((tool) => {
            const fav = isFavorite(tool.id);
            return (
              <div
                key={tool.id}
                onClick={() => openTool(tool.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openTool(tool.id);
                  }
                }}
                className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md hover:border-light-primary dark:hover:border-dark-primary flex flex-col justify-between gap-gutter-xs transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0">
                      {tool.icon}
                    </span>
                    <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      {tool.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(tool.id);
                    }}
                    aria-label={fav ? 'Remove favorite' : 'Add favorite'}
                    className={
                      fav
                        ? 'text-light-primary dark:text-dark-primary shrink-0'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0'
                    }
                  >
                    <span className={`material-symbols-outlined text-[18px] ${fav ? 'material-symbols-filled' : ''}`}>
                      {fav ? 'star' : 'star_border'}
                    </span>
                  </button>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {tool.description}
                </p>
              </div>
            );
          })}
        </section>
      )}

      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Related Categories
        </h2>
        <div className="flex flex-wrap gap-gutter-sm">
          {cat.related.map((relId) => {
            const rel = CATEGORY_MAP[relId];
            if (!rel) return null;
            return (
              <button
                key={rel.id}
                type="button"
                onClick={() => navigate({ type: 'category', categoryId: rel.id })}
                className="px-gutter-md py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                {rel.name}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
