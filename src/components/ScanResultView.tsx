import { useMemo, useState } from 'react';
import type { ScanItem } from '../types/scan';
import { copyTextToClipboard } from '../utils/scanParser';
import { AdMobBanner } from './AdMobBanner';
import { AppLogo } from './AppLogo';

interface ScanResultViewProps {
  item: ScanItem;
  isSaved: boolean;
  sourceLabel: 'Scanner' | 'History';
  onBack: () => void;
  onScanAnother: () => void;
  onSaveToHistory: () => void;
  onPreviewQr: (item: ScanItem) => void;
  onDelete?: (id: string) => void;
}

export function ScanResultView({
  item,
  isSaved,
  sourceLabel,
  onBack,
  onScanAnother,
  onSaveToHistory,
  onPreviewQr,
  onDelete,
}: ScanResultViewProps) {
  const [copied, setCopied] = useState(false);

  const parsedDetails = useMemo(() => {
    const rows: { label: string; value: string }[] = [];

    if (item.isUrl) {
      try {
        const url = new URL(item.payload);
        rows.push({
          label: 'Protocol',
          value: url.protocol === 'https:' ? 'HTTPS (Encrypted)' : 'HTTP (Unencrypted)',
        });
        rows.push({ label: 'Host', value: url.hostname });
        if (url.pathname && url.pathname !== '/') {
          rows.push({ label: 'Path', value: url.pathname });
        }
      } catch {
        // Ignore parse fallback
      }
    } else if (item.type === 'Wi-Fi') {
      const ssid = item.payload.match(/S:([^;]*)/i)?.[1];
      const enc = item.payload.match(/T:([^;]*)/i)?.[1];
      if (ssid) rows.push({ label: 'Network (SSID)', value: ssid });
      if (enc) rows.push({ label: 'Security', value: enc });
    }

    rows.push({
      label: 'Length',
      value: `${item.payload.length} characters`,
    });
    rows.push({
      label: 'Storage',
      value: isSaved ? 'Saved on device' : 'Not yet saved',
    });
    return rows;
  }, [item, isSaved]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(item.payload);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 justify-between">
      {/* Top App Header */}
      <header className="sticky top-0 z-20 px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={`Back to ${sourceLabel}`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <AppLogo size={34} variant="launcher" className="shrink-0" decorative />
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
              Scan Result
            </h1>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              Decoded from {sourceLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onScanAnother}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            qr_code_scanner
          </span>
          <span>Scan Another</span>
        </button>
      </header>

      {/* Scrollable Result Body with generous bottom padding above fixed banner */}
      <div className="flex-1 px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-8">
        <div className="max-w-3xl mx-auto flex flex-col gap-gutter-lg">
          {/* Primary Result Card */}
          <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface break-words">
                  {item.title}
                </h2>
                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {item.timestamp}
                </p>
              </div>
              <span
                className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md shrink-0 ${
                  item.isUrl
                    ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {item.type}
              </span>
            </div>

            {/* Raw Payload Block */}
            <div className="p-gutter-lg rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Decoded Content
              </span>
              <p className="font-mono text-body-md text-light-on-surface dark:text-dark-on-surface break-all select-all">
                {item.payload}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              {item.isUrl && (
                <a
                  href={item.payload}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-xs px-5 py-2.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                  <span>Open Link</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-gutter-xs px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied' : 'Copy Content'}</span>
              </button>

              <button
                type="button"
                onClick={() => onPreviewQr(item)}
                className="inline-flex items-center gap-gutter-xs px-4 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  qr_code_2
                </span>
                <span>Show QR Code</span>
              </button>

              {!isSaved && (
                <button
                  type="button"
                  onClick={onSaveToHistory}
                  className="inline-flex items-center gap-gutter-xs px-4 py-2.5 min-h-[44px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    bookmark_add
                  </span>
                  <span>Save to History</span>
                </button>
              )}

              {isSaved && onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="inline-flex items-center gap-gutter-xs px-4 py-2.5 min-h-[44px] rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-md hover:bg-light-error hover:text-light-on-error dark:hover:bg-dark-error dark:hover:text-dark-on-error transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                  <span>Delete</span>
                </button>
              )}
            </div>
          </article>

          {/* Parsed Inspection Metadata */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Inspection Details
            </h3>
            <dl className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {parsedDetails.map((detail) => (
                <div
                  key={detail.label}
                  className="py-2.5 flex items-center justify-between gap-gutter-md"
                >
                  <dt className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {detail.label}
                  </dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right truncate">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {/* Policy-Safe Bottom Anchored AdMob Test Banner (Result Screen) */}
      <AdMobBanner
        placement="resultScreen"
        className="sticky bottom-[57px] md:bottom-0 z-20"
      />
    </div>
  );
}
