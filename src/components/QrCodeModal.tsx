import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { copyTextToClipboard } from '../utils/scanParser';

interface QrCodeModalProps {
  isOpen: boolean;
  mode: 'preview' | 'create';
  initialTitle?: string;
  initialPayload?: string;
  onClose: () => void;
  onSaveCreated?: (payload: string, title?: string) => void;
}

export function QrCodeModal({
  isOpen,
  mode,
  initialTitle = '',
  initialPayload = '',
  onClose,
  onSaveCreated,
}: QrCodeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [titleInput, setTitleInput] = useState(initialTitle);
  const [payloadInput, setPayloadInput] = useState(
    initialPayload || 'https://hamiflab.dev/qr-quick-scan'
  );
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitleInput(initialTitle);
      setPayloadInput(
        mode === 'preview'
          ? initialPayload
          : initialPayload || 'https://hamiflab.dev/qr-quick-scan'
      );
      setCopied(false);
      setQrError(null);
    }
  }, [isOpen, mode, initialTitle, initialPayload]);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const content = payloadInput.trim();
    if (!content) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      return;
    }

    QRCode.toCanvas(
      canvasRef.current,
      content,
      {
        width: 220,
        margin: 2,
        color: {
          dark: '#171D16',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      },
      (err) => {
        if (err) {
          setQrError('Text is too long to encode into a QR code.');
        } else {
          setQrError(null);
        }
      }
    );
  }, [isOpen, payloadInput]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPng = () => {
    if (!canvasRef.current || !payloadInput.trim() || qrError) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    const slug = (titleInput || 'qr-code')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `${slug || 'qr-code'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    if (!payloadInput.trim()) return;
    const ok = await copyTextToClipboard(payloadInput.trim());
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  const handleSaveToHistory = () => {
    if (!payloadInput.trim() || !onSaveCreated) return;
    onSaveCreated(payloadInput.trim(), titleInput.trim() || undefined);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-xl sm:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <div>
            <h2
              id="qr-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              {mode === 'create' ? 'Create QR Code' : titleInput || 'QR Code Preview'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {mode === 'create'
                ? 'Encode any URL, Wi-Fi credential, or text snippet'
                : 'Scan with another device or download as PNG'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col items-center justify-center p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="p-3 rounded-md bg-white shadow-xs">
            <canvas ref={canvasRef} className="block max-w-full h-auto" />
          </div>
          {qrError && (
            <p className="mt-2 font-body text-body-sm text-light-error dark:text-dark-error text-center">
              {qrError}
            </p>
          )}
        </div>

        {mode === 'create' ? (
          <div className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Label (optional)
              </span>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="e.g. Guest Wi-Fi or Portfolio Link"
                className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                QR Content
              </span>
              <textarea
                rows={3}
                value={payloadInput}
                onChange={(e) => setPayloadInput(e.target.value)}
                placeholder="https://example.com or any text"
                className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary resize-none"
              />
            </label>
          </div>
        ) : (
          <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">
              {payloadInput}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!payloadInput.trim()}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-md border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!payloadInput.trim() || Boolean(qrError)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              download
            </span>
            <span>Save PNG</span>
          </button>

          {mode === 'create' && onSaveCreated && (
            <button
              type="button"
              onClick={handleSaveToHistory}
              disabled={!payloadInput.trim() || Boolean(qrError)}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                bookmark_add
              </span>
              <span>Save to History</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
