import React from 'react';
import { TOOL_MAP } from '../data/tools';
import { useApp } from '../context/AppContext';

export const FavoritesPage: React.FC = () => {
  const { favorites, toggleFavorite, openTool, navigate } = useApp();

  const favTools = favorites.map((id) => TOOL_MAP[id]).filter(Boolean);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Saved Favorites
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Pin your go-to utilities for one-click access.
        </p>
      </div>

      {favTools.length === 0 ? (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[36px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            star_border
          </span>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            No favorites saved yet
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Click the star icon on any tool page to pin it here.
          </p>
          <button
            type="button"
            onClick={() => navigate({ type: 'all-tools' })}
            className="mt-gutter-xs px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Explore All Tools
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {favTools.map((tool) => (
            <article
              key={tool.id}
              className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    {tool.name}
                  </h2>
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {tool.categoryLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavorite(tool.id)}
                  aria-label={`Remove ${tool.name} from favorites`}
                  className="text-light-primary dark:text-dark-primary hover:opacity-80 shrink-0"
                >
                  <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                    star
                  </span>
                </button>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {tool.shortDescription}
              </p>
              <button
                type="button"
                onClick={() => openTool(tool.id)}
                className="self-start font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Open Tool →
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
