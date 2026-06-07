import { createCanvas } from 'canvas';
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const WIDTH = 2400;
const HEIGHT = 800;

function mulberry32(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(7719);

const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext('2d');

ctx.fillStyle = '#fdfdfd';
ctx.fillRect(0, 0, WIDTH, HEIGHT);

// Color families — each form gets one family
const FAMILIES = [
  [[37, 99, 235], [59, 130, 246], [96, 165, 250]],        // blue
  [[5, 150, 105], [16, 185, 129], [52, 211, 153]],        // emerald
  [[220, 50, 50], [239, 68, 68], [248, 113, 113]],        // red
  [[139, 92, 246], [124, 58, 237], [167, 139, 250]],      // violet
  [[234, 138, 0], [245, 158, 11], [252, 191, 73]],        // amber
  [[20, 150, 166], [20, 184, 166], [45, 212, 191]],       // teal
  [[244, 63, 94], [225, 29, 72], [251, 113, 133]],        // rose
];

// Parametric curve definitions — each returns (t) => {x, y} normalized around origin
function makeRose(k, phaseOffset = 0) {
  return (t) => {
    const theta = t + phaseOffset;
    const r = Math.cos(k * theta);
    return { x: r * Math.cos(theta), y: r * Math.sin(theta) };
  };
}

function makeLissajous(a, b, delta) {
  return (t) => ({
    x: Math.sin(a * t + delta),
    y: Math.sin(b * t)
  });
}

function makeSpirograph(R, r, d) {
  return (t) => ({
    x: (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t),
    y: (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t)
  });
}

function makeHarmonograph(f1, f2, f3, f4, p1, p2, p3, p4, decay) {
  return (t) => ({
    x: Math.sin(f1 * t + p1) * Math.exp(-decay * t) + 0.5 * Math.sin(f2 * t + p2) * Math.exp(-decay * 0.8 * t),
    y: Math.sin(f3 * t + p3) * Math.exp(-decay * t) + 0.5 * Math.sin(f4 * t + p4) * Math.exp(-decay * 0.8 * t)
  });
}

// Define the forms — large parametric structures
const forms = [
  // Large form, far right
  {
    cx: WIDTH * 0.82, cy: HEIGHT * 0.45,
    scale: 220,
    curve: makeRose(3.5),
    maxT: Math.PI * 4,
    layers: 50,
    family: 0,
    rotation: 0.3,
  },
  // Medium, right-center
  {
    cx: WIDTH * 0.68, cy: HEIGHT * 0.35,
    scale: 160,
    curve: makeLissajous(3, 4, Math.PI / 6),
    maxT: Math.PI * 8,
    layers: 45,
    family: 1,
    rotation: -0.2,
  },
  // Large spirograph, right
  {
    cx: WIDTH * 0.9, cy: HEIGHT * 0.6,
    scale: 3.2,
    curve: makeSpirograph(55, 17, 40),
    maxT: Math.PI * 34,
    layers: 40,
    family: 2,
    rotation: 0.5,
  },
  // Harmonograph, center-right
  {
    cx: WIDTH * 0.6, cy: HEIGHT * 0.65,
    scale: 150,
    curve: makeHarmonograph(2.01, 3, 3, 2.005, 0, Math.PI/3, Math.PI/6, 0, 0.003),
    maxT: 60,
    layers: 40,
    family: 3,
    rotation: 0.1,
  },
  // Rose, upper right
  {
    cx: WIDTH * 0.75, cy: HEIGHT * 0.2,
    scale: 120,
    curve: makeRose(5),
    maxT: Math.PI * 2,
    layers: 35,
    family: 4,
    rotation: 0.8,
  },
  // Small lissajous, center
  {
    cx: WIDTH * 0.48, cy: HEIGHT * 0.4,
    scale: 80,
    curve: makeLissajous(5, 4, Math.PI / 4),
    maxT: Math.PI * 8,
    layers: 25,
    family: 5,
    rotation: -0.4,
  },
  // Tiny rose, left-center (sparse side)
  {
    cx: WIDTH * 0.3, cy: HEIGHT * 0.55,
    scale: 45,
    curve: makeRose(4),
    maxT: Math.PI * 2,
    layers: 15,
    family: 6,
    rotation: 1.2,
  },
  // Very small, left
  {
    cx: WIDTH * 0.18, cy: HEIGHT * 0.35,
    scale: 25,
    curve: makeRose(7),
    maxT: Math.PI * 2,
    layers: 10,
    family: 1,
    rotation: 0.6,
  },
  // Spirograph bottom right
  {
    cx: WIDTH * 0.95, cy: HEIGHT * 0.3,
    scale: 2.5,
    curve: makeSpirograph(45, 13, 33),
    maxT: Math.PI * 26,
    layers: 35,
    family: 5,
    rotation: -0.7,
  },
];

// Draw each form as many layered curves with slight parameter offsets
for (const form of forms) {
  const { cx, cy, scale, curve, maxT, layers, family, rotation } = form;
  const colors = FAMILIES[family % FAMILIES.length];
  const steps = 2000;

  for (let l = 0; l < layers; l++) {
    const phase = l / layers;
    // Offset creates the tube/ribbon 3D effect
    const offset = (l - layers / 2) * 1.8;
    const angleOffset = offset * 0.008;

    const color = colors[Math.floor(phase * colors.length) % colors.length];
    // Darker in the middle of the tube, lighter at edges
    const edgeDist = Math.abs(l - layers / 2) / (layers / 2);
    const alpha = 0.3 + edgeDist * 0.45;
    const lw = 0.5 + edgeDist * 0.4;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${color[0]},${color[1]},${color[2]},${alpha.toFixed(3)})`;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';

    let started = false;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxT;
      const p = curve(t + angleOffset);
      // Apply rotation
      const rot = rotation + offset * 0.002;
      const rx = p.x * Math.cos(rot) - p.y * Math.sin(rot);
      const ry = p.x * Math.sin(rot) + p.y * Math.cos(rot);
      // Offset perpendicular to curve direction for tube effect
      const x = cx + rx * scale + offset * 0.3;
      const y = cy + ry * scale + offset * 0.6;

      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

const out = resolve(__dirname, '..', 'public', 'images', 'banner-art.png');
writeFileSync(out, canvas.toBuffer('image/png'));
console.log(`Done: ${WIDTH}x${HEIGHT} → ${out}`);
