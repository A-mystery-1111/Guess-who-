/**
 * GUESS WHO? — 2.5D Penthouse Lounge Canvas Renderer
 * Parallax Neo-Tokyo skyline, multi-plane coastal rain, lightning,
 * volumetric light shafts, floor reflections, floating dust motes,
 * and smooth camera pan/zoom locked to interactive hotspots.
 */
(function () {
  class PenthouseScene {
    constructor(canvas, hotspotLayer, clues, onHotspotClick) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hotspotLayer = hotspotLayer;
      this.clues = clues;
      this.onHotspotClick = onHotspotClick;

      this.width = 1280;
      this.height = 720;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.rafId = null;
      this.lastTime = performance.now();
      this.elapsed = 0;

      // Camera state (normalized target + zoom)
      this.cam = { x: 0.5, y: 0.5, zoom: 1 };
      this.camTarget = { x: 0.5, y: 0.5, zoom: 1 };
      this.pointer = { x: 0.5, y: 0.5 };
      this.activeHotspotId = null;
      this.foundIds = new Set();
      this.hotspotsVisible = false;

      // Lightning state
      this.lightning = 0;
      this.nextLightning = 6 + Math.random() * 8;

      // Procedural actors
      this.skyline = this._buildSkyline();
      this.rainFar = this._buildRain(140, 0.35, 1.1);
      this.rainMid = this._buildRain(110, 0.72, 1.7);
      this.rivulets = this._buildRivulets(34);
      this.motes = this._buildMotes(48);
      this.hotspotEls = new Map();

      this._createHotspotEls();
      this._bindEvents();
      this.resize();
      this._start();
    }

    _buildSkyline() {
      const towers = [];
      let x = -0.05;
      while (x < 1.08) {
        const w = 0.032 + Math.random() * 0.052;
        const h = 0.18 + Math.random() * 0.34;
        const layer = Math.random() < 0.45 ? 0 : 1;
        const accent = Math.random() < 0.55 ? '#38e8ff' : Math.random() < 0.65 ? '#ff3b7a' : '#f5a64b';
        const winRows = [];
        for (let r = 0; r < 14; r++) {
          for (let c = 0; c < 4; c++) {
            if (Math.random() < 0.28) {
              winRows.push({ rx: 0.14 + c * 0.22, ry: 0.06 + r * 0.065, a: 0.25 + Math.random() * 0.55, color: Math.random() < 0.78 ? '#7fe6ff' : '#ffd194' });
            }
          }
        }
        towers.push({ x, w, h, layer, accent, hasBeacon: Math.random() < 0.42, hasHolo: Math.random() < 0.28, winRows });
        x += w * (0.72 + Math.random() * 0.42);
      }
      return towers.sort((a, b) => a.layer - b.layer);
    }

    _buildRain(count, speed, width) {
      return Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        len: 0.035 + Math.random() * 0.075,
        speed: speed * (0.85 + Math.random() * 0.4),
        w: width,
        alpha: 0.14 + Math.random() * 0.28
      }));
    }

    _buildRivulets(count) {
      return Array.from({ length: count }, () => ({
        x: 0.07 + Math.random() * 0.86,
        y: Math.random() * 0.62,
        speed: 0.018 + Math.random() * 0.045,
        len: 0.04 + Math.random() * 0.09,
        wobble: Math.random() * Math.PI * 2
      }));
    }

    _buildMotes(count) {
      return Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.18 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      }));
    }

    _createHotspotEls() {
      this.hotspotLayer.innerHTML = '';
      this.clues.forEach((clue) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hotspot-pin';
        btn.dataset.clueId = clue.id;
        btn.setAttribute('aria-label', `Inspect ${clue.hotspot.label}`);
        btn.innerHTML = `
          <span class="hotspot-ring"><span class="hotspot-core"></span></span>
          <span class="hotspot-label">${clue.hotspot.label}</span>
        `;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.onHotspotClick(clue.id);
        });
        btn.addEventListener('mouseenter', () => {
          this.activeHotspotId = clue.id;
          if (this.camTarget.zoom < 1.15) {
            this.camTarget = {
              x: 0.5 + (clue.hotspot.x - 0.5) * 0.2,
              y: 0.5 + (clue.hotspot.y - 0.5) * 0.2,
              zoom: 1.05
            };
          }
        });
        btn.addEventListener('mouseleave', () => {
          this.activeHotspotId = null;
          if (this.camTarget.zoom <= 1.08) this.resetCamera();
        });
        this.hotspotLayer.appendChild(btn);
        this.hotspotEls.set(clue.id, btn);
      });
    }

    _bindEvents() {
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('mousemove', (e) => {
        this.pointer.x = e.clientX / Math.max(1, window.innerWidth);
        this.pointer.y = e.clientY / Math.max(1, window.innerHeight);
      });
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    setFoundClues(ids) {
      this.foundIds = new Set(ids);
      this.hotspotEls.forEach((el, id) => {
        el.classList.toggle('found', this.foundIds.has(id));
      });
    }

    setHotspotsVisible(visible) {
      this.hotspotsVisible = visible;
      this.hotspotLayer.style.display = visible ? 'block' : 'none';
    }

    focusClue(clueId) {
      const clue = this.clues.find((c) => c.id === clueId);
      if (!clue) return;
      this.camTarget = {
        x: Math.max(0.28, Math.min(0.72, clue.hotspot.x)),
        y: Math.max(0.32, Math.min(0.68, clue.hotspot.y)),
        zoom: clue.hotspot.zoom || 1.5
      };
    }

    resetCamera() {
      this.camTarget = { x: 0.5, y: 0.5, zoom: 1 };
    }

    worldToScreen(nx, ny) {
      const w = this.width;
      const h = this.height;
      const parallaxX = (this.pointer.x - 0.5) * -18;
      const parallaxY = (this.pointer.y - 0.5) * -10;
      const sx = (nx - this.cam.x) * w * this.cam.zoom + w * 0.5 + parallaxX * 0.35;
      const sy = (ny - this.cam.y) * h * this.cam.zoom + h * 0.5 + parallaxY * 0.35;
      return { x: sx, y: sy };
    }

    _updateHotspotPositions() {
      if (!this.hotspotsVisible) return;
      this.clues.forEach((clue) => {
        const el = this.hotspotEls.get(clue.id);
        if (!el) return;
        const pos = this.worldToScreen(clue.hotspot.x, clue.hotspot.y);
        el.style.left = `${pos.x}px`;
        el.style.top = `${pos.y}px`;
      });
    }

    _start() {
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.elapsed += dt;
        this._update(dt);
        this._render();
        this._updateHotspotPositions();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    _update(dt) {
      const ease = 1 - Math.exp(-5.2 * dt);
      this.cam.x += (this.camTarget.x - this.cam.x) * ease;
      this.cam.y += (this.camTarget.y - this.cam.y) * ease;
      this.cam.zoom += (this.camTarget.zoom - this.cam.zoom) * ease;

      // Update lightning timer
      this.nextLightning -= dt;
      if (this.nextLightning <= 0) {
        this.lightning = 0.72 + Math.random() * 0.28;
        this.nextLightning = 9 + Math.random() * 14;
      }
      this.lightning = Math.max(0, this.lightning - dt * 1.9);

      // Rain drops
      const advance = (drops) => {
        drops.forEach((d) => {
          d.y += d.speed * dt;
          d.x -= d.speed * 0.22 * dt;
          if (d.y > 0.78) { d.y = -0.1; d.x = Math.random() * 1.15; }
          if (d.x < -0.12) d.x = 1.08;
        });
      };
      advance(this.rainFar);
      advance(this.rainMid);

      this.rivulets.forEach((r) => {
        r.y += r.speed * dt;
        if (r.y > 0.62) { r.y = 0.04; r.x = 0.07 + Math.random() * 0.86; }
      });

      this.motes.forEach((m) => {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 0.05) { m.y = 0.92; m.x = Math.random(); }
        if (m.x < 0) m.x = 1;
        if (m.x > 1) m.x = 0;
      });
    }

    _render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      ctx.save();
      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, w, h);

      // Apply camera transform
      const px = (this.pointer.x - 0.5) * -18;
      const py = (this.pointer.y - 0.5) * -10;
      ctx.translate(w * 0.5 + px * 0.35, h * 0.5 + py * 0.35);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x * w, -this.cam.y * h);

      // 1. Stormy Neo-Tokyo Sky
      this._drawSky(ctx, w, h);

      // 2. Parallax Skyline
      this._drawSkyline(ctx, w, h, px * 0.75);

      // 3. Outer Parallax Rain
      this._drawRain(ctx, w, h, this.rainFar, '#79d8ff', 0.65);

      // 4. Mid Rain
      this._drawRain(ctx, w, h, this.rainMid, '#b8f2ff', 1.0);

      // 5. Penthouse Floor-to-Ceiling Glass Walls & Mullions
      this._drawArchitecture(ctx, w, h);

      // 6. Glass Rivulets running down the smart glass
      this._drawRivulets(ctx, w, h);

      // 7. Interior Lounge Furniture & Clues
      this._drawInterior(ctx, w, h);

      // 8. Volumetric Light Shafts
      this._drawLightShafts(ctx, w, h);

      // 9. Floating Dust Motes
      this._drawMotes(ctx, w, h);

      ctx.restore();
    }

    _drawSky(ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.64);
      sky.addColorStop(0, '#040814');
      sky.addColorStop(0.45, '#0b1630');
      sky.addColorStop(0.82, '#132445');
      sky.addColorStop(1, '#1d223b');
      ctx.fillStyle = sky;
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 0.85);

      // Neon horizon glow from Neo-Tokyo bay
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.56, 20, w * 0.5, h * 0.56, w * 0.52);
      glow.addColorStop(0, 'rgba(56, 232, 255, 0.22)');
      glow.addColorStop(0.45, 'rgba(255, 59, 122, 0.12)');
      glow.addColorStop(1, 'rgba(5, 8, 15, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-w * 0.2, 0, w * 1.4, h * 0.72);

      // Soft lightning flash
      if (this.lightning > 0.01) {
        ctx.fillStyle = `rgba(180, 235, 255, ${this.lightning * 0.34})`;
        ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 0.85);
      }
    }

    _drawSkyline(ctx, w, h, parallax) {
      const baseY = h * 0.59;
      this.skyline.forEach((t) => {
        const shift = t.layer === 0 ? parallax * 0.28 : parallax * 0.58;
        const bx = t.x * w + shift;
        const bw = t.w * w;
        const bh = t.h * h;
        const by = baseY - bh;

        ctx.fillStyle = t.layer === 0 ? '#091124' : '#060c1a';
        ctx.fillRect(bx, by, bw, bh + 30);

        // Soft top rim from lightning or cyan haze
        ctx.fillStyle = `rgba(100, 215, 255, ${0.08 + this.lightning * 0.22})`;
        ctx.fillRect(bx, by, bw, 2);

        // Tiny glowing windows
        t.winRows.forEach((wr) => {
          ctx.fillStyle = wr.color;
          ctx.globalAlpha = wr.a * (t.layer === 0 ? 0.45 : 0.75);
          ctx.fillRect(bx + wr.rx * bw, by + wr.ry * bh, Math.max(2, bw * 0.11), 2.5);
        });
        ctx.globalAlpha = 1;

        // Vertical neo-tokyo hologram light strip
        if (t.hasHolo) {
          ctx.fillStyle = t.accent;
          ctx.globalAlpha = 0.65;
          ctx.fillRect(bx + bw * 0.72, by + bh * 0.12, 3, bh * 0.42);
          ctx.globalAlpha = 0.18;
          ctx.fillRect(bx + bw * 0.72 - 6, by + bh * 0.12, 15, bh * 0.42);
          ctx.globalAlpha = 1;
        }

        // Blinking aviation beacon
        if (t.hasBeacon) {
          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(this.elapsed * 1.8 + bx * 0.02));
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.5, by);
          ctx.lineTo(bx + bw * 0.5, by - 16);
          ctx.stroke();
          ctx.fillStyle = `rgba(255, 59, 92, ${pulse})`;
          ctx.beginPath();
          ctx.arc(bx + bw * 0.5, by - 16, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Mist band across lower skyline
      const mist = ctx.createLinearGradient(0, baseY - h * 0.14, 0, baseY + 18);
      mist.addColorStop(0, 'rgba(15, 29, 56, 0)');
      mist.addColorStop(1, 'rgba(20, 38, 68, 0.55)');
      ctx.fillStyle = mist;
      ctx.fillRect(-w * 0.1, baseY - h * 0.14, w * 1.2, h * 0.18);
    }

    _drawRain(ctx, w, h, drops, color, alphaMult) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      drops.forEach((d) => {
        ctx.globalAlpha = d.alpha * alphaMult;
        ctx.lineWidth = d.w;
        const x1 = d.x * w;
        const y1 = d.y * h;
        const x2 = x1 - d.len * h * 0.24;
        const y2 = y1 + d.len * h;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
      ctx.restore();
    }

    _drawRivulets(ctx, w, h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(165, 238, 255, 0.26)';
      ctx.lineWidth = 1.4;
      this.rivulets.forEach((r) => {
        const x = r.x * w;
        const y = r.y * h;
        const len = r.len * h;
        const sway = Math.sin(this.elapsed * 1.4 + r.wobble) * 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + sway, y + len * 0.5, x - sway * 0.5, y + len);
        ctx.stroke();
        // Catchlight droplet tip
        ctx.fillStyle = 'rgba(220, 250, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(x - sway * 0.5, y + len, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    _drawArchitecture(ctx, w, h) {
      // Ceiling overhang
      const ceil = ctx.createLinearGradient(0, 0, 0, h * 0.14);
      ceil.addColorStop(0, '#04060b');
      ceil.addColorStop(1, '#0b101b');
      ctx.fillStyle = ceil;
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, -h * 0.1);
      ctx.lineTo(w * 1.1, -h * 0.1);
      ctx.lineTo(w * 1.1, h * 0.14);
      ctx.lineTo(w * 0.88, h * 0.10);
      ctx.lineTo(w * 0.12, h * 0.10);
      ctx.lineTo(-w * 0.1, h * 0.14);
      ctx.closePath();
      ctx.fill();

      // Side dark architectural walls (creating crisp 2.5D perspective room box)
      ctx.fillStyle = '#090d16';
      // Left wall
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, -h * 0.1);
      ctx.lineTo(w * 0.08, h * 0.1);
      ctx.lineTo(w * 0.08, h * 0.60);
      ctx.lineTo(-w * 0.1, h * 0.85);
      ctx.closePath();
      ctx.fill();

      // Right wall
      ctx.beginPath();
      ctx.moveTo(w * 1.1, -h * 0.1);
      ctx.lineTo(w * 0.92, h * 0.1);
      ctx.lineTo(w * 0.92, h * 0.60);
      ctx.lineTo(w * 1.1, h * 0.85);
      ctx.closePath();
      ctx.fill();

      // Floor-to-ceiling steel window mullions
      ctx.strokeStyle = '#070b13';
      ctx.lineWidth = Math.max(8, w * 0.0085);
      [0.08, 0.23, 0.41, 0.59, 0.77, 0.92].forEach((mx) => {
        ctx.beginPath();
        ctx.moveTo(w * mx, h * 0.09);
        ctx.lineTo(w * mx, h * 0.60);
        ctx.stroke();
      });
      // Subtle cyan neon edge sheen along mullions
      ctx.strokeStyle = `rgba(56, 232, 255, ${0.14 + this.lightning * 0.3})`;
      ctx.lineWidth = 1.4;
      [0.23, 0.41, 0.59, 0.77].forEach((mx) => {
        ctx.beginPath();
        ctx.moveTo(w * mx + 5, h * 0.10);
        ctx.lineTo(w * mx + 5, h * 0.59);
        ctx.stroke();
      });

      // Lower window sill / knee wall
      ctx.fillStyle = '#0a0f1a';
      ctx.fillRect(w * 0.07, h * 0.57, w * 0.86, h * 0.04);
      ctx.fillStyle = 'rgba(56, 232, 255, 0.22)';
      ctx.fillRect(w * 0.08, h * 0.57, w * 0.84, 2);

      // Perspective herringbone wet-slate floor
      const floorGrad = ctx.createLinearGradient(0, h * 0.59, 0, h * 1.05);
      floorGrad.addColorStop(0, '#0a101d');
      floorGrad.addColorStop(0.5, '#070b14');
      floorGrad.addColorStop(1, '#04060b');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(-w * 0.15, h * 0.59, w * 1.3, h * 0.55);

      // Reflected cyan/amber neon ribbons on polished floor
      const refCyan = ctx.createLinearGradient(w * 0.3, h * 0.59, w * 0.3, h * 0.92);
      refCyan.addColorStop(0, 'rgba(56, 232, 255, 0.14)');
      refCyan.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.fillStyle = refCyan;
      ctx.fillRect(w * 0.23, h * 0.60, w * 0.36, h * 0.32);

      const refAmber = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, w * 0.22);
      refAmber.addColorStop(0, 'rgba(245, 166, 75, 0.16)');
      refAmber.addColorStop(1, 'rgba(245, 166, 75, 0)');
      ctx.fillStyle = refAmber;
      ctx.fillRect(w * 0.25, h * 0.6, w * 0.5, h * 0.36);

      // Perspective floor tile seams
      ctx.strokeStyle = 'rgba(130, 175, 220, 0.08)';
      ctx.lineWidth = 1;
      for (let i = -3; i <= 11; i++) {
        ctx.beginPath();
        ctx.moveTo(w * (0.08 + i * 0.08), h * 0.60);
        ctx.lineTo(w * (0.5 + (i - 4) * 0.18), h * 1.05);
        ctx.stroke();
      }
      for (let r = 1; r <= 5; r++) {
        const y = h * (0.60 + r * r * 0.017);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }

    _drawInterior(ctx, w, h) {
      // North Balcony Door frame (left, x ~ 0.14)
      ctx.fillStyle = 'rgba(12, 26, 42, 0.35)';
      ctx.fillRect(w * 0.095, h * 0.24, w * 0.105, h * 0.35);
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.095, h * 0.24, w * 0.105, h * 0.35);
      // Keycard reader LED
      ctx.fillStyle = '#0c1624';
      ctx.fillRect(w * 0.182, h * 0.46, 12, 22);
      ctx.fillStyle = '#38e8ff';
      ctx.fillRect(w * 0.185, h * 0.464, 6, 4);

      // Window Console / Smart-Glass Terminal (x ~ 0.28)
      ctx.fillStyle = '#0f1728';
      ctx.fillRect(w * 0.248, h * 0.44, w * 0.072, h * 0.16);
      ctx.fillStyle = '#081a2c';
      ctx.fillRect(w * 0.252, h * 0.39, w * 0.064, h * 0.056);
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(w * 0.252, h * 0.39, w * 0.064, h * 0.056);
      // Glitch bars on terminal
      ctx.fillStyle = 'rgba(56,232,255,0.65)';
      ctx.fillRect(w * 0.258, h * 0.402, w * 0.036, 3);
      ctx.fillStyle = '#ff3b5c';
      ctx.fillRect(w * 0.258, h * 0.416, w * 0.022, 3);

      // Storm Barometer Housing on sill (x ~ 0.52)
      ctx.fillStyle = '#121b2c';
      ctx.fillRect(w * 0.502, h * 0.35, w * 0.036, h * 0.045);
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.372, 9, 0, Math.PI * 2);
      ctx.stroke();

      // Bar Credenza with backlit warm bottles (x ~ 0.66)
      ctx.fillStyle = '#121622';
      ctx.fillRect(w * 0.60, h * 0.45, w * 0.125, h * 0.14);
      ctx.fillStyle = 'rgba(245, 166, 75, 0.25)';
      ctx.fillRect(w * 0.608, h * 0.38, w * 0.108, h * 0.068);
      // Bottle silhouettes
      [0.625, 0.642, 0.668, 0.688].forEach((bx, i) => {
        ctx.fillStyle = i % 2 === 0 ? '#1b141a' : '#261a14';
        ctx.fillRect(w * bx, h * (0.402 + (i % 2) * 0.01), w * 0.01, h * 0.045);
      });
      // Insurance ledger paper glow
      ctx.fillStyle = '#f5e6cc';
      ctx.fillRect(w * 0.646, h * 0.445, 22, 10);

      // Service Dumbwaiter Alcove (right-mid, x ~ 0.74)
      ctx.fillStyle = '#101521';
      ctx.fillRect(w * 0.735, h * 0.42, w * 0.072, h * 0.18);
      ctx.fillStyle = '#1b2434';
      ctx.fillRect(w * 0.742, h * 0.435, w * 0.058, h * 0.145);
      ctx.strokeStyle = 'rgba(245, 166, 75, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.742, h * 0.435, w * 0.058, h * 0.145);
      // Faint blinking red cardiac fob light
      const fobPulse = 0.35 + 0.65 * Math.sin(this.elapsed * 4.5);
      ctx.fillStyle = `rgba(255, 59, 92, ${fobPulse})`;
      ctx.beginPath();
      ctx.arc(w * 0.768, h * 0.562, 4, 0, Math.PI * 2);
      ctx.fill();

      // East Wall Climate / Halon Override Panel (x ~ 0.87)
      ctx.fillStyle = '#141a28';
      ctx.fillRect(w * 0.85, h * 0.30, w * 0.055, h * 0.125);
      ctx.strokeStyle = '#f5a64b';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(w * 0.85, h * 0.30, w * 0.055, h * 0.125);
      // Vent slats
      ctx.strokeStyle = '#475569';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.856, h * (0.325 + i * 0.018));
        ctx.lineTo(w * 0.898, h * (0.325 + i * 0.018));
        ctx.stroke();
      }
      ctx.fillStyle = '#ff3b5c';
      ctx.fillRect(w * 0.888, h * 0.308, 7, 7);

      // Velvet Area Rug (center-bottom) with slight corner fold exposing REV-4 cable
      ctx.save();
      ctx.fillStyle = '#131624';
      ctx.beginPath();
      ctx.moveTo(w * 0.30, h * 0.68);
      ctx.lineTo(w * 0.70, h * 0.68);
      ctx.lineTo(w * 0.77, h * 0.90);
      ctx.lineTo(w * 0.23, h * 0.90);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 166, 75, 0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Braided amber/cyan REV-4 cable peeking near rug edge (x ~ 0.36, y ~ 0.77)
      ctx.strokeStyle = '#f5a64b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.33, h * 0.79);
      ctx.bezierCurveTo(w * 0.35, h * 0.75, w * 0.37, h * 0.80, w * 0.39, h * 0.76);
      ctx.stroke();
      ctx.restore();

      // Low Glass Coffee Table + Victim Holo-Outline + Audio Slate (center)
      ctx.save();
      // Table shadow
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.ellipse(w * 0.50, h * 0.74, w * 0.125, h * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      // Forensic subtle cyan outline beside table
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.ellipse(w * 0.58, h * 0.77, w * 0.06, h * 0.028, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Table slab
      ctx.fillStyle = 'rgba(20, 36, 54, 0.65)';
      ctx.strokeStyle = 'rgba(130, 225, 255, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w * 0.395, h * 0.64);
      ctx.lineTo(w * 0.605, h * 0.64);
      ctx.lineTo(w * 0.628, h * 0.71);
      ctx.lineTo(w * 0.372, h * 0.71);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing Victim Audio Slate on table
      ctx.fillStyle = '#071422';
      ctx.fillRect(w * 0.482, h * 0.652, w * 0.036, h * 0.022);
      ctx.strokeStyle = '#f5a64b';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(w * 0.482, h * 0.652, w * 0.036, h * 0.022);
      // Untouched champagne flute
      ctx.fillStyle = 'rgba(235, 248, 255, 0.72)';
      ctx.fillRect(w * 0.545, h * 0.635, 5, 19);
      ctx.fillRect(w * 0.540, h * 0.653, 15, 2);
      ctx.restore();

      // Warm Architectural Floor Lamp (left of rug)
      ctx.strokeStyle = '#2b3240';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.75);
      ctx.lineTo(w * 0.32, h * 0.48);
      ctx.quadraticCurveTo(w * 0.32, h * 0.38, w * 0.42, h * 0.38);
      ctx.stroke();
      // Pendant Shade
      ctx.fillStyle = '#18131a';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.20, 34, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f5a64b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.466, h * 0.20);
      ctx.lineTo(w * 0.534, h * 0.20);
      ctx.stroke();
      ctx.strokeStyle = '#1c2432';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.50, 0);
      ctx.lineTo(w * 0.50, h * 0.166);
      ctx.stroke();
    }

    _drawLightShafts(ctx, w, h) {
      ctx.save();
      // Warm tungsten cone over coffee table
      const warm = ctx.createLinearGradient(w * 0.5, h * 0.2, w * 0.5, h * 0.85);
      warm.addColorStop(0, 'rgba(245, 180, 90, 0.22)');
      warm.addColorStop(0.65, 'rgba(245, 166, 75, 0.06)');
      warm.addColorStop(1, 'rgba(245, 166, 75, 0)');
      ctx.fillStyle = warm;
      ctx.beginPath();
      ctx.moveTo(w * 0.468, h * 0.20);
      ctx.lineTo(w * 0.532, h * 0.20);
      ctx.lineTo(w * 0.69, h * 0.88);
      ctx.lineTo(w * 0.31, h * 0.88);
      ctx.closePath();
      ctx.fill();

      // Cool diagonal Neo-Tokyo window light shaft
      const cool = ctx.createLinearGradient(w * 0.18, h * 0.12, w * 0.55, h * 0.82);
      cool.addColorStop(0, `rgba(56, 232, 255, ${0.11 + this.lightning * 0.18})`);
      cool.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.fillStyle = cool;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.12);
      ctx.lineTo(w * 0.39, h * 0.12);
      ctx.lineTo(w * 0.62, h * 0.90);
      ctx.lineTo(w * 0.26, h * 0.90);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawMotes(ctx, w, h) {
      ctx.save();
      this.motes.forEach((m) => {
        const flicker = 0.65 + 0.35 * Math.sin(this.elapsed * 2 + m.phase);
        ctx.fillStyle = `rgba(210, 238, 255, ${m.alpha * flicker})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  window.PenthouseScene = PenthouseScene;
})();
