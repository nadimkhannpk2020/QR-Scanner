import jsQR from 'jsqr';
import type { ScanItem, ScanType } from '../types/scan';

export function formatScanTimestamp(date: Date = new Date()): string {
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} · ${timePart}`;
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseQrPayload(rawPayload: string, customTitle?: string): Omit<ScanItem, 'id'> {
  const payload = rawPayload.trim();
  const now = new Date();
  let type: ScanType = 'Text';
  let title = customTitle?.trim() || '';
  let isUrl = false;

  if (isSafeHttpUrl(payload)) {
    const parsed = new URL(payload);
    type = parsed.protocol === 'https:' ? 'HTTPS' : 'HTTP';
    isUrl = true;
    if (!title) {
      title = parsed.hostname.replace(/^www\./, '') || payload;
    }
  } else if (/^WIFI:/i.test(payload)) {
    type = 'Wi-Fi';
    const ssidMatch = payload.match(/S:([^;]*)/i);
    if (!title) {
      title = ssidMatch?.[1] ? `Wi-Fi · ${ssidMatch[1]}` : 'Wi-Fi Network';
    }
  } else if (/^mailto:/i.test(payload)) {
    type = 'Email';
    if (!title) {
      title = payload.replace(/^mailto:/i, '').split('?')[0] || 'Email Address';
    }
  } else if (/^tel:/i.test(payload)) {
    type = 'Phone';
    if (!title) {
      title = payload.replace(/^tel:/i, '') || 'Phone Number';
    }
  } else {
    type = 'Text';
    if (!title) {
      const firstLine = payload.split(/\r?\n/)[0]?.trim() || 'Scanned Text';
      title = firstLine.length > 42 ? `${firstLine.slice(0, 42)}…` : firstLine;
    }
  }

  return {
    title,
    timestamp: formatScanTimestamp(now),
    createdAt: now.getTime(),
    type,
    payload,
    isUrl,
  };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function playScanChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.exponentialRampToValueAtTime(1318.5, now + 0.09);

    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.19);
    setTimeout(() => {
      void ctx.close();
    }, 300);
  } catch {
    // Ignore audio context restrictions
  }
}

export function triggerHaptic(): void {
  try {
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
      navigator.vibrate(40);
    }
  } catch {
    // Ignore unsupported platforms
  }
}

export async function decodeQrFromImageFile(file: File): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Could not initialize image canvas'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const result = jsQR(imageData.data, width, height, {
          inversionAttempts: 'attemptBoth',
        });
        URL.revokeObjectURL(url);
        resolve(result ? result.data : null);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Unable to load image file'));
    };
    img.src = url;
  });
}
