import { BRAND_INFO, QR_DATA_MODULES } from '../components/AppLogo';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawEmeraldBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cornerRadius = 0
) {
  ctx.save();
  if (cornerRadius > 0) {
    drawRoundedRect(ctx, 0, 0, width, height, cornerRadius);
    ctx.clip();
  }

  const grad = ctx.createLinearGradient(width * 0.1, 0, width * 0.9, height);
  grad.addColorStop(0, '#008C3C');
  grad.addColorStop(0.52, '#006B2C');
  grad.addColorStop(1, '#004C1E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const highlight = ctx.createRadialGradient(
    width * 0.5,
    height * 0.22,
    0,
    width * 0.5,
    height * 0.22,
    Math.max(width, height) * 0.58
  );
  highlight.addColorStop(0, 'rgba(74, 222, 128, 0.22)');
  highlight.addColorStop(1, 'rgba(0, 107, 44, 0)');
  ctx.fillStyle = highlight;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawQrEmblem(ctx: CanvasRenderingContext2D, size: number, scale = 1) {
  ctx.save();
  const factor = (size / 512) * scale;
  const offset = (size * (1 - scale)) / 2;
  ctx.translate(offset, offset);
  ctx.scale(factor, factor);

  // White scanning frame brackets
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawCorner = (
    x1: number,
    y1: number,
    cx: number,
    cy: number,
    x2: number,
    y2: number,
    sx: number,
    sy: number,
    ex: number,
    ey: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  };

  drawCorner(96, 124, 96, 96, 124, 96, 96, 170, 170, 96);
  drawCorner(388, 96, 416, 96, 416, 124, 342, 96, 416, 170);
  drawCorner(96, 388, 96, 416, 124, 416, 96, 342, 170, 416);
  drawCorner(388, 416, 416, 416, 416, 388, 342, 416, 416, 342);

  // White center QR tile
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 144, 144, 224, 224, 22);
  ctx.fill();

  // Finder patterns
  const drawFinder = (ox: number, oy: number) => {
    ctx.fillStyle = '#0F1710';
    drawRoundedRect(ctx, ox, oy, 80, 80, 10);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, ox + 16, oy + 16, 48, 48, 5);
    ctx.fill();

    ctx.fillStyle = '#0F1710';
    drawRoundedRect(ctx, ox + 32, oy + 32, 16, 16, 2.5);
    ctx.fill();
  };

  drawFinder(168, 168);
  drawFinder(264, 168);
  drawFinder(168, 264);

  // QR data modules
  ctx.fillStyle = '#0F1710';
  for (const [col, row] of QR_DATA_MODULES) {
    drawRoundedRect(ctx, 168 + col * 16, 168 + row * 16, 16, 16, 2.5);
    ctx.fill();
  }

  // Subtle green scanning beam glow
  const glow = ctx.createLinearGradient(256, 236, 256, 276);
  glow.addColorStop(0, 'rgba(34, 197, 94, 0)');
  glow.addColorStop(0.5, 'rgba(34, 197, 94, 0.34)');
  glow.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = glow;
  drawRoundedRect(ctx, 114, 236, 284, 40, 20);
  ctx.fill();

  // Scanning beam bar
  const beam = ctx.createLinearGradient(114, 256, 398, 256);
  beam.addColorStop(0, 'rgba(22, 163, 74, 0.88)');
  beam.addColorStop(0.22, '#22C55E');
  beam.addColorStop(0.5, '#62DF7D');
  beam.addColorStop(0.78, '#22C55E');
  beam.addColorStop(1, 'rgba(22, 163, 74, 0.88)');
  ctx.fillStyle = beam;
  drawRoundedRect(ctx, 114, 250, 284, 12, 6);
  ctx.fill();

  // Beam highlight core
  ctx.fillStyle = 'rgba(216, 255, 226, 0.85)';
  drawRoundedRect(ctx, 128, 254, 256, 4, 2);
  ctx.fill();

  ctx.restore();
}

function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function downloadTextFile(filename: string, content: string, mime = 'application/xml') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadPlayStoreIcon512(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawEmeraldBackground(ctx, 512, 512, 112);
  drawQrEmblem(ctx, 512, 1);
  downloadCanvasPng(canvas, 'qr-scanner-play-store-icon-512x512.png');
}

export function downloadAdaptiveForegroundPng(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 432;
  canvas.height = 432;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawQrEmblem(ctx, 432, 0.72);
  downloadCanvasPng(canvas, 'ic_launcher_foreground-432x432.png');
}

export function downloadAdaptiveBackgroundPng(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 432;
  canvas.height = 432;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawEmeraldBackground(ctx, 432, 432, 0);
  downloadCanvasPng(canvas, 'ic_launcher_background-432x432.png');
}

export function downloadSplashLogoPng(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.translate(284, 284);
  drawEmeraldBackground(ctx, 512, 512, 112);
  drawQrEmblem(ctx, 512, 1);
  ctx.restore();
  downloadCanvasPng(canvas, 'splash_screen_logo-1080x1080.png');
}

export function downloadNotificationIconPng(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawCorner = (
    sx: number,
    sy: number,
    x1: number,
    y1: number,
    cx: number,
    cy: number,
    x2: number,
    y2: number,
    ex: number,
    ey: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  };

  drawCorner(14, 31, 14, 20, 14, 14, 20, 14, 31, 14);
  drawCorner(65, 14, 76, 14, 82, 14, 82, 20, 82, 31);
  drawCorner(14, 65, 14, 76, 14, 82, 20, 82, 31, 82);
  drawCorner(65, 82, 76, 82, 82, 82, 82, 76, 82, 65);

  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 25, 25, 16, 16, 2.5);
  ctx.stroke();
  drawRoundedRect(ctx, 55, 25, 16, 16, 2.5);
  ctx.stroke();
  drawRoundedRect(ctx, 25, 55, 16, 16, 2.5);
  ctx.stroke();

  drawRoundedRect(ctx, 55, 55, 7, 7, 1.2);
  ctx.fill();
  drawRoundedRect(ctx, 65, 55, 7, 7, 1.2);
  ctx.fill();
  drawRoundedRect(ctx, 65, 65, 7, 7, 1.2);
  ctx.fill();
  drawRoundedRect(ctx, 20, 45.5, 56, 5, 2.5);
  ctx.fill();

  downloadCanvasPng(canvas, 'ic_stat_qr_scanner-96x96.png');
}

export function renderFeatureGraphicToCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 1024;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Rich emerald green canvas
  drawEmeraldBackground(ctx, 1024, 500, 0);

  // Subtle architectural grid texture on the right
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 520; x <= 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }
  for (let y = 0; y <= 500; y += 48) {
    ctx.beginPath();
    ctx.moveTo(520, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  ctx.restore();

  // Left: Official Rounded-Square App Icon with subtle elevation shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 26, 10, 0.42)';
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 16;
  ctx.translate(88, 106);
  const iconSize = 288;
  drawRoundedRect(ctx, 0, 0, iconSize, iconSize, 64);
  ctx.fillStyle = '#005A24';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(88, 106);
  ctx.scale(288 / 512, 288 / 512);
  drawEmeraldBackground(ctx, 512, 512, 112);
  drawQrEmblem(ctx, 512, 1);
  // Crisp thin white rim for separation against emerald backdrop
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 2, 2, 508, 508, 110);
  ctx.stroke();
  ctx.restore();

  // Right: Editorial Typography
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 58px "Alata", "Instrument Sans", sans-serif';
  ctx.fillText(BRAND_INFO.appName, 432, 206);

  ctx.fillStyle = '#BAECBC';
  ctx.font = '600 28px "Red Hat Mono", monospace';
  ctx.fillText(BRAND_INFO.packageName, 432, 256);

  // Minimal hairline divider
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(432, 286, 120, 2);

  // Key capability line
  ctx.fillStyle = 'rgba(244, 252, 240, 0.92)';
  ctx.font = '400 22px "Instrument Sans", sans-serif';
  ctx.fillText('Instant camera & image QR decoding · Local history', 432, 330);

  // Developer credit
  ctx.fillStyle = 'rgba(186, 236, 188, 0.85)';
  ctx.font = '500 18px "Red Hat Mono", monospace';
  ctx.fillText(BRAND_INFO.developerCredit, 432, 378);
  ctx.restore();
}

export function downloadFeatureGraphic1024x500(): void {
  const canvas = document.createElement('canvas');
  renderFeatureGraphicToCanvas(canvas);
  downloadCanvasPng(canvas, 'qr-scanner-feature-graphic-1024x500.png');
}

export const ANDROID_ADAPTIVE_LAUNCHER_XML = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_stat_qr_scanner" />
</adaptive-icon>
`;

export function downloadAndroidAdaptiveXml(): void {
  downloadTextFile('ic_launcher.xml', ANDROID_ADAPTIVE_LAUNCHER_XML);
}
