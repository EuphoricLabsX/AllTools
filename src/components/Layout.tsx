import React from 'react';
import { CATEGORIES, CATEGORY_MAP, TOOL_MAP } from '../data/tools';
import { useApp } from '../context/AppContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    darkMode,
    toggleDarkMode,
    setSearchOpen,
    mobileNavOpen,
    setMobileNavOpen,
    favorites,
    recent,
  } = useApp();

  const navItems = [
    { id: 'home', label: 'Home', icon: 'home', active: route.type === 'home', onClick: () => navigate({ type: 'home' }) },
    { id: 'all-tools', label: 'All Tools', icon: 'apps', active: route.type === 'all-tools', onClick: () => navigate({ type: 'all-tools' }) },
    { id: 'popular', label: 'Popular Tools', icon: 'trending_up', active: route.type === 'popular', onClick: () => navigate({ type: 'popular' }) },
    { id: 'recent', label: 'Recently Used', icon: 'history', active: route.type === 'recent', onClick: () => navigate({ type: 'recent' }), count: recent.length },
    { id: 'favorites', label: 'Favorites', icon: 'star', active: route.type === 'favorites', onClick: () => navigate({ type: 'favorites' }), count: favorites.length },
  ];

  const renderSidebarContent = () => (
    <>
      <div className="h-14 px-gutter-md flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
        <button
          type="button"
          onClick={() => navigate({ type: 'home' })}
          className="flex items-center gap-gutter-sm text-left focus-visible:outline-2 focus-visible:outline-light-primary rounded"
        >
          <div className="w-7 h-7 rounded bg-light-primary dark:bg-dark-primary-container flex items-center justify-center text-light-on-primary dark:text-dark-on-primary-container shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">widgets</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">AllTools</span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">EuphoricLabsX</span>
          </div>
        </button>
        {mobileNavOpen && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>

      <nav className="flex-1 p-gutter-sm flex flex-col gap-gutter-lg overflow-y-auto" aria-label="Primary Navigation">
        <div className="flex flex-col gap-0.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-sm py-2 rounded font-label text-label-lg transition-colors whitespace-nowrap ${
                item.active
                  ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              <span className="flex items-center gap-gutter-sm min-w-0">
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    item.active ? 'text-light-primary dark:text-dark-primary' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="px-gutter-sm py-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Categories
          </p>
          {CATEGORIES.map((cat) => {
            const active =
              (route.type === 'category' && route.categoryId === cat.id) ||
              (route.type === 'tool' && TOOL_MAP[route.toolId]?.category === cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ type: 'category', categoryId: cat.id })}
                className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-sm py-1.5 rounded font-body text-body-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-medium'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      active ? 'text-light-primary dark:text-dark-primary' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {cat.icon}
                  </span>
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => navigate({ type: 'settings' })}
            className={`w-full flex items-center gap-gutter-sm px-gutter-sm py-2 rounded font-body text-body-sm transition-colors whitespace-nowrap ${
              route.type === 'settings'
                ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-medium'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">settings</span>
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ type: 'legal' })}
            className={`w-full flex items-center gap-gutter-sm px-gutter-sm py-2 rounded font-body text-body-sm transition-colors whitespace-nowrap ${
              route.type === 'legal'
                ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-medium'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">gavel</span>
            <span>Copyright &amp; Legal</span>
          </button>
        </div>
      </nav>
    </>
  );

  const renderBreadcrumb = () => {
    switch (route.type) {
      case 'home':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Home</span>;
      case 'all-tools':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">All Tools</span>;
      case 'popular':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Popular Tools</span>;
      case 'recent':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Recently Used</span>;
      case 'favorites':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Favorites</span>;
      case 'settings':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Settings</span>;
      case 'legal':
        return <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Copyright &amp; Legal</span>;
      case 'category': {
        const cat = CATEGORY_MAP[route.categoryId];
        return (
          <div className="flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <button type="button" onClick={() => navigate({ type: 'home' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface">
              Home
            </button>
            <span>/</span>
            <span className="text-light-on-surface dark:text-dark-on-surface">{cat?.name || 'Category'}</span>
          </div>
        );
      }
      case 'tool': {
        const tool = TOOL_MAP[route.toolId];
        const cat = tool ? CATEGORY_MAP[tool.category] : null;
        return (
          <div className="flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            <button type="button" onClick={() => navigate({ type: 'home' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface shrink-0">
              Home
            </button>
            <span>/</span>
            {cat && (
              <>
                <button
                  type="button"
                  onClick={() => navigate({ type: 'category', categoryId: cat.id })}
                  className="hover:text-light-on-surface dark:hover:text-dark-on-surface shrink-0 hidden sm:inline"
                >
                  {cat.name}
                </button>
                <span className="hidden sm:inline">/</span>
              </>
            )}
            <span className="text-light-on-surface dark:text-dark-on-surface truncate">{tool?.name}</span>
          </div>
        );
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Desktop Left Sidebar */}
      <aside className="w-60 shrink-0 hidden lg:flex flex-col min-h-screen bg-light-surface dark:bg-dark-surface border-r border-light-outline-variant dark:border-dark-outline-variant sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/40"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-64 h-full bg-light-surface dark:bg-dark-surface border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="h-14 shrink-0 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md sm:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <nav aria-label="Breadcrumb" className="min-w-0 truncate">
              {renderBreadcrumb()}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="relative hidden sm:flex items-center w-64 pl-9 pr-12 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-left text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <span className="truncate">Search 56+ tools...</span>
              <kbd className="absolute right-2 px-1.5 py-0.5 rounded-sm bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search tools"
              className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[18px]">search</span>
            </button>
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ type: 'settings' })}
              aria-label="Settings and preferences"
              className="w-9 h-9 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center font-label text-label-md hover:opacity-90 transition-opacity"
            >
              AT
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-gutter-md sm:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          {children}
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-gutter-lg py-gutter-md">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                AllTools — Everything You Need. One Place.
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                A product by EuphoricLabsX. · © 2026 EuphoricLabsX. All Rights Reserved.
              </p>
            </div>
            <nav
              className="flex flex-wrap items-center gap-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-label="Footer Navigation"
            >
              <button type="button" onClick={() => navigate({ type: 'legal', section: 'about' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap">About</button>
              <button type="button" onClick={() => navigate({ type: 'all-tools' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap">All Tools</button>
              <button type="button" onClick={() => navigate({ type: 'legal', section: 'privacy' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap">Privacy Policy</button>
              <button type="button" onClick={() => navigate({ type: 'legal', section: 'terms' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap">Terms of Service</button>
              <button type="button" onClick={() => navigate({ type: 'legal', section: 'copyright' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap">Copyright</button>
              <button type="button" onClick={() => navigate({ type: 'legal', section: 'contact' })} className="hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap">Contact</button>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
};
