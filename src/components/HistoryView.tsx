import { useMemo, useState } from 'react';
import type { ScanItem } from '../types/scan';
import { copyTextToClipboard } from '../utils/scanParser';

interface HistoryViewProps {
  scans: ScanItem[];
  onDeleteScan: (id: string) => void;
  onClearAll: () => void;
  onUndoClear?: () => void;
  canUndoClear: boolean;
  onOpenScanner: () => void;
  onPreviewQr: (item: ScanItem) => void;
  onInspectScan: (item: ScanItem) => void;
}

type FilterKind = 'all' | 'url' | 'text';

export function HistoryView({
  scans,
  onDeleteScan,
  onClearAll,
  onUndoClear,
  canUndoClear,
  onOpenScanner,
  onPreviewQr,
  onInspectScan,
}: HistoryViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKind, setFilterKind] = useState<FilterKind>('all');

  const filteredScans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scans.filter((item) => {
      if (filterKind === 'url' && !item.isUrl) return false;
      if (filterKind === 'text' && item.isUrl) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.payload.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    });
  }, [scans, searchQuery, filterKind]);

  const handleCopy = async (item: ScanItem) => {
    const ok = await copyTextToClipboard(item.payload);
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 1400);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Top App Header — faithful to Stitch Scan_History.html */}
      <header className="sticky top-0 z-20 px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
            Scan History
          </h1>
          <span
            id="history-count"
            className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
          >
            {scans.length === 1
              ? '1 saved scan on device'
              : `${scans.length} saved scans on device`}
          </span>
        </div>

        <button
          id="clear-all-btn"
          type="button"
          disabled={scans.length === 0}
          onClick={onClearAll}
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 ${
            scans.length === 0
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-light-error hover:text-light-on-error dark:hover:bg-dark-error dark:hover:text-dark-on-error active:scale-95'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            delete_sweep
          </span>
          <span>Clear All</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md">
        {/* Undo Toast Banner when history was just cleared */}
        {canUndoClear && onUndoClear && (
          <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md rounded-lg bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface">
            <span className="font-body text-body-md">Scan history cleared.</span>
            <button
              type="button"
              onClick={onUndoClear}
              className="font-label text-label-md text-light-inverse-primary dark:text-dark-inverse-primary hover:underline px-gutter-sm py-1 whitespace-nowrap shrink-0"
            >
              Undo
            </button>
          </div>
        )}

        {/* Filter & Search Toolbar (only shown when there are saved scans) */}
        {scans.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="relative flex-1 max-w-md">
              <span
                className="material-symbols-outlined text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved URLs or text..."
                aria-label="Search scan history"
                className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>

            <div
              role="group"
              aria-label="Filter scan types"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant self-start sm:self-auto"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'url', label: 'Links' },
                  { id: 'text', label: 'Text & Other' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterKind(tab.id)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                    filterKind === tab.id
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* History List */}
        {scans.length > 0 ? (
          filteredScans.length > 0 ? (
            <section
              id="history-list"
              aria-label="Scanned QR Codes"
              className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md"
            >
              {filteredScans.map((item) => {
                const isCopied = copiedId === item.id;
                return (
                  <article
                    key={item.id}
                    className="history-item rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onInspectScan(item)}
                          className="flex flex-col gap-gutter-xs min-w-0 text-left group"
                        >
                          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors truncate">
                            {item.title}
                          </h2>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {item.timestamp}
                          </p>
                        </button>
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md shrink-0 ${
                            item.isUrl
                              ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                              : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {item.type}
                        </span>
                      </header>

                      <div>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">
                          {item.payload}
                        </p>
                      </div>
                    </div>

                    <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="flex items-center gap-gutter-sm flex-wrap">
                        {item.isUrl && (
                          <a
                            href={item.payload}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                          >
                            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                              open_in_new
                            </span>
                            <span>Open Link</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleCopy(item)}
                          className="copy-btn inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-md border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                        >
                          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                            {isCopied ? 'check' : 'content_copy'}
                          </span>
                          <span className="copy-label">{isCopied ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onInspectScan(item)}
                          aria-label={`Open result details for ${item.title}`}
                          title="View Scan Result"
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            visibility
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewQr(item)}
                          aria-label={`View QR code for ${item.title}`}
                          title="View QR code"
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            qr_code_2
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScan(item.id)}
                          aria-label={`Delete ${item.title}`}
                          title="Delete scan item"
                          className="delete-btn inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container dark:hover:bg-dark-error-container dark:hover:text-dark-on-error-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </footer>
                  </article>
                );
              })}
            </section>
          ) : (
            <section className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-md py-section">
              <div className="w-14 h-14 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  search_off
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  No matching scans
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                  Try adjusting your search query or switching the category filter.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterKind('all');
                }}
                className="px-gutter-lg py-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
              >
                Reset Filters
              </button>
            </section>
          )
        ) : (
          /* Empty State — faithful to Stitch Scan_History.html */
          <section
            id="empty-state"
            className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-md py-section"
          >
            <div className="w-16 h-16 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-primary dark:text-dark-primary">
              <span className="material-symbols-outlined text-display-lg-mobile" aria-hidden="true">
                qr_code_2
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                No scan history
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                Point your camera at a QR code to scan and save it locally on this device.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenScanner}
              className="mt-gutter-xs inline-flex items-center gap-gutter-sm px-5 py-2.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                qr_code_scanner
              </span>
              <span>Open Scanner</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
