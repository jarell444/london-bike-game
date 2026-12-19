import { EAST_TERRACES, FUEL_CANOPY_Y } from './world.js';
// Compact Top-Right Minimap Radar & Tap-to-Expand Full Map Overlay

const MAP_ROADS = [
  { x: -936, y: 92, w: 1672, h: 104 },   // Bateson Rd (extended west) + Sodden Green High St
  { x: -936, y: 92, w: 92, h: 1312 },    // Western Ring Road + West Link Bridge
  { x: -560, y: -78, w: 84, h: 170 },    // Bateson North WIP Spur
  { x: -692, y: 196, w: 84, h: 284 },    // Bateson Park West Rd
  { x: -332, y: 196, w: 84, h: 284 },    // Bateson Park East Rd
  { x: -692, y: 408, w: 444, h: 72 },    // Bateson Park South Rd
  { x: -248, y: 426, w: 230, h: 62 },    // Bateson Cul-de-Sac
  { x: 24, y: 92, w: 84, h: 1312 },      // West Lane + West Bridge + Estate Spine Rd
  { x: 652, y: 92, w: 84, h: 1312 },     // East Lane + East Bridge + East Wharf Rd
  { x: 24, y: 368, w: 712, h: 76 },      // Mews Backstreet
  { x: 356, y: 196, w: 48, h: 172 },     // Station Cut-Through Alley
  { x: -936, y: 726, w: 1672, h: 92 },   // South Embankment Rd & Riverside Way
  { x: -936, y: 1320, w: 1672, h: 84 },  // South Ring Road
];

const MAP_BUILDINGS = [
  ...EAST_TERRACES,
  { x: 68, y: -48, w: 120, h: 112 },
  { x: 232, y: -48, w: 264, h: 112 },
  { x: 496, y: -48, w: 260, h: 112 },
  { x: 122, y: 214, w: 222, h: 136 },
  { x: 416, y: 214, w: 222, h: 136 },
  { x: 120, y: 458, w: 520, h: 86 },
  { x: -948, y: -48, w: 374, h: 112 },
  { x: -464, y: -48, w: 532, h: 112 },
  { x: -822, y: 206, w: 94, h: 340 },
  { x: -234, y: 214, w: 244, h: 112 },
  { x: -184, y: 344, w: 130, h: 76 },
  { x: -728, y: 492, w: 730, h: 56 },
  // Moorfields Estate 4 Council Flat Blocks
  { x: -796, y: 856, w: 322, h: 136 },
  { x: -346, y: 856, w: 322, h: 136 },
  { x: -796, y: 1126, w: 322, h: 136 },
  { x: -346, y: 1126, w: 322, h: 136 },
  // Bossman Fuels Kiosk
  { x: 158, y: 846, w: 178, h: 92 },
];

export class MinimapRenderer {
  constructor(radarCanvas, fullCanvas, textures = {}) {
    this.textures = textures;
    this.hits = [];
    this.radarCanvas = radarCanvas;
    this.rctx = radarCanvas ? radarCanvas.getContext('2d') : null;
    this.fullCanvas = fullCanvas;
    this.fctx = fullCanvas ? fullCanvas.getContext('2d') : null;
  }

  render(state, t, expanded) {
    if (this.rctx) {
      const halfW = 390 * (state.radarRange ?? 1.5);
      const halfH = 250 * (state.radarRange ?? 1.5);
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
        -990,
        920,
        -125,
        1450,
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

    // South & East River channels
    ctx.fillStyle = '#143854';
    ctx.fillRect(sx(-1020), sy(554), 2020 * scale, 166 * scale);
    ctx.fillRect(sx(796), sy(-130), 190 * scale, 684 * scale);

    // Moorfields Estate Courtyard & South Wharf Forecourt/Car Park pads
    ctx.fillStyle = '#242d3a';
    ctx.fillRect(sx(-842), sy(820), 864 * scale, 498 * scale);
    ctx.fillStyle = '#253932';
    ctx.fillRect(sx(112), sy(822), 262 * scale, 494 * scale); // Bossman Fuels forecourt
    ctx.fillStyle = '#1e2632';
    ctx.fillRect(sx(384), sy(822), 264 * scale, 494 * scale); // South Wharf Car Park

    // Moorfields Estate Communal Green & E-Bike Cross Walkways
    ctx.fillStyle = '#23533a';
    ctx.fillRect(sx(-512), sy(974), 204 * scale, 190 * scale);
    ctx.fillStyle = '#5a6675';
    ctx.fillRect(sx(-842), sy(1048), 864 * scale, 40 * scale);
    ctx.fillRect(sx(-430), sy(820), 40 * scale, 498 * scale);

    // Building blocks
    ctx.fillStyle = '#1c2532';
    for (const b of MAP_BUILDINGS) {
      ctx.fillRect(sx(b.x), sy(b.y), b.w * scale, b.h * scale);
    }

    // Highlight Bossman Fuels glowing green canopy on radar!
    ctx.fillStyle = 'rgba(34, 197, 94, 0.34)';
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(sx(134), sy(FUEL_CANOPY_Y), 228 * scale, 136 * scale);
    ctx.strokeRect(sx(134), sy(FUEL_CANOPY_Y), 228 * scale, 136 * scale);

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

    // Highlight the 3 River Bridges with gold parapet rails
    const bridges = [
      { x: -936, w: 92 },
      { x: 24, w: 84 },
      { x: 652, w: 84 },
    ];
    for (const br of bridges) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx(br.x), sy(550), br.w * scale, 174 * scale);
      ctx.fillStyle = '#d4a84c';
      ctx.fillRect(sx(br.x - 4), sy(550), Math.max(1.5, 5 * scale), 174 * scale);
      ctx.fillRect(sx(br.x + br.w - 1), sy(550), Math.max(1.5, 5 * scale), 174 * scale);
    }

    // Subtle High St / Bateson Rd & South Embankment centre dashes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sx(-900), sy(144));
    ctx.lineTo(sx(720), sy(144));
    ctx.moveTo(sx(-900), sy(772));
    ctx.lineTo(sx(720), sy(772));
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

    // 3D Brick divider walls (Bateson Cul-de-Sac & South Wharf Petrol/Car Park)
    ctx.fillStyle = '#8b5a42';
    ctx.fillRect(sx(-7), sy(322), Math.max(2, 14 * scale), 172 * scale);
    ctx.fillRect(sx(374), sy(956), Math.max(2, 10 * scale), 256 * scale);

    // Remaining North WIP roadworks barrier
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx(-562), sy(-86), 86 * scale, Math.max(3, 14 * scale));

    // District labels in Expanded Full Map view (cleanly positioned with pixel-exact line spacing & dark halo!)
    if (isFull) {
      ctx.font = 'bold 8.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(11, 16, 23, 0.92)';

      const drawMapLabel = (lines, wx, wy, fill, lineStepPx = 10.5) => {
        const list = Array.isArray(lines) ? lines : [lines];
        const px = sx(wx);
        const baseY = sy(wy) - ((list.length - 1) * lineStepPx) / 2;
        ctx.fillStyle = fill;
        for (let i = 0; i < list.length; i++) {
          const py = baseY + i * lineStepPx;
          ctx.strokeText(list[i], px, py);
          ctx.fillText(list[i], px, py);
        }
      };

      drawMapLabel('BATESON RD', -350, 144, 'rgba(245, 236, 215, 0.78)');
      drawMapLabel('BATESON PARK', -470, 262, 'rgba(245, 236, 215, 0.78)');
      drawMapLabel('SODDEN GREEN', 468, 144, 'rgba(245, 236, 215, 0.78)');
      drawMapLabel('MEWS ST', 524, 406, 'rgba(245, 236, 215, 0.78)');
      drawMapLabel('RIVER SCAM', -380, 636, 'rgba(125, 211, 252, 0.88)');
      drawMapLabel('MOORFIELDS ESTATE', -410, 1068, 'rgba(245, 236, 215, 0.82)');
      drawMapLabel(['BOSSMAN', 'FUELS'], 248, FUEL_CANOPY_Y + 68, 'rgba(134, 239, 172, 0.92)');
      drawMapLabel(['CRYSTAL', 'KEBAB'], 534, 892, 'rgba(253, 224, 71, 0.94)');
      drawMapLabel('CAR PARK', 524, 1138, 'rgba(245, 236, 215, 0.78)');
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
        ctx.arc(tx, ty, (isFull ? 8.5 : 9) + pulse * 4.5, 0, Math.PI * 2);
        ctx.stroke();

        if (tgt.dot) {
          ctx.fillStyle = tgt.color || '#f6c445';
          ctx.beginPath();
          ctx.arc(tx, ty, isFull ? 4.5 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0d121a';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }

    if (isFull) this.hits = [];
    const pins = state.pins || [];
    // Permanent locations share the legend sprite order.
    const pois = [
      { code: 'C', x: 148, y: 68, col: '#f6c445' },
      { code: 'B', x: 247, y: 938, col: '#4ade80' },
      { code: 'P', x: 288, y: 350, col: '#38bdf8' },
    ];
    if (state.lockupUnlocked) {
      pois.push({ code: 'G', x: -119, y: 416, col: '#4de0b8' });
    }
    if (state.leroyUnlocked) {
      pois.push({ code: 'L', x: -397, y: 68, col: '#c084fc' });
    }

    ctx.imageSmoothingEnabled = false;
    for (const p of pois) {
      if (pins.some(pin => pin.replaces === p.code)) continue;
      const px = sx(p.x);
      const py = sy(p.y);
      const slot = 'CPBG'.indexOf(p.code);
      if (slot >= 0 && this.textures.places) {
        ctx.drawImage(this.textures.places, slot*21,0,21,21,Math.round(px)-10,Math.round(py)-10,21,21);
        continue;
      }
      const rad = isFull ? 7.5 : 8;
      ctx.fillStyle = '#0c1118';
      ctx.beginPath();
      ctx.arc(px, py, rad + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10151c';
      ctx.font = `900 ${isFull ? 9 : 10}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.code, px, py + 0.5);
    }

    for (const pin of pins) {
      const x = Math.round(sx(pin.x)) + (pin.offset || 0), y = Math.max(22, Math.round(sy(pin.y)));
      if (!isFull && sy(pin.y) < 0) continue;
      ctx.drawImage(this.textures.missions, pin.slot*19,0,19,23,x-9,y-21,19,23);
      if (isFull) this.hits.push({x, y:y-12, pin});
    }

    // Live Met Police patrol and pursuit blips.
    if (state.policeUnits && state.policeUnits.length > 0) {
      const flashBlue = Math.floor(t * 7.5) % 2 === 0;
      for (const u of state.policeUnits) {
        const ux = sx(u.x);
        const uy = sy(u.y);
        if (u.foot) {
          ctx.fillStyle=flashBlue ? '#48caff' : '#2460eb';
          ctx.beginPath(); ctx.arc(ux,uy,2.6,0,Math.PI*2); ctx.fill();
          continue;
        }
        if (u.pursuing) {
          const glowCol = flashBlue ? 'rgba(56, 168, 255, 0.45)' : 'rgba(255, 62, 74, 0.45)';
          const dotCol = flashBlue ? '#38a8ff' : '#ff3e4a';
          ctx.fillStyle = glowCol;
          ctx.beginPath();
          ctx.arc(ux, uy, (u.isVan ? 9 : 7.5) + pulse * 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = dotCol;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(ux, uy, u.isVan ? 4.5 : 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.strokeStyle = '#0b1017';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(ux, uy, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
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
