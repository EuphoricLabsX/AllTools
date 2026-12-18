import React from 'react';
import { TOOL_MAP } from '../data/tools';
import { formatRelativeTime, useApp } from '../context/AppContext';

export const RecentlyUsedPage: React.FC = () => {
  const { recent, clearRecent, openTool, navigate } = useApp();

  const items = recent
    .map((entry) => ({ entry, tool: TOOL_MAP[entry.toolId] }))
    .filter((x) => Boolean(x.tool));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Recently Used
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your local session history stored privately in your browser.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearRecent}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
            <span>Clear History</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[36px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            history
          </span>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            No recent tools
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tools you open will appear here for quick access.
          </p>
          <button
            type="button"
            onClick={() => navigate({ type: 'all-tools' })}
            className="mt-gutter-xs px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md"
          >
            Browse All Tools
          </button>
        </div>
      ) : (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {items.map(({ entry, tool }) => (
            <div
              key={entry.toolId}
              className="p-gutter-md flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-10 h-10 rounded bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                  <span className="material-symbols-outlined text-[20px]">{tool.icon}</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                    {tool.name}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {tool.categoryLabel} · Last opened {formatRelativeTime(entry.timestamp)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openTool(tool.id)}
                className="px-gutter-md py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap shrink-0"
              >
                Open
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
