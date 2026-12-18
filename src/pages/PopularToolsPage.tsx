import React from 'react';
import { TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';

export const PopularToolsPage: React.FC = () => {
  const { openTool, isFavorite, toggleFavorite } = useApp();

  const ranked = TOOLS.filter((t) => typeof t.popularRank === 'number').sort(
    (a, b) => (a.popularRank || 99) - (b.popularRank || 99),
  );

  const additionalPopular = [
    'regex-tester',
    'pomodoro-timer',
    'color-picker',
    'gpa-calculator',
    'unit-converter',
    'image-compressor',
  ]
    .map((id) => TOOLS.find((t) => t.id === id)!)
    .filter(Boolean);

  const allPopular = [...ranked, ...additionalPopular];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Popular Tools
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Most frequently used utilities across the AllTools community.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {allPopular.map((tool, index) => {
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
              className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  #{index + 1} · {tool.categoryLabel}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(tool.id);
                    }}
                    aria-label={fav ? 'Remove favorite' : 'Add favorite'}
                    className={
                      fav
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }
                  >
                    <span className={`material-symbols-outlined text-[18px] ${fav ? 'material-symbols-filled' : ''}`}>
                      {fav ? 'star' : 'star_border'}
                    </span>
                  </button>
                  <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary">
                    {tool.icon}
                  </span>
                </div>
              </div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {tool.name}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {tool.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
