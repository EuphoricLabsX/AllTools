import React from 'react';
import { CATEGORY_MAP, TOOLS, ToolMeta } from '../data/tools';
import { useApp } from '../context/AppContext';

export const ToolShell: React.FC<{
  tool: ToolMeta;
  children: React.ReactNode;
}> = ({ tool, children }) => {
  const { navigate, openTool, isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(tool.id);
  const category = CATEGORY_MAP[tool.category];
  const related = TOOLS.filter(
    (t) => t.category === tool.category && t.id !== tool.id,
  ).slice(0, 4);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Tool Header */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-start gap-gutter-md min-w-0">
          <div className="w-11 h-11 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              {tool.icon}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-0.5">
              <button
                type="button"
                onClick={() => navigate({ type: 'category', categoryId: tool.category })}
                className="hover:text-light-primary dark:hover:text-dark-primary hover:underline"
              >
                {category?.name}
              </button>
              <span aria-hidden="true">·</span>
              <span>Client-side</span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {tool.name}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {tool.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            className={`inline-flex items-center gap-1.5 px-gutter-md py-2 rounded border font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
              fav
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border-transparent'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] ${fav ? 'material-symbols-filled' : ''}`}
              aria-hidden="true"
            >
              {fav ? 'star' : 'star_border'}
            </span>
            <span>{fav ? 'Favorited' : 'Favorite'}</span>
          </button>
        </div>
      </section>

      {/* Interactive Tool Body */}
      <section>{children}</section>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              More in {category?.name}
            </h2>
            <button
              type="button"
              onClick={() => navigate({ type: 'category', categoryId: tool.category })}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              View all {category?.count}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openTool(item.id)}
                className="text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-1"
              >
                <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                  {item.name}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                  {item.shortDescription}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
