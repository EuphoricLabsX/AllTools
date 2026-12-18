import React from 'react';

export const LegalPage: React.FC<{ section?: string }> = ({ section }) => {
  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Copyright &amp; Legal
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          About AllTools by EuphoricLabsX, privacy guarantees, and usage terms.
        </p>
      </div>

      <section
        id="about"
        className={`bg-light-surface dark:bg-dark-surface border rounded-md p-gutter-lg flex flex-col gap-gutter-sm ${
          section === 'about'
            ? 'border-light-primary dark:border-dark-primary'
            : 'border-light-outline-variant dark:border-dark-outline-variant'
        }`}
      >
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          About AllTools
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          AllTools is a unified suite of 56 client-side utilities spanning Discord community tools, software development formatters, writing analyzers, productivity workspaces, academic calculators, creator generators, and everyday utilities.
        </p>
      </section>

      <section
        id="privacy"
        className={`bg-light-surface dark:bg-dark-surface border rounded-md p-gutter-lg flex flex-col gap-gutter-sm ${
          section === 'privacy'
            ? 'border-light-primary dark:border-dark-primary'
            : 'border-light-outline-variant dark:border-dark-outline-variant'
        }`}
      >
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Privacy Policy
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Every utility inside AllTools executes directly in your browser. Passwords, JSON payloads, images, notes, and schedules are never uploaded or stored on remote servers. Favorites, history, and workspace state are saved solely in your browser&apos;s local storage.
        </p>
      </section>

      <section
        id="terms"
        className={`bg-light-surface dark:bg-dark-surface border rounded-md p-gutter-lg flex flex-col gap-gutter-sm ${
          section === 'terms'
            ? 'border-light-primary dark:border-dark-primary'
            : 'border-light-outline-variant dark:border-dark-outline-variant'
        }`}
      >
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Terms of Service
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          AllTools utilities are provided on an &ldquo;as-is&rdquo; basis for personal, educational, and professional productivity. Always verify critical financial, academic, or cryptographic outputs before production use.
        </p>
      </section>

      <section
        id="copyright"
        className={`bg-light-surface dark:bg-dark-surface border rounded-md p-gutter-lg flex flex-col gap-gutter-sm ${
          section === 'copyright' || section === 'contact'
            ? 'border-light-primary dark:border-dark-primary'
            : 'border-light-outline-variant dark:border-dark-outline-variant'
        }`}
      >
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Copyright &amp; Contact
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          AllTools — Everything You Need. One Place. A product by EuphoricLabsX. © 2026 EuphoricLabsX. All Rights Reserved.
        </p>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          For support, feedback, or licensing inquiries, reach out via EuphoricLabsX support channels.
        </p>
      </section>
    </div>
  );
};
