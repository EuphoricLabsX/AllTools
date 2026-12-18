import React, { useState } from 'react';

export const CopyButton: React.FC<{
  text: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}> = ({ text, label = 'Copy', className = '', disabled = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text || disabled) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback for restricted clipboard environments
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 ${className}`}
    >
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
        {copied ? 'check' : 'content_copy'}
      </span>
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
};
