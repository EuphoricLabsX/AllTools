import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    darkMode,
    setDarkMode,
    preferences,
    updatePreferences,
    clearRecent,
    resetAllLocalData,
    favorites,
    recent,
  } = useApp();

  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const exportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      favorites,
      recent,
      preferences,
      darkMode,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alltools-workspace-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Workspace preferences exported as JSON.');
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Settings
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Customize your workspace theme, formatter defaults, and local browser storage.
        </p>
      </div>

      {statusMessage && (
        <div className="px-gutter-md py-3 rounded-md bg-success-container text-on-success-container font-body text-body-sm flex items-center justify-between">
          <span>{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage(null)} className="font-label text-label-md underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Appearance */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Appearance
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Select your preferred interface surface palette.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => setDarkMode(false)}
            className={`p-gutter-md rounded-md border text-left flex items-center justify-between transition-colors ${
              !darkMode
                ? 'border-light-primary dark:border-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container'
                : 'border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <div>
              <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Light Theme</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Crisp neutral surfaces
              </p>
            </div>
            <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
              light_mode
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDarkMode(true)}
            className={`p-gutter-md rounded-md border text-left flex items-center justify-between transition-colors ${
              darkMode
                ? 'border-light-primary dark:border-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container'
                : 'border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <div>
              <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Dark Theme</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Deep slate workspace
              </p>
            </div>
            <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
              dark_mode
            </span>
          </button>
        </div>
      </section>

      {/* Utility Defaults */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              Default Code Indentation
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Used by JSON, HTML, CSS, and JavaScript formatters.
            </p>
          </div>
          <div className="inline-flex p-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {[2, 4].map((spaces) => (
              <button
                key={spaces}
                type="button"
                onClick={() => updatePreferences({ defaultIndent: spaces as 2 | 4 })}
                className={`px-3 py-1 rounded-sm font-label text-label-md whitespace-nowrap ${
                  preferences.defaultIndent === spaces
                    ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {spaces} spaces
              </button>
            ))}
          </div>
        </div>

        <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              24-Hour Clock Format
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Display 24-hour time in Digital Clock and Timezone Converter.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.clock24h}
            onClick={() => updatePreferences({ clock24h: !preferences.clock24h })}
            className={`px-3 py-1.5 rounded font-label text-label-md border transition-colors ${
              preferences.clock24h
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border-transparent'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {preferences.clock24h ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              Timer Completion Chime
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Play a subtle Web Audio tone when Pomodoro or Countdown timers finish.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.soundAlerts}
            onClick={() => updatePreferences({ soundAlerts: !preferences.soundAlerts })}
            className={`px-3 py-1.5 rounded font-label text-label-md border transition-colors ${
              preferences.soundAlerts
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border-transparent'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {preferences.soundAlerts ? 'Enabled' : 'Muted'}
          </button>
        </div>
      </section>

      {/* Local Data & Backup */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Local Storage &amp; Privacy
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            All favorites ({favorites.length}), recent items ({recent.length}), and tool notes are stored strictly inside your browser&apos;s local storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={exportBackup}
            className="px-gutter-md py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
          >
            Export Preferences JSON
          </button>
          <button
            type="button"
            onClick={() => {
              clearRecent();
              setStatusMessage('Session history cleared.');
            }}
            className="px-gutter-md py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
          >
            Clear History
          </button>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-gutter-md py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-error dark:text-dark-error"
            >
              Reset All Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllLocalData();
                  setConfirmReset(false);
                  setStatusMessage('All workspace settings and favorites were reset to defaults.');
                }}
                className="px-gutter-md py-2 rounded bg-light-error text-light-on-error font-label text-label-md"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-gutter-sm py-2 font-label text-label-md text-light-on-surface-variant"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
