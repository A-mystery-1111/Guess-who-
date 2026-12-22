/**
 * GUESS WHO? — Victorian Noir Fog & Gaslamp Canvas Scene
 * Optional local backdrop loader (assets/scenes/room.webp) with automatic fallback
 * to procedural Victorian study, foggy cobblestone street skyline, parallax mist,
 * warm amber gaslamp shafts, rain rivulets, and eased pan/zoom hotspot camera.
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

      // Optional local scene backdrop image (tries .jpg, .png, then .webp)
      this.bgImage = null;
      this.bgLoaded = false;
      this._tryLoadBackdrop(['assets/scenes/room.jpg', 'assets/scenes/room.png', 'assets/scenes/room.webp']);

      // Camera state
      this.cam = { x: 0.5, y: 0.5, zoom: 1 };
      this.camTarget = { x: 0.5, y: 0.5, zoom: 1 };
      this.pointer = { x: 0.5, y: 0.5 };
      this.foundIds = new Set();
      this.hotspotsVisible = false;

      // Procedural actors
      this.skyline = this._buildVictorianSkyline();
      this.rainFar = this._buildRain(120, 0.32, 1.0);
      this.rainMid = this._buildRain(90, 0.62, 1.5);
      this.rivulets = this._buildRivulets(32);
      this.mistBands = this._buildMistBands(7);
      this.motes = this._buildMotes(44);
      this.hotspotEls = new Map();

      this._createHotspotEls();
      this._bindEvents();
      this.resize();
      this._start();
    }

    _tryLoadBackdrop(sources) {
      const list = Array.isArray(sources) ? sources : [sources];
      const attempt = (idx) => {
        if (idx >= list.length) {
          this.bgLoaded = false;
          return;
        }
        const img = new Image();
        img.onload = () => {
          this.bgImage = img;
          this.bgLoaded = true;
        };
        img.onerror = () => attempt(idx + 1);
        img.src = list[idx];
      };
      attempt(0);
    }

    _buildVictorianSkyline() {
      const buildings = [];
      let x = -0.05;
      while (x < 1.08) {
        const w = 0.045 + Math.random() * 0.065;
        const h = 0.16 + Math.random() * 0.28;
        const hasSpire = Math.random() < 0.35;
        const hasChimney = Math.random() < 0.65;
        const litWins = [];
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 3; c++) {
            if (Math.random() < 0.24) {
              litWins.push({ rx: 0.18 + c * 0.28, ry: 0.18 + r * 0.12, a: 0.28 + Math.random() * 0.45 });
            }
          }
        }
        buildings.push({ x, w, h, hasSpire, hasChimney, litWins });
        x += w * (0.78 + Math.random() * 0.35);
      }
      return buildings;
    }

    _buildRain(count, speed, width) {
      return Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        len: 0.032 + Math.random() * 0.068,
        speed: speed * (0.85 + Math.random() * 0.35),
        w: width,
        alpha: 0.12 + Math.random() * 0.22
      }));
    }

    _buildRivulets(count) {
      return Array.from({ length: count }, () => ({
        x: 0.08 + Math.random() * 0.84,
        y: Math.random() * 0.60,
        speed: 0.014 + Math.random() * 0.034,
        len: 0.04 + Math.random() * 0.085,
        wobble: Math.random() * Math.PI * 2
      }));
    }

    _buildMistBands(count) {
      return Array.from({ length: count }, (_, i) => ({
        x: Math.random(),
        y: 0.28 + (i / count) * 0.56,
        w: 0.45 + Math.random() * 0.45,
        h: 0.14 + Math.random() * 0.14,
        speed: (0.008 + Math.random() * 0.016) * (i % 2 === 0 ? 1 : -1),
        alpha: 0.06 + Math.random() * 0.09
      }));
    }

    _buildMotes(count) {
      return Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.006,
        vy: -0.003 - Math.random() * 0.006,
        alpha: 0.16 + Math.random() * 0.38,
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
          if (this.camTarget.zoom < 1.15) {
            this.camTarget = {
              x: 0.5 + (clue.hotspot.x - 0.5) * 0.2,
              y: 0.5 + (clue.hotspot.y - 0.5) * 0.2,
              zoom: 1.05
            };
          }
        });
        btn.addEventListener('mouseleave', () => {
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
      const px = (this.pointer.x - 0.5) * -16;
      const py = (this.pointer.y - 0.5) * -9;
      return {
        x: (nx - this.cam.x) * w * this.cam.zoom + w * 0.5 + px * 0.35,
        y: (ny - this.cam.y) * h * this.cam.zoom + h * 0.5 + py * 0.35
      };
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
      const ease = 1 - Math.exp(-5.0 * dt);
      this.cam.x += (this.camTarget.x - this.cam.x) * ease;
      this.cam.y += (this.camTarget.y - this.cam.y) * ease;
      this.cam.zoom += (this.camTarget.zoom - this.cam.zoom) * ease;

      const advance = (drops) => {
        drops.forEach((d) => {
          d.y += d.speed * dt;
          d.x -= d.speed * 0.16 * dt;
          if (d.y > 0.78) { d.y = -0.08; d.x = Math.random() * 1.15; }
          if (d.x < -0.1) d.x = 1.08;
        });
      };
      advance(this.rainFar);
      advance(this.rainMid);

      this.rivulets.forEach((r) => {
        r.y += r.speed * dt;
        if (r.y > 0.62) { r.y = 0.04; r.x = 0.08 + Math.random() * 0.84; }
      });

      this.mistBands.forEach((b) => {
        b.x += b.speed * dt;
        if (b.x > 1.25) b.x = -0.25;
        if (b.x < -0.25) b.x = 1.25;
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
      ctx.fillStyle = '#0c0a08';
      ctx.fillRect(0, 0, w, h);

      const px = (this.pointer.x - 0.5) * -16;
      const py = (this.pointer.y - 0.5) * -9;
      ctx.translate(w * 0.5 + px * 0.35, h * 0.5 + py * 0.35);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x * w, -this.cam.y * h);

      if (this.bgLoaded && this.bgImage) {
        // Painted Victorian noir backdrop with subtle overscan so parallax never shows edges
        const pad = 1.08;
        const scale = Math.max((w * pad) / this.bgImage.width, (h * pad) / this.bgImage.height);
        const iw = this.bgImage.width * scale;
        const ih = this.bgImage.height * scale;
        ctx.drawImage(this.bgImage, (w - iw) * 0.5, (h - ih) * 0.5, iw, ih);
        this._drawRain(ctx, w, h, this.rainFar, '#dfd4be', 0.32);
        this._drawMist(ctx, w, h, px * 0.45, 0.85);
        this._drawMotes(ctx, w, h);
        // Subtle warm atmospheric gaslamp breathing bloom
        const flick = 0.08 + 0.03 * Math.sin(this.elapsed * 3.8);
        const bloom = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.42, w * 0.55);
        bloom.addColorStop(0, `rgba(240, 186, 101, ${flick})`);
        bloom.addColorStop(1, 'rgba(12, 10, 8, 0.25)');
        ctx.fillStyle = bloom;
        ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4);
        ctx.restore();
        return;
      }

      this._drawSky(ctx, w, h);
      this._drawSkyline(ctx, w, h, px * 0.65);
      this._drawMist(ctx, w, h, px * 0.35);
      this._drawRain(ctx, w, h, this.rainFar, '#d9cbb3', 0.55);
      this._drawRain(ctx, w, h, this.rainMid, '#efe4d0', 0.85);
      this._drawArchitecture(ctx, w, h);
      this._drawRivulets(ctx, w, h);
      this._drawInterior(ctx, w, h);
      this._drawLightShafts(ctx, w, h);
      this._drawMist(ctx, w, h, px * 0.8, 0.55);
      this._drawMotes(ctx, w, h);

      ctx.restore();
    }

    _drawSky(ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.64);
      sky.addColorStop(0, '#100d0a');
      sky.addColorStop(0.5, '#1d1813');
      sky.addColorStop(0.85, '#2b241c');
      sky.addColorStop(1, '#3b3024');
      ctx.fillStyle = sky;
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 0.85);

      const haze = ctx.createRadialGradient(w * 0.5, h * 0.54, 30, w * 0.5, h * 0.54, w * 0.55);
      haze.addColorStop(0, 'rgba(217, 155, 67, 0.24)');
      haze.addColorStop(0.55, 'rgba(130, 105, 76, 0.12)');
      haze.addColorStop(1, 'rgba(12, 10, 8, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(-w * 0.2, 0, w * 1.4, h * 0.72);
    }

    _drawSkyline(ctx, w, h, parallax) {
      const baseY = h * 0.59;
      this.skyline.forEach((b) => {
        const bx = b.x * w + parallax * 0.4;
        const bw = b.w * w;
        const bh = b.h * h;
        const by = baseY - bh;

        ctx.fillStyle = '#15110d';
        ctx.fillRect(bx, by, bw, bh + 30);

        if (b.hasSpire) {
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.3, by);
          ctx.lineTo(bx + bw * 0.5, by - bh * 0.38);
          ctx.lineTo(bx + bw * 0.7, by);
          ctx.closePath();
          ctx.fill();
        }
        if (b.hasChimney) {
          ctx.fillRect(bx + bw * 0.16, by - 18, Math.max(6, bw * 0.14), 18);
        }

        b.litWins.forEach((lw) => {
          ctx.fillStyle = '#f0ba65';
          ctx.globalAlpha = lw.a;
          ctx.fillRect(bx + lw.rx * bw, by + lw.ry * bh, Math.max(3, bw * 0.11), 5);
        });
        ctx.globalAlpha = 1;
      });
    }

    _drawMist(ctx, w, h, parallax = 0, opacityMult = 1) {
      ctx.save();
      this.mistBands.forEach((b) => {
        const cx = b.x * w + parallax;
        const cy = b.y * h;
        const rx = b.w * w * 0.55;
        const ry = b.h * h * 0.65;
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
        grad.addColorStop(0, `rgba(207, 198, 181, ${b.alpha * opacityMult})`);
        grad.addColorStop(1, 'rgba(207, 198, 181, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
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
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - d.len * h * 0.16, y1 + d.len * h);
        ctx.stroke();
      });
      ctx.restore();
    }

    _drawRivulets(ctx, w, h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 214, 182, 0.24)';
      ctx.lineWidth = 1.4;
      this.rivulets.forEach((r) => {
        const x = r.x * w;
        const y = r.y * h;
        const len = r.len * h;
        const sway = Math.sin(this.elapsed * 1.1 + r.wobble) * 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + sway, y + len * 0.5, x - sway * 0.4, y + len);
        ctx.stroke();
        ctx.fillStyle = 'rgba(245, 226, 186, 0.55)';
        ctx.beginPath();
        ctx.arc(x - sway * 0.4, y + len, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    _drawArchitecture(ctx, w, h) {
      // Dark wood ceiling beams
      ctx.fillStyle = '#0e0b08';
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, -h * 0.1);
      ctx.lineTo(w * 1.1, -h * 0.1);
      ctx.lineTo(w * 1.1, h * 0.14);
      ctx.lineTo(w * 0.88, h * 0.10);
      ctx.lineTo(w * 0.12, h * 0.10);
      ctx.lineTo(-w * 0.1, h * 0.14);
      ctx.closePath();
      ctx.fill();

      // Side sepia wainscoted walls
      ctx.fillStyle = '#14100c';
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, -h * 0.1);
      ctx.lineTo(w * 0.08, h * 0.1);
      ctx.lineTo(w * 0.08, h * 0.60);
      ctx.lineTo(-w * 0.1, h * 0.85);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w * 1.1, -h * 0.1);
      ctx.lineTo(w * 0.92, h * 0.1);
      ctx.lineTo(w * 0.92, h * 0.60);
      ctx.lineTo(w * 1.1, h * 0.85);
      ctx.closePath();
      ctx.fill();

      // Tall Victorian iron/brass window mullions
      ctx.strokeStyle = '#0d0a08';
      ctx.lineWidth = Math.max(9, w * 0.009);
      [0.08, 0.23, 0.41, 0.59, 0.77, 0.92].forEach((mx) => {
        ctx.beginPath();
        ctx.moveTo(w * mx, h * 0.09);
        ctx.lineTo(w * mx, h * 0.60);
        ctx.stroke();
      });
      // Subtle brass sheen along mullions
      ctx.strokeStyle = 'rgba(196, 154, 82, 0.22)';
      ctx.lineWidth = 1.4;
      [0.23, 0.41, 0.59, 0.77].forEach((mx) => {
        ctx.beginPath();
        ctx.moveTo(w * mx + 5, h * 0.10);
        ctx.lineTo(w * mx + 5, h * 0.59);
        ctx.stroke();
      });

      // Lower window sill
      ctx.fillStyle = '#18130e';
      ctx.fillRect(w * 0.07, h * 0.57, w * 0.86, h * 0.04);
      ctx.fillStyle = 'rgba(196, 154, 82, 0.28)';
      ctx.fillRect(w * 0.08, h * 0.57, w * 0.84, 2);

      // Aged cobblestone / dark oak floor
      const floorGrad = ctx.createLinearGradient(0, h * 0.59, 0, h * 1.05);
      floorGrad.addColorStop(0, '#18130e');
      floorGrad.addColorStop(0.55, '#110d0a');
      floorGrad.addColorStop(1, '#080605');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(-w * 0.15, h * 0.59, w * 1.3, h * 0.55);

      // Warm gaslamp reflection pool on floor
      const refAmber = ctx.createRadialGradient(w * 0.5, h * 0.72, 12, w * 0.5, h * 0.72, w * 0.26);
      refAmber.addColorStop(0, 'rgba(217, 155, 67, 0.22)');
      refAmber.addColorStop(1, 'rgba(217, 155, 67, 0)');
      ctx.fillStyle = refAmber;
      ctx.fillRect(w * 0.2, h * 0.59, w * 0.6, h * 0.42);

      // Floorboard perspective seams
      ctx.strokeStyle = 'rgba(196, 154, 82, 0.08)';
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
      // Corridor Door (left)
      ctx.fillStyle = 'rgba(28, 22, 16, 0.48)';
      ctx.fillRect(w * 0.095, h * 0.24, w * 0.105, h * 0.35);
      ctx.strokeStyle = 'rgba(196, 154, 82, 0.48)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.095, h * 0.24, w * 0.105, h * 0.35);

      // Console & Security Log Desk (x ~ 0.28)
      ctx.fillStyle = '#1b1510';
      ctx.fillRect(w * 0.248, h * 0.44, w * 0.072, h * 0.16);
      ctx.fillStyle = '#120e0a';
      ctx.fillRect(w * 0.252, h * 0.39, w * 0.064, h * 0.056);
      ctx.strokeStyle = '#c49a52';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(w * 0.252, h * 0.39, w * 0.064, h * 0.056);
      ctx.fillStyle = 'rgba(240, 186, 101, 0.65)';
      ctx.fillRect(w * 0.258, h * 0.402, w * 0.036, 3);
      ctx.fillStyle = '#b33939';
      ctx.fillRect(w * 0.258, h * 0.416, w * 0.022, 3);

      // Workstation Sill / Fingerprint Trace (x ~ 0.52)
      ctx.fillStyle = '#1f1812';
      ctx.fillRect(w * 0.502, h * 0.35, w * 0.036, h * 0.045);
      ctx.strokeStyle = '#c49a52';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.372, 9, 0, Math.PI * 2);
      ctx.stroke();

      // Credenza with warm amber decanter & janitor's note (x ~ 0.66)
      ctx.fillStyle = '#1e1711';
      ctx.fillRect(w * 0.60, h * 0.45, w * 0.125, h * 0.14);
      ctx.fillStyle = 'rgba(217, 155, 67, 0.22)';
      ctx.fillRect(w * 0.608, h * 0.38, w * 0.108, h * 0.068);
      ctx.fillStyle = '#e6d8bd';
      ctx.fillRect(w * 0.646, h * 0.445, 22, 10);

      // Service Alcove (offline recovery device)
      ctx.fillStyle = '#16110d';
      ctx.fillRect(w * 0.735, h * 0.42, w * 0.072, h * 0.18);
      ctx.fillStyle = '#241c15';
      ctx.fillRect(w * 0.742, h * 0.435, w * 0.058, h * 0.145);
      ctx.strokeStyle = 'rgba(196, 154, 82, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.742, h * 0.435, w * 0.058, h * 0.145);
      const pulse = 0.35 + 0.65 * Math.sin(this.elapsed * 3.2);
      ctx.fillStyle = `rgba(179, 57, 57, ${pulse})`;
      ctx.beginPath();
      ctx.arc(w * 0.768, h * 0.562, 4, 0, Math.PI * 2);
      ctx.fill();

      // East Oxygen Manifold (x ~ 0.87)
      ctx.fillStyle = '#1e1812';
      ctx.fillRect(w * 0.85, h * 0.30, w * 0.055, h * 0.125);
      ctx.strokeStyle = '#c49a52';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(w * 0.85, h * 0.30, w * 0.055, h * 0.125);
      ctx.strokeStyle = '#75624a';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.856, h * (0.325 + i * 0.018));
        ctx.lineTo(w * 0.898, h * (0.325 + i * 0.018));
        ctx.stroke();
      }
      ctx.fillStyle = '#b33939';
      ctx.fillRect(w * 0.888, h * 0.308, 7, 7);

      // Aged Victorian Rug + dropped specially made charm glint (x ~ 0.36, y ~ 0.77)
      ctx.save();
      ctx.fillStyle = '#241513';
      ctx.beginPath();
      ctx.moveTo(w * 0.30, h * 0.68);
      ctx.lineTo(w * 0.70, h * 0.68);
      ctx.lineTo(w * 0.77, h * 0.90);
      ctx.lineTo(w * 0.23, h * 0.90);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 154, 82, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#f0ba65';
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.77, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Study Desk + Sealed Dossier
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath();
      ctx.ellipse(w * 0.50, h * 0.74, w * 0.125, h * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(34, 26, 19, 0.82)';
      ctx.strokeStyle = 'rgba(196, 154, 82, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w * 0.395, h * 0.64);
      ctx.lineTo(w * 0.605, h * 0.64);
      ctx.lineTo(w * 0.628, h * 0.71);
      ctx.lineTo(w * 0.372, h * 0.71);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dfd2b8';
      ctx.fillRect(w * 0.482, h * 0.652, w * 0.036, h * 0.024);
      ctx.fillStyle = '#b33939';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.664, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Brass Gaslamp Pendant (center)
      const flicker = 0.86 + 0.14 * Math.sin(this.elapsed * 5.8);
      ctx.fillStyle = '#241c14';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.20, 34, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c49a52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.466, h * 0.20);
      ctx.lineTo(w * 0.534, h * 0.20);
      ctx.stroke();
      ctx.fillStyle = `rgba(240, 186, 101, ${flicker})`;
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.205, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2a2118';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.50, 0);
      ctx.lineTo(w * 0.50, h * 0.166);
      ctx.stroke();
    }

    _drawLightShafts(ctx, w, h) {
      ctx.save();
      const flicker = 0.88 + 0.12 * Math.sin(this.elapsed * 4.5);
      const warm = ctx.createLinearGradient(w * 0.5, h * 0.2, w * 0.5, h * 0.88);
      warm.addColorStop(0, `rgba(240, 186, 101, ${0.26 * flicker})`);
      warm.addColorStop(0.65, 'rgba(196, 154, 82, 0.08)');
      warm.addColorStop(1, 'rgba(196, 154, 82, 0)');
      ctx.fillStyle = warm;
      ctx.beginPath();
      ctx.moveTo(w * 0.468, h * 0.20);
      ctx.lineTo(w * 0.532, h * 0.20);
      ctx.lineTo(w * 0.72, h * 0.90);
      ctx.lineTo(w * 0.28, h * 0.90);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawMotes(ctx, w, h) {
      ctx.save();
      this.motes.forEach((m) => {
        const flicker = 0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase);
        ctx.fillStyle = `rgba(240, 214, 165, ${m.alpha * flicker})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  window.PenthouseScene = PenthouseScene;
})();
