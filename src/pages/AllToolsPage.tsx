import React, { useMemo, useState } from 'react';
import { CATEGORIES, CategoryId, TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';

export const AllToolsPage: React.FC = () => {
  const { openTool, isFavorite, toggleFavorite } = useApp();
  const [activeCat, setActiveCat] = useState<CategoryId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'az' | 'category'>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TOOLS.filter((t) => {
      const matchCat = activeCat === 'all' || t.category === activeCat;
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q));
      return matchCat && matchQ;
    });

    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'category') {
      return [...list].sort(
        (a, b) =>
          a.categoryLabel.localeCompare(b.categoryLabel) || a.name.localeCompare(b.name),
      );
    }
    return [...list].sort(
      (a, b) => (a.popularRank ?? 999) - (b.popularRank ?? 999),
    );
  }, [activeCat, query, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setActiveCat('all');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            All Tools Directory
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Browse every utility across all 7 categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="relative flex items-center w-full sm:w-56">
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none">
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tools..."
              className="w-full pl-9 pr-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-sm focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'az' | 'category')}
            aria-label="Sort tools"
            className="px-gutter-sm py-1.5 rounded bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
          >
            <option value="popular">Sort: Popular</option>
            <option value="az">Sort: A–Z</option>
            <option value="category">Sort: Category</option>
          </select>

          <div className="inline-flex p-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'grid'
                  ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'list'
                  ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">view_list</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-gutter-xs" role="tablist" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => setActiveCat('all')}
          className={`px-gutter-md py-1.5 rounded-lg font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
            activeCat === 'all'
              ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container'
              : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          All ({TOOLS.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCat(cat.id)}
            className={`px-gutter-md py-1.5 rounded-lg font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
              activeCat === cat.id
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container'
                : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {cat.shortName}
          </button>
        ))}
      </div>

      {/* Tools Grid / List */}
      {filteredTools.length === 0 ? (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[36px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            search_off
          </span>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            No matching tools found
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            Try searching for another keyword or reset your category filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-gutter-xs px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === 'list'
              ? 'grid grid-cols-1 gap-gutter-sm'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md'
          }
        >
          {filteredTools.map((tool) => {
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
                className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      {tool.name}
                    </h2>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {tool.categoryLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(tool.id);
                    }}
                    aria-label={fav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
                    className={`p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container shrink-0 ${
                      fav
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] ${fav ? 'material-symbols-filled' : ''}`}
                    >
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
        </div>
      )}
    </div>
  );
};
