import React, { useMemo, useState } from 'react';
import { CATEGORIES, TOOL_MAP, TOOLS } from '../data/tools';
import { formatRelativeTime, useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { navigate, openTool, recent } = useApp();
  const [heroQuery, setHeroQuery] = useState('');

  const heroMatches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)),
    ).slice(0, 6);
  }, [heroQuery]);

  const popularTools = useMemo(
    () =>
      TOOLS.filter((t) => typeof t.popularRank === 'number')
        .sort((a, b) => (a.popularRank || 99) - (b.popularRank || 99))
        .slice(0, 4),
    [],
  );

  const recentTools = useMemo(
    () =>
      recent
        .map((r) => ({ item: r, tool: TOOL_MAP[r.toolId] }))
        .filter((x) => Boolean(x.tool))
        .slice(0, 3),
    [recent],
  );

  return (
    <div className="flex flex-col gap-section">
      {/* Hero Section */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col items-start gap-gutter-md">
        <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tracking-wide">
          56 Free Online Utilities · Client-Side Suite
        </span>
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Everything You Need. One Place.
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Fast, privacy-first tools for Discord communities, software developers, writers, students, and creators—built by EuphoricLabsX with zero clutter.
          </p>
        </div>
        <div className="w-full max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm pt-gutter-xs relative">
          <div className="relative flex-1 flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && heroMatches[0]) {
                  openTool(heroMatches[0].id);
                }
              }}
              placeholder="Find a tool (e.g. JSON Formatter, Discord Timestamp, QR Code)..."
              className="w-full pl-9 pr-4 py-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            {heroMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {heroMatches.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => openTool(tool.id)}
                    className="w-full text-left px-gutter-md py-2.5 flex items-center justify-between hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {tool.name}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {tool.categoryLabel} · {tool.shortDescription}
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary shrink-0 ml-2">
                      arrow_forward
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate({ type: 'all-tools' })}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <span>Explore Tools</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>

      {/* Browse Categories */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Browse Categories
          </h2>
          <button
            type="button"
            onClick={() => navigate({ type: 'all-tools' })}
            className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
          >
            View all 56 tools
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate({ type: 'category', categoryId: cat.id })}
              className={`text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors ${
                cat.id === 'utilities' ? 'sm:col-span-2' : ''
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary">
                  {cat.icon}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {cat.count} tools
                </span>
              </div>
              <div>
                <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                  {cat.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cat.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Tools & Recently Used Split */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        <div className="lg:col-span-2 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Popular Tools
            </h2>
            <button
              type="button"
              onClick={() => navigate({ type: 'popular' })}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              See all
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {popularTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                className="text-left bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    {tool.name}
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    arrow_forward
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {tool.shortDescription}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Recently Used
            </h2>
            <button
              type="button"
              onClick={() => navigate({ type: 'recent' })}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              History
            </button>
          </div>
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {recentTools.length === 0 ? (
              <div className="p-gutter-lg text-center flex flex-col items-center gap-2">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No recent tools yet. Open any utility to track it here.
                </p>
              </div>
            ) : (
              recentTools.map(({ item, tool }) => (
                <button
                  key={item.toolId}
                  type="button"
                  onClick={() => openTool(tool.id)}
                  className="w-full text-left p-gutter-md flex items-center justify-between hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div>
                    <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      {tool.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    chevron_right
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Why AllTools */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
            bolt
          </span>
          <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
            Instant Client-Side Execution
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tools run directly in your browser with zero wait times and no account required.
          </p>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
            verified_user
          </span>
          <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
            Privacy by Design
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your JSON, passwords, and text stay on your device—never logged on external servers.
          </p>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
            tune
          </span>
          <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
            Unified Workspace
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Consistent keyboard shortcuts, light &amp; dark themes, and local favorites across all 56 utilities.
          </p>
        </div>
      </section>
    </div>
  );
};
