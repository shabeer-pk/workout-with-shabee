import { useEffect, useRef } from 'react';
import { poseFor, PERIOD } from '../engine/poses.js';
import { skeleton } from '../engine/skeleton2d.js';

// Side-view stick figure (SVG). Works on any device, used when 3D is not available.
const SCALE = 120; // pixels per figure unit
const ACCENT = '#f5b83d';
const DARK = '#3a332b';

const screenX = (p) => 150 + (p[1] - 0.1) * SCALE;
const screenY = (p) => 230 - p[0] * SCALE;

function seg(a, b, width, color, opacity = 1) {
  return (
    `<line x1="${screenX(a).toFixed(1)}" y1="${screenY(a).toFixed(1)}" ` +
    `x2="${screenX(b).toFixed(1)}" y2="${screenY(b).toFixed(1)}" ` +
    `stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`
  );
}

function dot(p, r, color) {
  return `<circle cx="${screenX(p).toFixed(1)}" cy="${screenY(p).toFixed(1)}" r="${r}" fill="${color}"/>`;
}

function drawFigure(j) {
  return [
    // far side (right) first, so the near side draws on top
    seg(j.hip, j.kneeR, 14, ACCENT, 0.55),
    seg(j.kneeR, j.ankleR, 14, ACCENT, 0.55),
    seg(j.neck, j.elbowR, 11, ACCENT, 0.55),
    seg(j.elbowR, j.handR, 11, ACCENT, 0.55),
    // torso and head
    seg(j.hip, j.neck, 30, ACCENT),
    dot(j.head, 16, ACCENT),
    // near side (left)
    seg(j.hip, j.kneeL, 14, ACCENT),
    seg(j.kneeL, j.ankleL, 14, ACCENT),
    seg(j.neck, j.elbowL, 11, ACCENT),
    seg(j.elbowL, j.handL, 11, ACCENT),
    dot(j.hip, 7, DARK),
    dot(j.kneeL, 6, DARK),
    dot(j.elbowL, 5, DARK),
  ].join('');
}

export default function Figure2D({ exercises, cycleSeconds = 0, height = 260, note = '' }) {
  const gRef = useRef(null);
  const propsRef = useRef({ exercises, cycleSeconds });
  propsRef.current = { exercises, cycleSeconds };

  useEffect(() => {
    const t0 = performance.now();
    let frame;
    const loop = (now) => {
      const t = (now - t0) / 1000;
      const { exercises: list, cycleSeconds: cycle } = propsRef.current;
      const ids = list && list.length ? list : ['rest'];
      const id = ids.length > 1 && cycle > 0 ? ids[Math.floor(t / cycle) % ids.length] : ids[0];
      const pose = poseFor(id, t / (PERIOD[id] ?? 2));
      if (gRef.current) gRef.current.innerHTML = drawFigure(skeleton(pose));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="figure figure-2d" style={{ height, position: 'relative' }}>
      <svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMax meet" width="100%" height="100%">
        <line x1="20" y1="230" x2="280" y2="230" stroke="#2b2722" strokeWidth="4" strokeLinecap="round" />
        <g ref={gRef} />
      </svg>
      {note && <div className="figure-note">{note}</div>}
    </div>
  );
}
