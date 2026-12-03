/*
  Exercise figures — animated line drawings of each exercise, moving between its start and end positions.
  A faint "ghost" of the end position stays visible so the range of motion reads even when still.
  Reuse: <svg class="fig" data-ex="squat"></svg> then call drawFigures(container).
  Exercises: squat, pushup, row, plank, rdl, press, pulldown, carry; recovery: walk, breathe, reach, legswing. Add more by adding two poses to EX.
  Side view, facing right, floor at y=150. Joints: head, neck (also the shoulder), elbow, hand, hip, knee, ankle, toe.
  Far-side limbs (f-prefixed) default to the near side. Reduced motion: shows the start pose + ghost, no movement.
*/
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const EX = {
    squat: { hi: ['leg'], props: ['goblet'], beat: 2.8,
      a: { head: [100, 22], neck: [100, 36], elbow: [106, 54], hand: [110, 44], hip: [100, 80], knee: [101, 111], ankle: [100, 143], toe: [112, 149] },
      b: { head: [117, 59], neck: [112, 72], elbow: [120, 88], hand: [124, 77], hip: [96, 112], knee: [124, 118], ankle: [100, 143], toe: [112, 149] } },
    pushup: { hi: ['arm', 'torso'], beat: 2.4,
      a: { head: [152, 99], neck: [140, 104], elbow: [141, 126], hand: [142, 148], hip: [90, 122], knee: [62, 133], ankle: [34, 144], toe: [30, 149] },
      b: { head: [152, 127], neck: [140, 130], elbow: [127, 122], hand: [142, 148], hip: [90, 136], knee: [62, 140], ankle: [34, 145], toe: [30, 149] } },
    row: { hi: ['arm', 'torso'], props: ['db'], beat: 2.4,
      a: { head: [137, 64], neck: [126, 72], elbow: [126, 96], hand: [126, 118], hip: [86, 96], knee: [106, 118], ankle: [100, 143], toe: [112, 149] },
      b: { head: [137, 64], neck: [126, 72], elbow: [108, 86], hand: [114, 104], hip: [86, 96], knee: [106, 118], ankle: [100, 143], toe: [112, 149] } },
    plank: { hi: ['torso'], beat: 3.2,
      a: { head: [148, 119], neck: [136, 124], elbow: [136, 146], hand: [158, 148], hip: [90, 131], knee: [62, 138], ankle: [34, 145], toe: [30, 149] },
      b: { head: [148, 118], neck: [136, 123], elbow: [136, 146], hand: [158, 148], hip: [90, 128], knee: [62, 136], ankle: [34, 145], toe: [30, 149] } },
    rdl: { hi: ['leg', 'torso'], props: ['bb'], beat: 3,
      a: { head: [103, 22], neck: [102, 36], elbow: [104, 58], hand: [106, 80], hip: [100, 80], knee: [102, 112], ankle: [100, 143], toe: [112, 149] },
      b: { head: [136, 63], neck: [124, 70], elbow: [124, 94], hand: [124, 116], hip: [80, 92], knee: [106, 114], ankle: [100, 143], toe: [112, 149] } },
    press: { hi: ['arm'], props: ['db'], beat: 2.6,
      a: { head: [101, 24], neck: [100, 38], elbow: [110, 52], hand: [112, 32], hip: [100, 82], knee: [101, 112], ankle: [100, 143], toe: [112, 149] },
      b: { head: [101, 24], neck: [100, 38], elbow: [104, 16], hand: [104, -5], hip: [100, 82], knee: [101, 112], ankle: [100, 143], toe: [112, 149] } },
    pulldown: { hi: ['arm', 'torso'], props: ['seat', 'cable'], beat: 2.6,
      a: { head: [86, 50], neck: [86, 64], elbow: [90, 40], hand: [94, 18], hip: [90, 108], knee: [118, 110], ankle: [120, 141], toe: [130, 149] },
      b: { head: [83, 50], neck: [84, 64], elbow: [80, 82], hand: [96, 62], hip: [90, 108], knee: [118, 110], ankle: [120, 141], toe: [130, 149] } },
    carry: { hi: ['arm', 'torso'], props: ['db'], beat: 1.4,
      a: { head: [101, 22], neck: [100, 36], elbow: [105, 58], hand: [107, 80], felbow: [96, 58], fhand: [94, 80], hip: [100, 82], knee: [108, 111], ankle: [112, 142], toe: [122, 148],
           fknee: [94, 112], fankle: [86, 141], ftoe: [96, 148] },
      b: { head: [101, 23], neck: [100, 37], elbow: [105, 59], hand: [107, 81], felbow: [96, 59], fhand: [94, 81], hip: [100, 83], knee: [94, 112], ankle: [86, 141], toe: [96, 148],
           fknee: [108, 111], fankle: [112, 142], ftoe: [122, 148] } },
    // Recovery moves (book Ch. 7: walking, light stretching, mobility, deep breathing)
    walk: { hi: ['leg'], beat: 1.5,
      a: { head: [101, 22], neck: [100, 36], elbow: [108, 58], hand: [115, 76], felbow: [93, 58], fhand: [87, 76], hip: [100, 82], knee: [108, 111], ankle: [112, 142], toe: [122, 148],
           fknee: [94, 112], fankle: [86, 141], ftoe: [96, 148] },
      b: { head: [101, 23], neck: [100, 37], elbow: [93, 59], hand: [87, 77], felbow: [108, 59], fhand: [115, 77], hip: [100, 83], knee: [94, 112], ankle: [86, 141], toe: [96, 148],
           fknee: [108, 111], fankle: [112, 142], ftoe: [122, 148] } },
    breathe: { hi: ['torso'], props: ['breath'], beat: 5,
      a: { head: [100, 24], neck: [100, 38], elbow: [104, 60], hand: [106, 82], hip: [100, 84], knee: [100, 113], ankle: [100, 143], toe: [112, 149], br: [10, 0] },
      b: { head: [100, 21], neck: [100, 35], elbow: [108, 58], hand: [112, 80], hip: [100, 84], knee: [100, 113], ankle: [100, 143], toe: [112, 149], br: [26, 0] } },
    reach: { hi: ['arm', 'torso'], beat: 4,
      a: { head: [100, 24], neck: [100, 38], elbow: [104, 60], hand: [106, 82], hip: [100, 84], knee: [100, 113], ankle: [100, 143], toe: [112, 149] },
      b: { head: [96, 23], neck: [96, 37], elbow: [94, 16], hand: [90, -4], hip: [100, 84], knee: [100, 113], ankle: [100, 143], toe: [112, 149] } },
    legswing: { hi: ['leg'], beat: 2.2,
      a: { head: [100, 24], neck: [100, 38], elbow: [118, 50], hand: [136, 52], felbow: [82, 50], fhand: [64, 52], hip: [100, 84], knee: [114, 110], ankle: [126, 136], toe: [136, 140],
           fknee: [100, 113], fankle: [100, 143], ftoe: [112, 149] },
      b: { head: [100, 24], neck: [100, 38], elbow: [118, 50], hand: [136, 52], felbow: [82, 50], fhand: [64, 52], hip: [100, 84], knee: [90, 112], ankle: [76, 138], toe: [68, 146],
           fknee: [100, 113], fankle: [100, 143], ftoe: [112, 149] } },
  };
  const JOINTS = ['br', 'head', 'neck', 'elbow', 'hand', 'hip', 'knee', 'ankle', 'toe', 'felbow', 'fhand', 'fknee', 'fankle', 'ftoe'];
  const full = p => { const q = { br: [0, 0], ...p }; for (const k of ['elbow', 'hand', 'knee', 'ankle', 'toe']) q['f' + k] = q['f' + k] || q[k]; return q; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.append(e); return e; };

  // One figure = a set of SVG lines/circles we update every frame.
  function build(svg, ex, ghost) {
    const g = el('g', { class: ghost ? 'ghost' : 'body', opacity: ghost ? .16 : 1 }, svg);
    const hi = part => ex.hi.includes(part) && !ghost;
    const style = (part, w) => ({ stroke: hi(part) ? 'url(#figHi)' : '#e8eeff', 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none', filter: hi(part) ? 'url(#figGlow)' : '' });
    const far = el('g', { opacity: .4 }, g);
    const parts = {
      farm: el('polyline', style('arm', 6), far), fleg: el('polyline', style('leg', 7), far),
      leg: el('polyline', style('leg', 7), g), torso: el('line', style('torso', 10), g),
      arm: el('polyline', style('arm', 6), g),
      head: el('circle', { r: 8.5, fill: '#e8eeff' }, g),
    };
    const props = (ex.props || []).map(kind => ({ kind, node: el('g', { fill: '#6f93ff', stroke: '#6f93ff' }, g) }));
    return { parts, props };
  }
  const pts = (...ps) => ps.map(p => p.join(',')).join(' ');
  function pose(fig, p) {
    const { parts } = fig;
    parts.torso.setAttribute('x1', p.neck[0]); parts.torso.setAttribute('y1', p.neck[1]);
    parts.torso.setAttribute('x2', p.hip[0]); parts.torso.setAttribute('y2', p.hip[1]);
    parts.head.setAttribute('cx', p.head[0]); parts.head.setAttribute('cy', p.head[1]);
    parts.arm.setAttribute('points', pts(p.neck, p.elbow, p.hand));
    parts.leg.setAttribute('points', pts(p.hip, p.knee, p.ankle, p.toe));
    parts.farm.setAttribute('points', pts(p.neck, p.felbow, p.fhand));
    parts.fleg.setAttribute('points', pts(p.hip, p.fknee, p.fankle, p.ftoe));
    for (const pr of fig.props) {
      const [x, y] = p.hand, [fx, fy] = p.fhand;
      if (pr.kind === 'db') pr.node.innerHTML = (fx !== x || fy !== y ? `<rect x="${fx - 3}" y="${fy - 7}" width="6" height="14" rx="2" opacity=".45"/>` : '') + `<rect x="${x - 3}" y="${y - 7}" width="6" height="14" rx="2"/><rect x="${x - 7}" y="${y - 5}" width="14" height="10" rx="3" opacity=".55"/>`;
      if (pr.kind === 'goblet') pr.node.innerHTML = `<rect x="${x - 4}" y="${y - 10}" width="8" height="20" rx="3"/><rect x="${x - 7}" y="${y - 12}" width="14" height="5" rx="2"/><rect x="${x - 7}" y="${y + 7}" width="14" height="5" rx="2"/>`;
      if (pr.kind === 'bb') pr.node.innerHTML = `<circle cx="${x}" cy="${y}" r="14" fill-opacity=".85"/><circle cx="${x}" cy="${y}" r="3" fill="#000c3a"/>`;
      if (pr.kind === 'cable') pr.node.innerHTML = `<line x1="${x}" y1="-14" x2="${x}" y2="${y}" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke-width="4" stroke-linecap="round"/>`;
      if (pr.kind === 'breath') pr.node.innerHTML = `<circle cx="${p.neck[0]}" cy="${(p.neck[1] + p.hip[1]) / 2}" r="${p.br[0]}" fill="none" stroke-width="2" opacity="${.15 + p.br[0] / 60}"/>`;
      if (pr.kind === 'seat') pr.node.innerHTML = `<rect x="68" y="${p.hip[1] + 4}" width="46" height="7" rx="3" opacity=".7"/><line x1="90" y1="${p.hip[1] + 11}" x2="90" y2="150" stroke-width="4" opacity=".5"/><rect x="110" y="${p.knee[1] - 12}" width="18" height="7" rx="3" opacity=".7"/>`;
    }
  }
  const mix = (a, b, t) => { const o = {}; for (const k of JOINTS) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t]; return o; };

  const live = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.__fig && (e.target.__fig.on = e.isIntersecting))) : null;

  window.drawFigures = function (root = document) {
    root.querySelectorAll('svg.fig[data-ex]').forEach(svg => {
      const ex = EX[svg.dataset.ex]; if (!ex || svg.__fig) return;
      svg.setAttribute('viewBox', '0 -16 200 172');
      svg.innerHTML = `<defs><linearGradient id="figHi" gradientUnits="userSpaceOnUse" x1="0" y1="-16" x2="200" y2="156"><stop offset="0" stop-color="#7fa0ff"/><stop offset="1" stop-color="#1f4dff"/></linearGradient>
        <filter id="figGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        <line x1="8" y1="150.5" x2="192" y2="150.5" stroke="rgba(255,255,255,.15)" stroke-width="1.5"/>`;
      const A = full(ex.a), B = full(ex.b);
      pose(build(svg, ex, true), B);                       // ghost of the end position
      const fig = { svg, ex, A, B, body: build(svg, ex, false), on: true, t0: performance.now() * Math.random() };
      pose(fig.body, A);
      svg.__fig = fig; live.add(fig); io && io.observe(svg);
    });
    // Forget figures whose cards were removed (tab switch).
    for (const f of live) if (!f.svg.isConnected) { live.delete(f); io && io.unobserve(f.svg); }
  };

  if (!still) (function loop(now) {
    for (const f of live) {
      if (!f.on) continue;
      const k = ((now + f.t0) / 1000 / f.ex.beat) % 1;
      const t = (1 - Math.cos(k * Math.PI * 2)) / 2;        // smooth there-and-back, short pause at each end
      pose(f.body, mix(f.A, f.B, Math.min(1, Math.max(0, (t - .08) / .84))));
    }
    requestAnimationFrame(loop);
  })(performance.now());

  window.EXERCISE_FIGURES = EX;
})();
