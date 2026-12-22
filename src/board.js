/**
 * GLASS RAIN — Interactive Red-String Evidence Board
 * Drag nodes freely, drag from a pin (or click Link / click two cards)
 * to draw catenary red strings. Valid pairs unlock Deduction Nodes;
 * invalid pairs spark amber/red particles and cost credibility.
 */
(function () {
  class EvidenceBoard {
    constructor(opts) {
      this.stage = opts.stage;
      this.svg = opts.svg;
      this.fxCanvas = opts.fxCanvas;
      this.fxCtx = this.fxCanvas.getContext('2d');
      this.nodesLayer = opts.nodesLayer;
      this.feedbackEl = opts.feedbackEl;
      this.rules = opts.rules;
      this.onValidRule = opts.onValidRule;
      this.onInvalidLink = opts.onInvalidLink;

      this.nodes = []; // { id, kind, title, sub, x, y, el, isNew }
      this.links = []; // { a, b, type: 'deduction'|'corroborated' }
      this.selectedNodeId = null;
      this.draggingNode = null;
      this.linkingFromId = null;
      this.linkPointer = { x: 0, y: 0 };
      this.sparks = [];
      this.feedbackTimer = null;

      this._resizeFx();
      this._bindStageEvents();
      this._startFxLoop();
    }

    _resizeFx() {
      const rect = this.stage.getBoundingClientRect();
      this.fxCanvas.width = Math.max(1, Math.floor(rect.width));
      this.fxCanvas.height = Math.max(1, Math.floor(rect.height));
    }

    _bindStageEvents() {
      window.addEventListener('resize', () => {
        this._resizeFx();
        this.renderLines();
      });

      this.stage.addEventListener('pointermove', (e) => {
        const rect = this.stage.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        if (this.draggingNode) {
          const n = this.draggingNode;
          n.node.x = Math.max(8, Math.min(rect.width - 192, mx - n.ox));
          n.node.y = Math.max(12, Math.min(rect.height - 96, my - n.oy));
          n.node.el.style.left = `${n.node.x}px`;
          n.node.el.style.top = `${n.node.y}px`;
          this.renderLines();
        } else if (this.linkingFromId) {
          this.linkPointer.x = mx;
          this.linkPointer.y = my;
          this.renderLines();
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (this.draggingNode) {
          this.draggingNode = null;
        }
        if (this.linkingFromId) {
          const targetEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('.board-node');
          const targetId = targetEl?.dataset?.nodeId;
          if (targetId && targetId !== this.linkingFromId) {
            this.attemptLink(this.linkingFromId, targetId);
          }
          this.linkingFromId = null;
          this.renderLines();
        }
      });
    }

    sync(nodesData) {
      const existingIds = new Set(this.nodes.map((n) => n.id));
      nodesData.forEach((nd) => {
        if (!existingIds.has(nd.id)) {
          this._addNode(nd, Boolean(nd.isNew));
        }
      });
      this._resizeFx();
      this.renderLines();
    }

    reset() {
      this.nodes = [];
      this.links = [];
      this.selectedNodeId = null;
      this.linkingFromId = null;
      this.draggingNode = null;
      this.nodesLayer.innerHTML = '';
      this.svg.innerHTML = '';
    }

    autoLayout() {
      const rect = this.stage.getBoundingClientRect();
      const w = Math.max(760, rect.width || 1100);
      const h = Math.max(460, rect.height || 580);
      const groups = {
        clue: this.nodes.filter((n) => n.kind === 'clue'),
        deduction: this.nodes.filter((n) => n.kind === 'deduction'),
        timestamp: this.nodes.filter((n) => n.kind === 'timestamp'),
        suspect: this.nodes.filter((n) => n.kind === 'suspect')
      };

      const placeRow = (items, y) => {
        if (!items.length) return;
        const cardW = 184;
        const maxSpan = Math.max(0, w - 48 - cardW);
        const gap = items.length > 1 ? Math.min(220, maxSpan / (items.length - 1)) : 0;
        const rowW = gap * (items.length - 1) + cardW;
        const startX = (w - rowW) * 0.5;
        items.forEach((n, i) => {
          n.x = Math.max(16, Math.min(w - 200, startX + i * gap));
          n.y = Math.max(18, Math.min(h - 110, y));
          n.el.style.left = `${n.x}px`;
          n.el.style.top = `${n.y}px`;
        });
      };

      const topClues = groups.clue.slice(0, 4);
      const midClues = groups.clue.slice(4);
      placeRow(topClues, 34);
      placeRow(midClues, 168);
      placeRow(groups.deduction, 304);
      placeRow([...groups.timestamp, ...groups.suspect], Math.max(420, h - 122));
      this.renderLines();
    }

    _addNode(nd, animateSpawn) {
      const rect = this.stage.getBoundingClientRect();
      const maxX = Math.max(200, (rect.width || 1180) - 200);
      const maxY = Math.max(200, (rect.height || 580) - 112);

      const x = Math.max(16, Math.min(maxX, nd.x ?? 80 + Math.random() * 400));
      const y = Math.max(20, Math.min(maxY, nd.y ?? 60 + Math.random() * 260));

      const el = document.createElement('div');
      el.className = `board-node type-${nd.kind}${animateSpawn ? ' node-spawn' : ''}`;
      el.dataset.nodeId = nd.id;
      el.tabIndex = 0;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.innerHTML = `
        <span class="board-pin" title="Drag to draw red string"></span>
        <div class="board-node-kind">${nd.kind}</div>
        <div class="board-node-title">${nd.title}</div>
        <div class="board-node-sub">${nd.sub || ''}</div>
        <button type="button" class="board-node-link-btn">Connect String</button>
      `;

      const nodeObj = { id: nd.id, kind: nd.kind, title: nd.title, sub: nd.sub, x, y, el };
      this.nodes.push(nodeObj);
      this.nodesLayer.appendChild(el);

      const pin = el.querySelector('.board-pin');
      pin.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const r = this.stage.getBoundingClientRect();
        this.linkingFromId = nd.id;
        this.linkPointer.x = e.clientX - r.left;
        this.linkPointer.y = e.clientY - r.top;
        window.NoirAudio.click();
      });

      const linkBtn = el.querySelector('.board-node-link-btn');
      linkBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._handleSelectForLink(nd.id);
      });

      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.board-pin') || e.target.closest('.board-node-link-btn')) return;
        const r = this.stage.getBoundingClientRect();
        this.draggingNode = {
          node: nodeObj,
          ox: (e.clientX - r.left) - nodeObj.x,
          oy: (e.clientY - r.top) - nodeObj.y
        };
      });

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._handleSelectForLink(nd.id);
        }
      });
    }

    _handleSelectForLink(nodeId) {
      if (!this.selectedNodeId) {
        this.selectedNodeId = nodeId;
        this._refreshSelectionUI();
        this._showFeedback('Select a second card to stretch a red string…', '');
        window.NoirAudio.click();
        return;
      }
      if (this.selectedNodeId === nodeId) {
        this.selectedNodeId = null;
        this._refreshSelectionUI();
        return;
      }
      const from = this.selectedNodeId;
      this.selectedNodeId = null;
      this._refreshSelectionUI();
      this.attemptLink(from, nodeId);
    }

    _refreshSelectionUI() {
      this.nodes.forEach((n) => {
        n.el.classList.toggle('selected', n.id === this.selectedNodeId);
        const btn = n.el.querySelector('.board-node-link-btn');
        if (btn) btn.textContent = n.id === this.selectedNodeId ? 'Cancel Link' : 'Connect String';
      });
    }

    _pinCoords(node) {
      return { x: node.x + 92, y: node.y + 2 };
    }

    attemptLink(idA, idB) {
      const already = this.links.some((l) => (l.a === idA && l.b === idB) || (l.a === idB && l.b === idA));
      if (already) {
        this._showFeedback('Those two cards are already linked.', '');
        return;
      }

      const rule = this.rules.find((r) =>
        (r.pair[0] === idA && r.pair[1] === idB) || (r.pair[0] === idB && r.pair[1] === idA)
      );

      const nA = this.nodes.find((n) => n.id === idA);
      const nB = this.nodes.find((n) => n.id === idB);
      if (!nA || !nB) return;

      const pA = this._pinCoords(nA);
      const pB = this._pinCoords(nB);
      const midX = (pA.x + pB.x) * 0.5;
      const midY = (pA.y + pB.y) * 0.5;

      if (rule) {
        this.links.push({ a: idA, b: idB, type: rule.unlocks ? 'deduction' : 'corroborated' });
        this._spawnSparks(midX, midY, rule.unlocks ? '#3be8a0' : '#ff3b5c', rule.unlocks ? 24 : 14);
        window.NoirAudio.linkValid();
        this._showFeedback(rule.message, 'good');

        if (rule.unlocks && !this.nodes.some((n) => n.id === rule.unlocks.id)) {
          const r = this.stage.getBoundingClientRect();
          const dx = Math.max(16, Math.min((r.width || 1180) - 200, midX - 92));
          const dy = Math.max(20, Math.min((r.height || 580) - 120, midY + 18));
          this._addNode({
            id: rule.unlocks.id,
            kind: 'deduction',
            title: rule.unlocks.title,
            sub: rule.unlocks.sub,
            x: dx,
            y: dy
          }, true);
        }
        this.renderLines();
        if (this.onValidRule) this.onValidRule(rule);
      } else {
        this._spawnSparks(midX, midY, '#f5a64b', 18);
        window.NoirAudio.linkInvalid();
        this._showFeedback('No clear link — spark rejected (-5 Credibility).', 'bad');
        nA.el.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 240 });
        nB.el.animate([{ transform: 'translateX(6px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 240 });
        if (this.onInvalidLink) this.onInvalidLink(idA, idB);
      }
    }

    _showFeedback(text, tone) {
      this.feedbackEl.textContent = text;
      this.feedbackEl.className = `board-feedback show ${tone}`;
      if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
      this.feedbackTimer = setTimeout(() => {
        this.feedbackEl.classList.remove('show');
      }, 3600);
    }

    _spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 190;
        this.sparks.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color
        });
      }
    }

    _startFxLoop() {
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const ctx = this.fxCtx;
        ctx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);

        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 260 * dt;
          s.life -= dt;
          if (s.life <= 0) {
            this.sparks.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    renderLines() {
      const rect = this.stage.getBoundingClientRect();
      this.svg.setAttribute('viewBox', `0 0 ${Math.max(1, rect.width)} ${Math.max(1, rect.height)}`);
      let html = `
        <defs>
          <filter id="redGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>`;

      this.links.forEach((l) => {
        const nA = this.nodes.find((n) => n.id === l.a);
        const nB = this.nodes.find((n) => n.id === l.b);
        if (!nA || !nB) return;
        const p1 = this._pinCoords(nA);
        const p2 = this._pinCoords(nB);
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const sag = Math.min(36, dist * 0.08);
        const cx = (p1.x + p2.x) * 0.5;
        const cy = (p1.y + p2.y) * 0.5 + sag;
        const stroke = l.type === 'deduction' ? '#ff3b5c' : '#f5a64b';
        html += `<path d="M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}" stroke="${stroke}" stroke-width="${l.type === 'deduction' ? 3 : 2}" fill="none" stroke-opacity="0.9" filter="url(#redGlow)"/>`;
      });

      if (this.linkingFromId) {
        const src = this.nodes.find((n) => n.id === this.linkingFromId);
        if (src) {
          const p1 = this._pinCoords(src);
          const p2 = this.linkPointer;
          html += `<path d="M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}" stroke="#ff3b5c" stroke-width="2.2" stroke-dasharray="6 5" fill="none"/>`;
        }
      }

      this.svg.innerHTML = html;
    }
  }

  window.EvidenceBoard = EvidenceBoard;
})();
