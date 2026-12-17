// Compact Top-Right Minimap Radar & Tap-to-Expand Full Map Overlay

const MAP_ROADS = [
  { x: -726, y: 92, w: 1462, h: 104 },   // Bateson Rd + Sodden Green High St
  { x: -560, y: -78, w: 84, h: 170 },    // Bateson North WIP Spur
  { x: -692, y: 196, w: 84, h: 284 },    // Bateson Park West Rd
  { x: -332, y: 196, w: 84, h: 284 },    // Bateson Park East Rd
  { x: -692, y: 408, w: 444, h: 72 },    // Bateson Park South Rd
  { x: -248, y: 426, w: 230, h: 62 },    // Bateson Cul-de-Sac
  { x: 24, y: 92, w: 84, h: 412 },       // West Lane
  { x: 652, y: 92, w: 84, h: 412 },      // East Lane
  { x: 24, y: 368, w: 712, h: 76 },      // Mews Backstreet
  { x: 356, y: 196, w: 48, h: 172 },     // Station Cut-Through Alley
];

const MAP_BUILDINGS = [
  { x: 68, y: -48, w: 120, h: 112 },
  { x: 232, y: -48, w: 264, h: 112 },
  { x: 496, y: -48, w: 260, h: 112 },
  { x: 122, y: 214, w: 222, h: 136 },
  { x: 416, y: 214, w: 222, h: 136 },
  { x: 120, y: 458, w: 520, h: 86 },
  { x: -720, y: -48, w: 146, h: 112 },
  { x: -464, y: -48, w: 532, h: 112 },
  { x: -234, y: 214, w: 244, h: 112 },
  { x: -184, y: 344, w: 130, h: 76 },
  { x: -720, y: 492, w: 720, h: 80 },
];

export class MinimapRenderer {
  constructor(radarCanvas, fullCanvas) {
    this.radarCanvas = radarCanvas;
    this.rctx = radarCanvas ? radarCanvas.getContext('2d') : null;
    this.fullCanvas = fullCanvas;
    this.fctx = fullCanvas ? fullCanvas.getContext('2d') : null;
  }

  render(state, t, expanded) {
    if (this.rctx) {
      const halfW = 365;
      const halfH = 235;
      this._draw(
        this.rctx,
        this.radarCanvas.width,
        this.radarCanvas.height,
        state.riderX - halfW,
        state.riderX + halfW,
        state.riderY - halfH,
        state.riderY + halfH,
        state,
        t,
        false
      );
    }
    if (expanded && this.fctx) {
      this._draw(
        this.fctx,
        this.fullCanvas.width,
        this.fullCanvas.height,
        -755,
        765,
        -125,
        545,
        state,
        t,
        true
      );
    }
  }

  _draw(ctx, cw, ch, viewMinX, viewMaxX, viewMinY, viewMaxY, state, t, isFull) {
    ctx.fillStyle = '#10161f';
    ctx.fillRect(0, 0, cw, ch);

    const spanX = viewMaxX - viewMinX;
    const spanY = viewMaxY - viewMinY;
    const scale = Math.min(cw / spanX, ch / spanY);
    const ox = (cw - spanX * scale) * 0.5 - viewMinX * scale;
    const oy = (ch - spanY * scale) * 0.5 - viewMinY * scale;
    const sx = (x) => ox + x * scale;
    const sy = (y) => oy + y * scale;

    // Building blocks
    ctx.fillStyle = '#1c2532';
    for (const b of MAP_BUILDINGS) {
      ctx.fillRect(sx(b.x), sy(b.y), b.w * scale, b.h * scale);
    }

    // Highlight Leroy's House footprint once unlocked
    if (state.leroyUnlocked) {
      ctx.fillStyle = 'rgba(192, 132, 252, 0.28)';
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(sx(-464), sy(-48), 134 * scale, 112 * scale);
      ctx.strokeRect(sx(-464), sy(-48), 134 * scale, 112 * scale);
    }

    // Roads
    ctx.fillStyle = '#364152';
    for (const r of MAP_ROADS) {
      ctx.fillRect(sx(r.x), sy(r.y), r.w * scale, r.h * scale);
    }

    // Subtle High St / Bateson Rd centre dashes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sx(-710), sy(144));
    ctx.lineTo(sx(720), sy(144));
    ctx.stroke();
    ctx.setLineDash([]);

    // Bateson Park greenery + Yorkstone cross paths
    ctx.fillStyle = '#23533a';
    ctx.fillRect(sx(-596), sy(208), 252 * scale, 188 * scale);
    ctx.strokeStyle = '#488864';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx(-596), sy(208), 252 * scale, 188 * scale);
    ctx.fillStyle = '#6c7782';
    ctx.fillRect(sx(-480), sy(208), 20 * scale, 188 * scale);
    ctx.fillRect(sx(-596), sy(292), 252 * scale, 20 * scale);

    // Bateson Cul-de-Sac brick divider wall
    ctx.fillStyle = '#8b5a42';
    ctx.fillRect(sx(-7), sy(322), Math.max(2, 14 * scale), 172 * scale);

    // WIP roadworks barriers
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx(-562), sy(-86), 86 * scale, Math.max(3, 14 * scale));
    ctx.fillRect(sx(22), sy(496), 86 * scale, Math.max(3, 14 * scale));
    ctx.fillRect(sx(650), sy(496), 86 * scale, Math.max(3, 14 * scale));

    // District labels in Expanded Full Map view
    if (isFull) {
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(245, 236, 215, 0.56)';
      ctx.fillText('BATESON RD', sx(-350), sy(144));
      ctx.fillText('BATESON PARK', sx(-470), sy(264));
      ctx.fillText('LOCK-UP', sx(-118), sy(462));
      ctx.fillText('SODDEN GREEN HIGH ST', sx(380), sy(144));
      ctx.fillText('MEWS BACKSTREET', sx(380), sy(406));
    }

    // Pulsing active objective / delivery / mission drop targets
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
    if (state.targets && state.targets.length > 0) {
      for (const tgt of state.targets) {
        const tx = sx(tgt.x);
        const ty = sy(tgt.y);
        ctx.strokeStyle = tgt.color || '#f6c445';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, (isFull ? 10 : 9) + pulse * 5, 0, Math.PI * 2);
        ctx.stroke();

        // Small glowing target dot if it's not sitting directly on a POI badge
        if (tgt.dot) {
          ctx.fillStyle = tgt.color || '#f6c445';
          ctx.beginPath();
          ctx.arc(tx, ty, isFull ? 5.5 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0d121a';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }

    // Static colour-coded POI badges
    const pois = [
      { code: 'C', x: 148, y: 68, col: '#f6c445' },
      { code: 'P', x: 288, y: 350, col: '#38bdf8' },
    ];
    if (state.lockupUnlocked) {
      pois.push({ code: 'G', x: -119, y: 416, col: '#4de0b8' });
    }
    if (state.leroyUnlocked) {
      pois.push({ code: 'L', x: -397, y: 68, col: '#c084fc' });
    }

    for (const p of pois) {
      const px = sx(p.x);
      const py = sy(p.y);
      const rad = isFull ? 9 : 8;
      ctx.fillStyle = '#0c1118';
      ctx.beginPath();
      ctx.arc(px, py, rad + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10151c';
      ctx.font = `900 ${isFull ? 10.5 : 10}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.code, px, py + 0.5);
    }

    // Live rotating rider chevron
    const rx = sx(state.riderX);
    const ry = sy(state.riderY);
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(state.riderAngle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0b1017';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-6, -5.5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
