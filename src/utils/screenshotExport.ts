import { QR_DATA_MODULES } from '../components/AppLogo';
import { ADMOB_CONFIG } from '../config/admobConfig';

function roundRect(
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

function drawMiniLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 512;
  ctx.scale(scale, scale);

  roundRect(ctx, 0, 0, 512, 512, 112);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#008C3C');
  grad.addColorStop(0.55, '#006B2C');
  grad.addColorStop(1, '#004C1E');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const corners = [
    [96, 170, 96, 124, 96, 96, 124, 96, 170, 96],
    [342, 96, 388, 96, 416, 96, 416, 124, 416, 170],
    [96, 342, 96, 388, 96, 416, 124, 416, 170, 416],
    [342, 416, 388, 416, 416, 416, 416, 388, 416, 342],
  ];
  for (const [sx, sy, x1, y1, cx, cy, x2, y2, ex, ey] of corners) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }

  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 144, 144, 224, 224, 22);
  ctx.fill();

  const drawFinder = (ox: number, oy: number) => {
    ctx.fillStyle = '#0F1710';
    roundRect(ctx, ox, oy, 80, 80, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, ox + 16, oy + 16, 48, 48, 5);
    ctx.fill();
    ctx.fillStyle = '#0F1710';
    roundRect(ctx, ox + 32, oy + 32, 16, 16, 2.5);
    ctx.fill();
  };
  drawFinder(168, 168);
  drawFinder(264, 168);
  drawFinder(168, 264);

  ctx.fillStyle = '#0F1710';
  for (const [col, row] of QR_DATA_MODULES) {
    roundRect(ctx, 168 + col * 16, 168 + row * 16, 16, 16, 2.5);
    ctx.fill();
  }

  ctx.fillStyle = '#22C55E';
  roundRect(ctx, 114, 250, 284, 12, 6);
  ctx.fill();
  ctx.restore();
}

function drawStatusBar(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1080, 72);
  ctx.fillStyle = '#171D16';
  ctx.font = '600 28px "Instrument Sans", sans-serif';
  ctx.fillText('9:41', 48, 47);

  ctx.font = '500 24px "Red Hat Mono", monospace';
  ctx.fillStyle = '#3E4A3D';
  ctx.fillText('5G   100%', 875, 46);
}

function drawBottomNav(ctx: CanvasRenderingContext2D, activeIndex: number) {
  const navY = 1764;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, navY, 1080, 156);
  ctx.fillStyle = '#BDCABA';
  ctx.fillRect(0, navY, 1080, 2);

  const items = ['Scanner', 'History', 'Settings', 'About'];
  const colW = 1080 / 4;

  items.forEach((label, idx) => {
    const cx = colW * idx + colW / 2;
    const active = idx === activeIndex;
    ctx.fillStyle = active ? '#006B2C' : '#3E4A3D';

    // Simple clean indicator shape
    roundRect(ctx, cx - 22, navY + 34, 44, 44, 12);
    if (active) {
      ctx.fillStyle = '#BAECBC';
      ctx.fill();
      ctx.fillStyle = '#006B2C';
      roundRect(ctx, cx - 12, navY + 44, 24, 24, 6);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#6E7B6C';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.fillStyle = active ? '#006B2C' : '#3E4A3D';
    ctx.font = `${active ? '600' : '500'} 26px "Instrument Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, navY + 118);
  });
  ctx.textAlign = 'left';
}

function drawPinnedAdMobBanner(
  ctx: CanvasRenderingContext2D,
  y: number,
  adUnitId: string,
  screenLabel: string
) {
  // Policy-safe banner shelf
  ctx.fillStyle = '#EFF6EA';
  ctx.fillRect(0, y, 1080, 160);
  ctx.fillStyle = '#BDCABA';
  ctx.fillRect(0, y, 1080, 2);

  // Inner AdMob card (320x50 scaled to 1080px phone width)
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#BDCABA';
  ctx.lineWidth = 2;
  roundRect(ctx, 40, y + 22, 1000, 116, 18);
  ctx.fill();
  ctx.stroke();

  // "Ad" badge
  ctx.fillStyle = '#006B2C';
  roundRect(ctx, 68, y + 54, 62, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ad', 99, y + 89);
  ctx.textAlign = 'left';

  // Test Banner text
  ctx.fillStyle = '#171D16';
  ctx.font = '600 28px "Instrument Sans", sans-serif';
  ctx.fillText(`Google AdMob Test Banner · ${screenLabel}`, 152, y + 72);

  ctx.fillStyle = '#3E4A3D';
  ctx.font = '500 22px "Red Hat Mono", monospace';
  ctx.fillText(adUnitId, 152, y + 110);

  // Right Test Ad pill
  ctx.strokeStyle = '#006B2C';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 868, y + 50, 144, 60, 12);
  ctx.stroke();
  ctx.fillStyle = '#006B2C';
  ctx.font = '600 24px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Test Ad', 940, y + 89);
  ctx.textAlign = 'left';
}

export function renderScannerScreenshotToCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background surface
  ctx.fillStyle = '#F4FCF0';
  ctx.fillRect(0, 0, 1080, 1920);

  drawStatusBar(ctx);

  // Top Header
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 72, 1080, 152);
  ctx.fillStyle = '#BDCABA';
  ctx.fillRect(0, 224, 1080, 2);

  drawMiniLogo(ctx, 44, 104, 88);

  ctx.fillStyle = '#171D16';
  ctx.font = '400 44px "Alata", "Instrument Sans", sans-serif';
  ctx.fillText('Qr scanner', 156, 144);
  ctx.fillStyle = '#3E4A3D';
  ctx.font = '400 26px "Instrument Sans", sans-serif';
  ctx.fillText('com.Qrscanner.hamiflab · Point camera at QR', 156, 186);

  // Create QR button
  ctx.fillStyle = '#BAECBC';
  roundRect(ctx, 816, 114, 220, 72, 36);
  ctx.fill();
  ctx.fillStyle = '#406C46';
  ctx.font = '600 26px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+ Create QR', 926, 159);
  ctx.textAlign = 'left';

  // Camera Viewfinder Card
  ctx.fillStyle = '#141F16';
  roundRect(ctx, 44, 268, 992, 820, 36);
  ctx.fill();

  // Reticle corners
  ctx.strokeStyle = '#62DF7D';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const rx = 250;
  const ry = 388;
  const rs = 580;
  const arm = 96;
  const corners = [
    [rx, ry + arm, rx, ry, rx + arm, ry],
    [rx + rs - arm, ry, rx + rs, ry, rx + rs, ry + arm],
    [rx, ry + rs - arm, rx, ry + rs, rx + arm, ry + rs],
    [rx + rs - arm, ry + rs, rx + rs, ry + rs, rx + rs, ry + rs - arm],
  ];
  for (const [x1, y1, cx, cy, x2, y2] of corners) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Simulated QR inside viewfinder
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 370, 508, 340, 340, 28);
  ctx.fill();
  drawMiniLogo(ctx, 420, 558, 240);

  // Green laser line across viewfinder
  ctx.fillStyle = '#62DF7D';
  roundRect(ctx, 290, 672, 500, 12, 6);
  ctx.fill();

  // Camera Action Toolbar (well above AdMob banner)
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#BDCABA';
  ctx.lineWidth = 2;
  roundRect(ctx, 44, 1126, 992, 132, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#006B2C';
  roundRect(ctx, 76, 1152, 320, 80, 40);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Start Camera', 236, 1202);

  ctx.fillStyle = '#EFF6EA';
  ctx.strokeStyle = '#BDCABA';
  roundRect(ctx, 420, 1152, 310, 80, 40);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#171D16';
  ctx.fillText('Upload Image', 575, 1202);
  ctx.textAlign = 'left';

  // Quick Test Payloads Card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#BDCABA';
  roundRect(ctx, 44, 1292, 992, 260, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#171D16';
  ctx.font = '600 32px "Instrument Sans", sans-serif';
  ctx.fillText('Quick Test Payloads', 80, 1352);

  ctx.fillStyle = '#3E4A3D';
  ctx.font = '400 24px "Instrument Sans", sans-serif';
  ctx.fillText('Simulate a scan · Auto-saves to device history', 80, 1392);

  ctx.fillStyle = '#EFF6EA';
  roundRect(ctx, 80, 1424, 920, 92, 18);
  ctx.fill();
  ctx.fillStyle = '#171D16';
  ctx.font = '600 26px "Instrument Sans", sans-serif';
  ctx.fillText('hamiflab.dev', 110, 1466);
  ctx.fillStyle = '#3E4A3D';
  ctx.font = '500 22px "Red Hat Mono", monospace';
  ctx.fillText('HTTPS · https://hamiflab.dev/qr-quick-scan', 110, 1500);

  // Generous policy-safe whitespace above pinned banner (y = 1552..1604)
  drawPinnedAdMobBanner(
    ctx,
    1604,
    ADMOB_CONFIG.bannerAdUnitIds.scannerScreen,
    'Scanner Screen'
  );

  drawBottomNav(ctx, 0);
}

export function renderResultScreenshotToCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background surface
  ctx.fillStyle = '#F4FCF0';
  ctx.fillRect(0, 0, 1080, 1920);

  drawStatusBar(ctx);

  // Top Header
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 72, 1080, 152);
  ctx.fillStyle = '#BDCABA';
  ctx.fillRect(0, 224, 1080, 2);

  ctx.fillStyle = '#171D16';
  ctx.font = '600 40px "Instrument Sans", sans-serif';
  ctx.fillText('←', 44, 162);

  drawMiniLogo(ctx, 106, 108, 80);

  ctx.fillStyle = '#171D16';
  ctx.font = '400 44px "Alata", "Instrument Sans", sans-serif';
  ctx.fillText('Scan Result', 208, 144);
  ctx.fillStyle = '#3E4A3D';
  ctx.font = '400 26px "Instrument Sans", sans-serif';
  ctx.fillText('Decoded from Scanner', 208, 186);

  // Scan Another CTA
  ctx.fillStyle = '#BAECBC';
  roundRect(ctx, 792, 114, 244, 72, 36);
  ctx.fill();
  ctx.fillStyle = '#406C46';
  ctx.font = '600 26px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Scan Another', 914, 159);
  ctx.textAlign = 'left';

  // Primary Decoded Result Card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#BDCABA';
  ctx.lineWidth = 2;
  roundRect(ctx, 44, 272, 992, 610, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#171D16';
  ctx.font = '400 50px "Alata", "Instrument Sans", sans-serif';
  ctx.fillText('hamiflab.dev', 88, 356);

  ctx.fillStyle = '#3E4A3D';
  ctx.font = '500 26px "Red Hat Mono", monospace';
  ctx.fillText('Dec 3, 2026 · 07:14 AM', 88, 404);

  // HTTPS tag
  ctx.fillStyle = '#BAECBC';
  roundRect(ctx, 856, 308, 136, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#406C46';
  ctx.font = '600 26px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HTTPS', 924, 345);
  ctx.textAlign = 'left';

  // Payload box
  ctx.fillStyle = '#EFF6EA';
  ctx.strokeStyle = '#BDCABA';
  roundRect(ctx, 88, 456, 904, 176, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3E4A3D';
  ctx.font = '600 22px "Instrument Sans", sans-serif';
  ctx.fillText('Decoded Content', 120, 504);

  ctx.fillStyle = '#171D16';
  ctx.font = '500 30px "Red Hat Mono", monospace';
  ctx.fillText('https://hamiflab.dev/qr-quick-scan', 120, 564);

  // Action buttons
  ctx.fillStyle = '#006B2C';
  roundRect(ctx, 88, 684, 288, 88, 44);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Open Link', 232, 738);

  ctx.fillStyle = '#EFF6EA';
  ctx.strokeStyle = '#BDCABA';
  roundRect(ctx, 400, 684, 280, 88, 44);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#171D16';
  ctx.fillText('Copy Content', 540, 738);

  ctx.fillStyle = '#EFF6EA';
  roundRect(ctx, 704, 684, 288, 88, 44);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#171D16';
  ctx.fillText('Show QR Code', 848, 738);
  ctx.textAlign = 'left';

  // Inspection Details Card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#BDCABA';
  roundRect(ctx, 44, 922, 992, 468, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#171D16';
  ctx.font = '600 34px "Instrument Sans", sans-serif';
  ctx.fillText('Inspection Details', 88, 990);

  const rows = [
    ['Protocol', 'HTTPS (Encrypted)'],
    ['Host', 'hamiflab.dev'],
    ['Path', '/qr-quick-scan'],
    ['Storage', 'Saved on device'],
  ];
  rows.forEach(([k, v], i) => {
    const ry = 1068 + i * 86;
    if (i > 0) {
      ctx.fillStyle = '#D9E6D5';
      ctx.fillRect(88, ry - 48, 904, 2);
    }
    ctx.fillStyle = '#3E4A3D';
    ctx.font = '400 28px "Instrument Sans", sans-serif';
    ctx.fillText(k, 88, ry);
    ctx.fillStyle = '#171D16';
    ctx.font = '500 28px "Red Hat Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(v, 992, ry);
    ctx.textAlign = 'left';
  });

  // Policy-safe spacing above pinned banner
  drawPinnedAdMobBanner(
    ctx,
    1604,
    ADMOB_CONFIG.bannerAdUnitIds.resultScreen,
    'Result Screen'
  );

  drawBottomNav(ctx, 0);
}

export function downloadScannerScreenshotPng(): void {
  const canvas = document.createElement('canvas');
  renderScannerScreenshotToCanvas(canvas);
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'screenshot-1-scanner-screen-admob-test.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadResultScreenshotPng(): void {
  const canvas = document.createElement('canvas');
  renderResultScreenshotToCanvas(canvas);
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'screenshot-2-result-screen-admob-test.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
