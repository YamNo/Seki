const fs = require('fs');
const path = require('path');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');

const FONT_DIR = path.join(__dirname, '..', 'src', 'media', 'fonts', 'cards');
const OUT_DIR = path.join(__dirname, '..', 'website', 'assets');
const OUT_FILE = path.join(OUT_DIR, 'help-banner.png');
const ICON_FILE = path.join(OUT_DIR, 'icon.png');

const DISPLAY = 'Seki Display';
const SANS = 'Seki Sans';
const MONO = 'Seki Mono';

GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Outfit-Bold.ttf'), DISPLAY);
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Outfit-Regular.ttf'), SANS);
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'SpaceMono-Bold.ttf'), MONO);

const W = 1500;
const H = 500;

function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function spaced(ctx, text, x, y, spacing = 2) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
  return cursor;
}

function sparkle(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
  ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
  ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
  ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
  ctx.fill();
  ctx.restore();
}

async function main() {
  let icon = null;
  if (fs.existsSync(ICON_FILE)) {
    try {
      icon = await loadImage(ICON_FILE);
    } catch (err) {
      console.error(`[help-banner] icon failed: ${err.message}`);
    }
  }

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0c070b');
  bg.addColorStop(0.55, '#160a11');
  bg.addColorStop(1, '#24101c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glowA = ctx.createRadialGradient(170, 60, 0, 170, 60, 620);
  glowA.addColorStop(0, 'rgba(255, 143, 188, 0.24)');
  glowA.addColorStop(1, 'rgba(255, 143, 188, 0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);

  const glowB = ctx.createRadialGradient(1310, 430, 0, 1310, 430, 520);
  glowB.addColorStop(0, 'rgba(179, 153, 255, 0.20)');
  glowB.addColorStop(1, 'rgba(179, 153, 255, 0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let x = -H; x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H, H);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  rounded(ctx, 22, 22, W - 44, H - 44, 34);
  ctx.strokeStyle = 'rgba(255, 143, 188, 0.20)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  rounded(ctx, 30, 30, W - 60, H - 60, 28);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const pillX = 90;
  const pillY = 82;
  const pillW = 214;
  const pillH = 42;
  ctx.save();
  rounded(ctx, pillX, pillY, pillW, pillH, 21);
  ctx.fillStyle = 'rgba(255, 143, 188, 0.10)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 143, 188, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#ffc7dd';
  ctx.font = `16px "${MONO}"`;
  spaced(ctx, 'DISCORD BOT', pillX + 22, pillY + 27, 2.4);
  ctx.restore();

  const titleGrad = ctx.createLinearGradient(88, 150, 610, 320);
  titleGrad.addColorStop(0, '#fff1f7');
  titleGrad.addColorStop(0.48, '#ffc7dd');
  titleGrad.addColorStop(1, '#ff8fbc');
  ctx.save();
  ctx.font = `700 156px "${DISPLAY}"`;
  ctx.fillStyle = titleGrad;
  ctx.fillText('SEKI', 82, 292);
  ctx.restore();

  ctx.save();
  ctx.font = `34px "${SANS}"`;
  ctx.fillStyle = '#f3e5ec';
  ctx.fillText('Your all-in-one Discord companion.', 90, 352);
  ctx.font = `22px "${SANS}"`;
  ctx.fillStyle = 'rgba(243, 229, 236, 0.62)';
  ctx.fillText('Moderation, security, levels, economy, music and more.', 90, 392);
  ctx.restore();

  const tags = ['MODERATION', 'SECURITY', 'MUSIC', 'LEVELS'];
  let tagX = 90;
  ctx.save();
  ctx.font = `13px "${MONO}"`;
  for (const label of tags) {
    const textW = ctx.measureText(label).width + 28;
    rounded(ctx, tagX, 418, textW, 32, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 199, 221, 0.88)';
    ctx.fillText(label, tagX + 14, 439);
    tagX += textW + 12;
  }
  ctx.restore();

  const cx = 1182;
  const cy = 250;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 176, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 143, 188, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 148, -0.6, 2.1);
  ctx.strokeStyle = 'rgba(179, 153, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 148, 2.5, 3.2);
  ctx.strokeStyle = 'rgba(186, 255, 238, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  if (icon) {
    ctx.save();
    rounded(ctx, cx - 92, cy - 92, 184, 184, 48);
    ctx.clip();
    const scale = Math.max(184 / icon.width, 184 / icon.height);
    const dw = icon.width * scale;
    const dh = icon.height * scale;
    ctx.drawImage(icon, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();

    ctx.save();
    rounded(ctx, cx - 92, cy - 92, 184, 184, 48);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  } else {
    const tileGrad = ctx.createLinearGradient(cx - 92, cy - 92, cx + 92, cy + 92);
    tileGrad.addColorStop(0, '#ff9ec6');
    tileGrad.addColorStop(0.52, '#e57fb2');
    tileGrad.addColorStop(1, '#8f6ae8');
    ctx.save();
    rounded(ctx, cx - 92, cy - 92, 184, 184, 48);
    ctx.fillStyle = tileGrad;
    ctx.fill();

    const tileShine = ctx.createLinearGradient(cx - 92, cy - 92, cx, cy + 20);
    tileShine.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
    tileShine.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = tileShine;
    ctx.fill();

    ctx.font = `700 118px "${DISPLAY}"`;
    ctx.fillStyle = '#fff6fa';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', cx, cy + 6);
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  sparkle(ctx, cx + 150, cy - 138, 15, 'rgba(255, 199, 221, 0.95)');
  sparkle(ctx, cx - 168, cy + 118, 10, 'rgba(179, 153, 255, 0.9)');
  sparkle(ctx, cx + 152, cy + 120, 7, 'rgba(186, 255, 238, 0.85)');
  sparkle(ctx, cx - 120, cy - 178, 6, 'rgba(255, 255, 255, 0.55)');
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx + 186, cy - 30, 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 143, 188, 0.9)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 186, cy + 42, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(186, 255, 238, 0.85)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.font = `13px "${MONO}"`;
  ctx.fillStyle = 'rgba(255, 199, 221, 0.55)';
  ctx.textAlign = 'right';
  spaced(ctx, 'SEKI', W - 108, H - 66, 3.5);
  ctx.restore();

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, canvas.toBuffer('image/png'));
  console.log(`wrote ${OUT_FILE}${icon ? ' (with icon.png)' : ''}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
