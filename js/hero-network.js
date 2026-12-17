/* ===== MEDICARE — Hero anatomical heart network ===== */
(function () {
  function initHeroNetwork() {
    const svg = document.getElementById('heroNetwork');
    if (!svg) return;

    try {
      const NS = 'http://www.w3.org/2000/svg';
      const W = 600, H = 600;

      /* Deterministic RNG so the heart looks the same on every load */
      let seed = 20260416;
      function rnd() {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      }

      /* ---------- 1. Rasterise the heart silhouette ---------- */
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = H;
      const ctx = cvs.getContext('2d', { willReadFrequently: true });

      // Heart silhouette: two lobes, top notch, tapered apex
      const heartPath = new Path2D(
        'M 300 170 ' +
        'C 268 122, 224 106, 194 130 ' +
        'C 148 164, 124 220, 132 272 ' +
        'C 142 336, 182 388, 232 436 ' +
        'C 260 464, 288 490, 302 502 ' +
        'C 306 508, 312 508, 316 502 ' +
        'C 330 488, 356 462, 384 436 ' +
        'C 434 388, 474 336, 484 272 ' +
        'C 492 220, 466 158, 412 126 ' +
        'C 380 106, 336 122, 300 170 Z'
      );
      ctx.fillStyle = '#fff';
      ctx.fill(heartPath);

      // Aorta — thick arch rising above the right lobe
      ctx.strokeStyle = '#fff';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 40;
      ctx.stroke(new Path2D(
        'M 394 158 ' +
        'C 410 84, 450 66, 470 104 ' +
        'C 482 126, 478 168, 460 196'
      ));

      // Vena cava — small tube above the left lobe
      ctx.lineWidth = 26;
      ctx.stroke(new Path2D('M 248 112 L 260 156'));

      const imgData = ctx.getImageData(0, 0, W, H).data;
      function inside(x, y) {
        const xi = x | 0, yi = y | 0;
        if (xi < 0 || yi < 0 || xi >= W || yi >= H) return false;
        return imgData[(yi * W + xi) * 4 + 3] > 128;
      }

      /* ---------- 2. Sample nodes inside the shape ---------- */
      const nodes = [];
      const step = 27;
      const minDist = 24;
      for (let gy = 50; gy < H - 40; gy += step) {
        for (let gx = 100; gx < W - 70; gx += step) {
          const x = gx + (rnd() - 0.5) * step * 0.95;
          const y = gy + (rnd() - 0.5) * step * 0.95;
          if (!inside(x, y)) continue;
          if (nodes.some(n => Math.hypot(n.x - x, n.y - y) < minDist)) continue;
          nodes.push({ x, y });
        }
      }

      /* ---------- 3. Connect nearest neighbours ---------- */
      const edges = [];
      const seen = new Set();
      nodes.forEach((n, i) => {
        const near = nodes
          .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
          .filter(o => o.j !== i && o.d < 86)
          .sort((a, b) => a.d - b.d)
          .slice(0, 3);
        near.forEach(o => {
          const key = i < o.j ? i + '-' + o.j : o.j + '-' + i;
          if (seen.has(key)) return;
          seen.add(key);
          edges.push([i, o.j]);
        });
      });

      /* ---------- 4. Choose highlighted ("big") nodes ---------- */
      const big = new Set();
      // Aorta arch nodes
      nodes.forEach((n, i) => {
        if (n.y < 132 && n.x > 370) big.add(i);
      });
      // Apex node (lowest)
      let apexIdx = 0;
      nodes.forEach((n, i) => { if (n.y > nodes[apexIdx].y) apexIdx = i; });
      big.add(apexIdx);
      // A few more for visual rhythm
      let guard = 0;
      while (big.size < 15 && guard++ < 600) {
        big.add(Math.floor(rnd() * nodes.length));
      }

      /* ---------- 5. Build the SVG ---------- */
      function el(name, attrs) {
        const e = document.createElementNS(NS, name);
        for (const k in attrs) e.setAttribute(k, attrs[k]);
        return e;
      }

      while (svg.firstChild) svg.removeChild(svg.firstChild);

      /* Defs: glow filter + radial background glow */
      const defs = el('defs', {});

      const filter = el('filter', {
        id: 'hvGlow', x: '-200%', y: '-200%', width: '500%', height: '500%'
      });
      filter.appendChild(el('feGaussianBlur', { stdDeviation: '3.4', result: 'b' }));
      const merge = el('feMerge', {});
      merge.appendChild(el('feMergeNode', { in: 'b' }));
      merge.appendChild(el('feMergeNode', { in: 'SourceGraphic' }));
      filter.appendChild(merge);
      defs.appendChild(filter);

      const grad = el('radialGradient', {
        id: 'hvHeartGlow', cx: '50%', cy: '50%', r: '50%'
      });
      grad.appendChild(el('stop', { offset: '0%', 'stop-color': 'rgba(57,191,193,0.22)' }));
      grad.appendChild(el('stop', { offset: '55%', 'stop-color': 'rgba(22,78,99,0.14)' }));
      grad.appendChild(el('stop', { offset: '100%', 'stop-color': 'rgba(0,0,0,0)' }));
      defs.appendChild(grad);
      svg.appendChild(defs);

      /* Soft glow behind the heart */
      svg.appendChild(el('ellipse', {
        cx: '310', cy: '310', rx: '260', ry: '270',
        fill: 'url(#hvHeartGlow)'
      }));

      /* Heart group (beats as a whole) */
      const heartG = el('g', { class: 'hv-beat' });

      /* Edges */
      edges.forEach(([a, b]) => {
        const na = nodes[a], nb = nodes[b];
        const bothBig = big.has(a) && big.has(b);
        heartG.appendChild(el('line', {
          x1: na.x, y1: na.y, x2: nb.x, y2: nb.y,
          stroke: bothBig ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.20)',
          'stroke-width': bothBig ? '1.4' : '0.9',
          'stroke-linecap': 'round'
        }));
      });

      /* Nodes */
      nodes.forEach((n, i) => {
        const isBig = big.has(i);
        if (isBig) {
          const halo = el('circle', {
            cx: n.x, cy: n.y, r: '11',
            fill: 'none',
            stroke: 'rgba(57,191,193,0.5)',
            'stroke-width': '1.2'
          });
          halo.classList.add('hv-halo-pulse');
          halo.style.animationDelay = ((i % 6) * 0.35).toFixed(2) + 's';
          heartG.appendChild(halo);
        }

        const c = el('circle', {
          cx: n.x, cy: n.y,
          r: isBig ? '5' : '2.9',
          fill: isBig ? '#ffffff' : 'rgba(255,255,255,0.9)'
        });
        if (isBig) {
          c.setAttribute('filter', 'url(#hvGlow)');
          c.classList.add('hv-node-pulse');
          c.style.animationDelay = ((i % 8) * 0.3).toFixed(2) + 's';
        }
        heartG.appendChild(c);
      });

      svg.appendChild(heartG);

      /* ---------- 6. Mouse parallax ---------- */
      const visual = svg.closest('.hero-visual');
      if (visual && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let raf = null;
        window.addEventListener('mousemove', (e) => {
          const r = visual.getBoundingClientRect();
          if (e.clientX < r.left - 220 || e.clientX > r.right + 220) return;
          const x = (e.clientX - (r.left + r.width / 2)) / r.width;
          const y = (e.clientY - (r.top + r.height / 2)) / r.height;
          if (raf) cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {
            svg.style.transform =
              `translate(${(-x * 9).toFixed(2)}px, ${(-y * 7).toFixed(2)}px)`;
          });
        }, { passive: true });
      }
    } catch (err) {
      console.error('Hero network failed:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'home') initHeroNetwork();
  });
})();