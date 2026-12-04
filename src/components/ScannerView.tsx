import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import type { AppSettings, ScanItem } from '../types/scan';
import {
  copyTextToClipboard,
  decodeQrFromImageFile,
  parseQrPayload,
  playScanChime,
  triggerHaptic,
} from '../utils/scanParser';
import { AdMobBanner } from './AdMobBanner';
import { AppLogo } from './AppLogo';

interface ScannerViewProps {
  settings: AppSettings;
  onScanDetected: (
    payload: string,
    customTitle?: string,
    forceSave?: boolean
  ) => { item: ScanItem; saved: boolean; duplicateSkipped: boolean };
  onOpenCreateQr: () => void;
  onOpenHistory: () => void;
  onOpenResult: (item: ScanItem, saved: boolean) => void;
}

const SAMPLE_QR_PAYLOADS = [
  {
    label: 'Quick Scan Docs',
    title: 'hamiflab.dev',
    payload: 'https://hamiflab.dev/qr-quick-scan',
  },
  {
    label: 'Guest Wi-Fi',
    title: 'Studio Wi-Fi Network',
    payload: 'WIFI:T:WPA;S:Botanical-Studio;P:sage-emerald-2026;;',
  },
  {
    label: 'Event Pass',
    title: 'Summit Entry Pass',
    payload: 'PASS-2026-8492-VERIFIED',
  },
];

export function ScannerView({
  settings,
  onScanDetected,
  onOpenCreateQr,
  onOpenHistory,
  onOpenResult,
}: ScannerViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastScanRef = useRef<{ payload: string; at: number } | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [activeResult, setActiveResult] = useState<{
    item: ScanItem;
    saved: boolean;
  } | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchSupported(false);
    setTorchOn(false);
  }, []);

  const handleDecodedPayload = useCallback(
    (raw: string, customTitle?: string) => {
      const now = Date.now();
      if (
        settings.preventDuplicates &&
        lastScanRef.current &&
        lastScanRef.current.payload === raw &&
        now - lastScanRef.current.at < 5000
      ) {
        return;
      }
      lastScanRef.current = { payload: raw, at: now };

      if (settings.soundEnabled) playScanChime();
      if (settings.hapticsEnabled) triggerHaptic();

      const outcome = onScanDetected(raw, customTitle);
      setActiveResult({
        item: outcome.item,
        saved: outcome.saved,
      });
      setCopiedResult(false);
      setImageError(null);
      stopCamera();
      onOpenResult(outcome.item, outcome.saved);
    },
    [
      onOpenResult,
      onScanDetected,
      settings.hapticsEnabled,
      settings.preventDuplicates,
      settings.soundEnabled,
      stopCamera,
    ]
  );

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, width, height, {
          inversionAttempts: 'dontInvert',
        });
        if (code?.data) {
          handleDecodedPayload(code.data);
        }
      }
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  }, [handleDecodedPayload]);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user' = facingMode) => {
      stopCamera();
      setCameraError(null);
      setImageError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Camera access is unavailable in this browser context. Upload a QR image instead.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const [videoTrack] = stream.getVideoTracks();
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & {
            torch?: boolean;
          };
          setTorchSupported(Boolean(caps.torch));
        }
        setCameraActive(true);
        rafRef.current = requestAnimationFrame(scanFrame);
      } catch (err) {
        const msg =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Allow camera access or scan from an image file.'
            : 'No live camera detected on this device. You can upload any QR code image below.';
        setCameraError(msg);
        stopCamera();
      }
    },
    [facingMode, scanFrame, stopCamera]
  );

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleToggleTorch = async () => {
    if (!streamRef.current || !torchSupported) return;
    const [track] = streamRef.current.getVideoTracks();
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const handleFlipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (cameraActive) {
      void startCamera(nextMode);
    }
  };

  const processImageFile = async (file: File) => {
    setImageError(null);
    try {
      const decoded = await decodeQrFromImageFile(file);
      if (decoded) {
        handleDecodedPayload(decoded);
      } else {
        setImageError('No QR code found in that image. Try a clearer or higher-contrast photo.');
      }
    } catch {
      setImageError('Could not read the selected image file.');
    }
  };

  const handleSaveManually = () => {
    if (!activeResult || activeResult.saved) return;
    const outcome = onScanDetected(activeResult.item.payload, activeResult.item.title, true);
    setActiveResult({ item: outcome.item, saved: true });
  };

  const handleCopyResult = async () => {
    if (!activeResult) return;
    const ok = await copyTextToClipboard(activeResult.item.payload);
    if (ok) {
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 1400);
    }
  };

  const previewParsed = (raw: string, title?: string) => parseQrPayload(raw, title);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Top App Header */}
      <header className="sticky top-0 z-20 px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-gutter-md min-w-0">
          <AppLogo size={38} variant="launcher" className="shrink-0 drop-shadow-xs" />
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
              Qr scanner
            </h1>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {cameraActive
                ? 'Point camera at a QR code'
                : 'Camera, image upload, or quick test'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreateQr}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_box
          </span>
          <span>Create QR</span>
        </button>
      </header>

      <div className="flex-1 px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-8 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left / Primary Column: Live Viewfinder & Controls */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void processImageFile(file);
            }}
            className={`relative aspect-square sm:aspect-[4/3] w-full rounded-xl overflow-hidden border transition-colors ${
              isDragging
                ? 'border-light-primary dark:border-dark-primary bg-light-secondary-container/30 dark:bg-dark-secondary-container/30'
                : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container'
            } flex items-center justify-center`}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Viewfinder Corner Reticle */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8 sm:p-12">
              <div className="relative w-52 h-52 sm:w-64 sm:h-64 max-w-full max-h-full">
                <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-light-primary dark:border-dark-primary rounded-tl-md" />
                <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-light-primary dark:border-dark-primary rounded-tr-md" />
                <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-light-primary dark:border-dark-primary rounded-bl-md" />
                <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-light-primary dark:border-dark-primary rounded-br-md" />
                {cameraActive && (
                  <div className="absolute inset-x-3 top-2 bottom-2 overflow-hidden">
                    <div className="w-full h-0.5 bg-light-primary dark:bg-dark-primary shadow-sm animate-scan-sweep" />
                  </div>
                )}
              </div>
            </div>

            {/* Idle / Permission Prompt Overlay */}
            {!cameraActive && (
              <div className="relative z-10 flex flex-col items-center text-center px-gutter-xl py-gutter-lg gap-gutter-md max-w-sm">
                <div className="rounded-[14px] shadow-md shadow-black/15">
                  <AppLogo size={56} variant="launcher" decorative />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {cameraError ? 'Camera Unavailable' : 'Ready to Scan'}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {cameraError ||
                      'Start your device camera or drop a QR code screenshot here to decode instantly.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      videocam
                    </span>
                    <span>Start Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      image
                    </span>
                    <span>Scan Image</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void processImageFile(file);
                e.target.value = '';
              }
            }}
          />

          {/* Camera Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => (cameraActive ? stopCamera() : void startCamera())}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  cameraActive
                    ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                    : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                }`}
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  {cameraActive ? 'videocam_off' : 'videocam'}
                </span>
                <span>{cameraActive ? 'Stop Camera' : 'Start Camera'}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  upload_file
                </span>
                <span>Upload Image</span>
              </button>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={handleFlipCamera}
                aria-label="Flip camera"
                title={`Switch to ${facingMode === 'environment' ? 'front' : 'rear'} camera`}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  flip_camera_ios
                </span>
              </button>

              <button
                type="button"
                disabled={!cameraActive || !torchSupported}
                onClick={() => void handleToggleTorch()}
                aria-label="Toggle flashlight"
                title={
                  torchSupported
                    ? torchOn
                      ? 'Turn off flashlight'
                      : 'Turn on flashlight'
                    : 'Flashlight unavailable on this camera'
                }
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant transition-colors ${
                  torchOn
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                } ${!cameraActive || !torchSupported ? 'opacity-45 cursor-not-allowed' : ''}`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {torchOn ? 'flashlight_off' : 'flashlight_on'}
                </span>
              </button>
            </div>
          </div>

          {imageError && (
            <div
              role="alert"
              className="px-gutter-lg py-gutter-md rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-md flex items-center gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <span>{imageError}</span>
            </div>
          )}
        </section>

        {/* Right / Secondary Column: Active Scan Result & Quick Sample Triggers */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Active Result Card */}
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Scan Result
              </h2>
              {activeResult && (
                <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md">
                  {activeResult.item.type}
                </span>
              )}
            </div>

            {activeResult ? (
              <>
                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {activeResult.item.title}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {activeResult.item.timestamp}
                    {activeResult.saved ? ' · Saved to device' : ' · Not saved yet'}
                  </p>
                </div>

                <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface break-all">
                    {activeResult.item.payload}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                  {activeResult.item.isUrl && (
                    <a
                      href={activeResult.item.payload}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                        open_in_new
                      </span>
                      <span>Open Link</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleCopyResult()}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      {copiedResult ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedResult ? 'Copied' : 'Copy'}</span>
                  </button>

                  {!activeResult.saved ? (
                    <button
                      type="button"
                      onClick={handleSaveManually}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                        bookmark_add
                      </span>
                      <span>Save to History</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenHistory}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded-full text-light-primary dark:text-dark-primary font-label text-label-md hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>View in History</span>
                      <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Decoded links, Wi-Fi credentials, and text payloads appear here immediately upon scan.
              </p>
            )}
          </div>

          {/* Sample QR Payloads for Instant Testing */}
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Quick Test Payloads
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Simulate a scan without a physical camera or QR printout
              </p>
            </div>

            <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {SAMPLE_QR_PAYLOADS.map((sample) => {
                const parsed = previewParsed(sample.payload, sample.title);
                return (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => handleDecodedPayload(sample.payload, sample.title)}
                    className="py-gutter-sm flex items-center justify-between gap-gutter-md text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high -mx-gutter-sm px-gutter-sm rounded-md transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {sample.label}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {parsed.type} · {sample.payload}
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true">
                      play_arrow
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Policy-Safe Bottom Anchored AdMob Test Banner (Scanner Screen) */}
      <AdMobBanner
        placement="scannerScreen"
        className="sticky bottom-[57px] md:bottom-0 z-20"
      />
    </div>
  );
}
