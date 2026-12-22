/**
 * GUESS WHO? — Main Game Controller & State Machine
 * Coordinates Scene, Evidence Board, Interrogations, Case File,
 * Credibility meter, Endings, Scorecard, Keyboard Shortcuts & Demo Menu.
 */
(function () {
  const DATA = window.CASE_DATA;
  const AUDIO = window.NoirAudio;

  const $ = (id) => document.getElementById(id);

  const state = {
    started: false,
    view: 'title', // title | scene | board | interrogate | accuse | ending
    act: 1,
    foundClues: [],
    deductions: [], // unlocked deduction node objects' ids
    deductionNotes: [], // { id, title, sub }
    cracked: [], // statement ids whose contradiction was broken
    timelineLog: [], // { time, text }
    credibility: DATA.meta.startingCredibility,
    hintsUsed: 0,
    elapsedSeconds: 0,
    timerId: null,

    // Interrogation state
    activeSuspectId: DATA.suspects[0].id,
    activeStatementId: DATA.suspects[0].statements[0].id,
    selectedPresentClueId: null,
    dialogueQueue: [],
    dialogueIndex: 0,
    typewriterTimer: null,
    fullLine: '',
    typingDone: true,
    suspectMoodOverride: {}, // suspectId -> mood

    // Accusation state
    accuseSuspectId: null,
    accuseMethodId: null,
    accuseProofId: null,

    // Drawer
    drawerOpen: false,
    drawerTab: 'clues',

    // Ending
    endingTriggered: false
  };

  let scene = null;
  let board = null;
  let toastTimer = null;

  /* ---------------- Initialization ---------------- */
  function init() {
    scene = new window.PenthouseScene(
      $('scene-canvas'),
      $('hotspot-layer'),
      DATA.clues,
      openClueInspect
    );
    scene.setHotspotsVisible(false);

    board = new window.EvidenceBoard({
      stage: $('board-stage'),
      svg: $('board-lines'),
      fxCanvas: $('board-fx'),
      nodesLayer: $('board-nodes'),
      feedbackEl: $('board-feedback'),
      rules: DATA.boardRules,
      onValidRule: handleValidBoardRule,
      onInvalidLink: handleInvalidBoardLink
    });

    bindUI();
    updateHUD();
  }

  function bindUI() {
    $('btn-start').addEventListener('click', () => startGame(false));
    $('btn-start-muted').addEventListener('click', () => startGame(true));

    // Top Act Tabs
    document.querySelectorAll('.act-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        AUDIO.click();
        switchView(btn.dataset.view);
      });
    });

    $('btn-hint').addEventListener('click', triggerHint);
    $('btn-casefile').addEventListener('click', toggleCaseFile);
    $('btn-close-casefile').addEventListener('click', () => toggleCaseFile(false));
    $('btn-mute').addEventListener('click', toggleMute);
    $('btn-reset').addEventListener('click', resetGame);

    // Scene inspect modal
    $('btn-close-inspect').addEventListener('click', closeClueInspect);
    $('btn-inspect-done').addEventListener('click', closeClueInspect);
    $('btn-scene-next').addEventListener('click', () => {
      AUDIO.click();
      switchView('board');
    });

    // Evidence board actions
    $('btn-board-autolayout').addEventListener('click', () => {
      AUDIO.click();
      board.autoLayout();
    });
    $('btn-board-to-suspects').addEventListener('click', () => {
      AUDIO.click();
      switchView('interrogate');
    });

    // Interrogation dialogue advance
    $('dialogue-box').addEventListener('click', advanceDialogue);
    $('btn-dialogue-next').addEventListener('click', (e) => {
      e.stopPropagation();
      advanceDialogue();
    });
    $('btn-present-evidence').addEventListener('click', presentSelectedEvidence);
    $('btn-to-accuse-from-int').addEventListener('click', () => {
      AUDIO.click();
      switchView('accuse');
    });

    // Accusation actions
    $('btn-submit-accusation').addEventListener('click', resolveAccusation);
    $('btn-cold-case').addEventListener('click', () => showEnding('cold', 'manual_cold'));

    // Ending actions
    $('btn-replay').addEventListener('click', resetGame);
    $('btn-ending-inspect').addEventListener('click', () => toggleCaseFile(true));

    // Drawer tabs
    document.querySelectorAll('.drawer-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        AUDIO.click();
        state.drawerTab = tab.dataset.dtab;
        document.querySelectorAll('.drawer-tab').forEach((t) => t.classList.toggle('active', t === tab));
        renderDrawer();
      });
    });

    // Demo / Judges Corner Menu
    $('btn-demo-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      $('demo-menu').classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.demo-corner')) {
        $('demo-menu').classList.add('hidden');
      }
    });
    document.querySelectorAll('#demo-menu button').forEach((b) => {
      b.addEventListener('click', () => {
        runDemoAction(b.dataset.demo);
        $('demo-menu').classList.add('hidden');
      });
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (!state.started) {
        if (e.key === 'Enter' || e.key === ' ') startGame(false);
        return;
      }
      if (e.key === 'Escape') {
        if (!$('inspect-modal').classList.contains('hidden')) closeClueInspect();
        else if (state.drawerOpen) toggleCaseFile(false);
        $('demo-menu').classList.add('hidden');
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        toggleCaseFile();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        toggleMute();
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        triggerHint();
        return;
      }
      if (e.key === '1') switchView('scene');
      if (e.key === '2') switchView('board');
      if (e.key === '3') switchView('interrogate');
      if (e.key === '4') switchView('accuse');
      if ((e.key === ' ' || e.key === 'Enter') && state.view === 'interrogate') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          advanceDialogue();
        }
      }
    });
  }

  /* ---------------- Game Lifecycle ---------------- */
  function startGame(startMuted) {
    AUDIO.init(startMuted);
    AUDIO.unlock();
    updateMuteIcons();
    AUDIO.discover();

    state.started = true;
    state.endingTriggered = false;
    $('title-screen').classList.add('hidden');
    $('hud').classList.remove('hidden');

    addTimeline('23:15', 'Alarm triggered inside locked Penthouse 88. Investigation opened.');
    startTimer();
    syncBoardNodes();
    switchView('scene');
    showActBanner('ACT I', 'CLUE SWEEP');
  }

  function resetGame() {
    AUDIO.click();
    stopTimer();
    if (state.typewriterTimer) clearInterval(state.typewriterTimer);

    state.foundClues = [];
    state.deductions = [];
    state.deductionNotes = [];
    state.cracked = [];
    state.timelineLog = [];
    state.credibility = DATA.meta.startingCredibility;
    state.hintsUsed = 0;
    state.elapsedSeconds = 0;
    state.activeSuspectId = DATA.suspects[0].id;
    state.activeStatementId = DATA.suspects[0].statements[0].id;
    state.selectedPresentClueId = null;
    state.suspectMoodOverride = {};
    state.accuseSuspectId = null;
    state.accuseMethodId = null;
    state.accuseProofId = null;
    state.endingTriggered = false;

    board.reset();
    scene.setFoundClues([]);
    scene.resetCamera();
    toggleCaseFile(false);
    $('inspect-modal').classList.add('hidden');
    $('ending-overlay').classList.add('hidden');

    addTimeline('23:15', 'Case reopened. Penthouse 88 sealed for fresh sweep.');
    syncBoardNodes();
    startTimer();
    updateHUD();
    switchView('scene');
    showActBanner('ACT I', 'CLUE SWEEP');
  }

  function startTimer() {
    stopTimer();
    state.timerId = setInterval(() => {
      if (state.endingTriggered) return;
      state.elapsedSeconds += 1;
      const m = String(Math.floor(state.elapsedSeconds / 60)).padStart(2, '0');
      const s = String(state.elapsedSeconds % 60).padStart(2, '0');
      $('timer-chip').textContent = `${m}:${s}`;
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  /* ---------------- View Switching ---------------- */
  function switchView(view) {
    if (state.endingTriggered && view !== 'ending') return;
    state.view = view;

    const showScene = view === 'scene';
    scene.setHotspotsVisible(showScene);
    $('scene-prompt').classList.toggle('hidden', !showScene);
    if (!showScene) {
      $('inspect-modal').classList.add('hidden');
      scene.resetCamera();
    }

    $('board-overlay').classList.toggle('hidden', view !== 'board');
    $('interrogate-overlay').classList.toggle('hidden', view !== 'interrogate');
    $('accuse-overlay').classList.toggle('hidden', view !== 'accuse');
    $('ending-overlay').classList.toggle('hidden', view !== 'ending');

    document.querySelectorAll('.act-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.view === view);
    });

    if (view === 'board') {
      state.act = Math.max(state.act, 2);
      syncBoardNodes();
      requestAnimationFrame(() => {
        board._resizeFx();
        board.renderLines();
      });
    } else if (view === 'interrogate') {
      state.act = Math.max(state.act, 2);
      renderInterrogation();
    } else if (view === 'accuse') {
      state.act = 3;
      renderAccusation();
      showActBanner('ACT III', 'FINAL ACCUSATION');
    }
    updateScenePrompt();
  }

  /* ---------------- Clue Inspection (Act I) ---------------- */
  function openClueInspect(clueId) {
    const clue = DATA.clues.find((c) => c.id === clueId);
    if (!clue) return;

    const isNew = !state.foundClues.includes(clueId);
    if (isNew) {
      state.foundClues.push(clueId);
      scene.setFoundClues(state.foundClues);
      addTimeline(clue.time, `Recovered: ${clue.title} (${clue.location})`);
      AUDIO.discover();
      syncBoardNodes(clueId);
    } else {
      AUDIO.click();
    }

    scene.focusClue(clueId);
    $('inspect-tag').textContent = isNew ? 'EVIDENCE RECOVERED' : 'EVIDENCE REVIEW';
    $('inspect-title').textContent = clue.title;
    $('inspect-meta').textContent = `${clue.location} · ${clue.time}`;
    $('inspect-summary').textContent = clue.summary;
    $('inspect-detail').innerText = clue.detail;
    $('inspect-visual').innerHTML = window.Portraits.clueAsset(clue.id, clue.icon);
    $('inspect-status').textContent = isNew
      ? `Added to Case File & Evidence Board (${state.foundClues.length}/${DATA.clues.length})`
      : 'Already logged in your Case File';

    $('inspect-modal').classList.remove('hidden');
    updateHUD();
    updateScenePrompt();
    if (state.drawerOpen) renderDrawer();
  }

  function closeClueInspect() {
    AUDIO.click();
    $('inspect-modal').classList.add('hidden');
    scene.resetCamera();
    if (state.foundClues.length === DATA.clues.length && state.act === 1) {
      state.act = 2;
      showToast('All 8 clues recovered! Open the Evidence Board (II) or Interrogate Suspects.');
    }
  }

  function updateScenePrompt() {
    const count = state.foundClues.length;
    const total = DATA.clues.length;
    const btnNext = $('btn-scene-next');
    const txt = $('scene-prompt-text');

    if (count === 0) {
      txt.textContent = 'Inspect glowing hotspots around the penthouse lounge to recover wiped evidence.';
      btnNext.classList.add('hidden');
    } else if (count < 4) {
      txt.textContent = `Recovered ${count}/${total} clues. Keep sweeping — check the balcony door, console, rug edge, and service lift.`;
      btnNext.classList.add('hidden');
    } else if (count < total) {
      txt.textContent = `${count}/${total} clues logged! You can begin linking them on the Evidence Board anytime.`;
      btnNext.classList.remove('hidden');
    } else {
      txt.textContent = `Complete sweep (${total}/${total} clues)! Connect red strings on the Evidence Board to uncover the twist.`;
      btnNext.classList.remove('hidden');
    }
  }

  /* ---------------- Evidence Board Sync ---------------- */
  function syncBoardNodes(newlyAddedClueId = null) {
    const nodes = [];
    DATA.boardAnchors.forEach((a) => {
      nodes.push({ id: a.id, kind: a.kind, title: a.title, sub: a.sub, x: a.boardPos.x, y: a.boardPos.y });
    });
    state.foundClues.forEach((cid) => {
      const c = DATA.clues.find((x) => x.id === cid);
      if (c) {
        nodes.push({
          id: c.id,
          kind: 'clue',
          title: c.shortTitle || c.title,
          sub: c.boardSub,
          x: c.boardPos.x,
          y: c.boardPos.y,
          isNew: cid === newlyAddedClueId
        });
      }
    });
    state.deductionNotes.forEach((dn) => {
      nodes.push({ id: dn.id, kind: 'deduction', title: dn.title, sub: dn.sub, isNew: true });
    });
    board.sync(nodes);
  }

  function handleValidBoardRule(rule) {
    if (rule.unlocks && !state.deductions.includes(rule.unlocks.id)) {
      state.deductions.push(rule.unlocks.id);
      state.deductionNotes.push({
        id: rule.unlocks.id,
        title: rule.unlocks.title,
        sub: rule.unlocks.sub
      });
      addTimeline('SYNTH', `${rule.unlocks.title} — ${rule.unlocks.sub}`);
      flashScreen('cyan');
      showStamp('DEDUCTION!', rule.unlocks.title.replace('DEDUCTION: ', '').toUpperCase(), true);
      updateHUD();
      if (state.drawerOpen) renderDrawer();
    }
  }

  function handleInvalidBoardLink() {
    changeCredibility(-DATA.meta.invalidLinkPenalty, 'Invalid Evidence Link');
  }

  /* ---------------- Interrogation & Contradictions ---------------- */
  function getSuspect(id) {
    return DATA.suspects.find((s) => s.id === id) || DATA.suspects[0];
  }

  function renderInterrogation() {
    // Left rail
    const rail = $('suspect-rail');
    rail.innerHTML = '';
    DATA.suspects.forEach((s) => {
      const brokenCount = s.statements.filter((st) => st.contradiction && state.cracked.includes(st.id)).length;
      const totalContradictions = s.statements.filter((st) => st.contradiction).length;
      const mood = state.suspectMoodOverride[s.id] || s.moodDefault;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `suspect-card${s.id === state.activeSuspectId ? ' active' : ''}`;
      card.innerHTML = `
        <div class="suspect-thumb">${window.Portraits.renderAsset(s.id, mood)}</div>
        <div>
          <div class="suspect-card-name">${s.name}</div>
          <div class="suspect-card-role">${s.shortAlibi}</div>
          <div class="suspect-card-state${brokenCount > 0 ? ' broken' : ''}">
            ${brokenCount >= totalContradictions && totalContradictions > 0 ? 'Alibi Shattered' : `${brokenCount}/${totalContradictions} cracked`}
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        AUDIO.click();
        state.activeSuspectId = s.id;
        state.activeStatementId = s.statements[0].id;
        state.selectedPresentClueId = null;
        renderInterrogation();
      });
      rail.appendChild(card);
    });

    const suspect = getSuspect(state.activeSuspectId);
    const statement = suspect.statements.find((st) => st.id === state.activeStatementId) || suspect.statements[0];
    const isCracked = state.cracked.includes(statement.id);
    const activeMood = isCracked && statement.contradiction
      ? statement.contradiction.resultMood
      : (state.suspectMoodOverride[suspect.id] || statement.mood || suspect.moodDefault);

    // Portrait + mood backdrop
    $('portrait-frame').innerHTML = window.Portraits.renderAsset(suspect.id, activeMood);
    $('portrait-backdrop').className = `portrait-backdrop mood-${activeMood}`;
    $('portrait-mood-chip').textContent = activeMood.toUpperCase();

    $('suspect-role').textContent = suspect.role;
    $('suspect-name').textContent = suspect.name;

    // Badges
    const badges = $('suspect-status-badges');
    badges.innerHTML = '';
    suspect.statements.forEach((st) => {
      if (state.cracked.includes(st.id)) {
        const span = document.createElement('span');
        span.className = 'status-badge';
        span.textContent = `✓ ${st.label}`;
        badges.appendChild(span);
      }
    });

    // Statement Tabs
    const strip = $('statement-strip');
    strip.innerHTML = '';
    suspect.statements.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const cracked = state.cracked.includes(st.id);
      btn.className = `statement-tab${st.id === statement.id ? ' active' : ''}${cracked ? ' cracked' : ''}`;
      btn.textContent = `${cracked ? '✓ ' : ''}${st.label}`;
      btn.addEventListener('click', () => {
        AUDIO.click();
        state.activeStatementId = st.id;
        renderInterrogation();
      });
      strip.appendChild(btn);
    });

    // Queue dialogue lines
    const lines = isCracked && statement.contradiction
      ? statement.contradiction.lines
      : statement.lines;
    startDialogueQueue(statement.speaker, lines);

    // Present Evidence strip
    renderEvidenceStrip();
  }

  function renderEvidenceStrip() {
    const strip = $('evidence-strip');
    strip.innerHTML = '';

    const items = [];
    state.foundClues.forEach((cid) => {
      const c = DATA.clues.find((x) => x.id === cid);
      if (c) items.push({ id: c.id, label: c.shortTitle || c.title, isDeduction: false });
    });
    state.deductionNotes.forEach((dn) => {
      items.push({ id: dn.id, label: dn.title.replace('DEDUCTION: ', '★ '), isDeduction: true });
    });

    if (!items.length) {
      strip.innerHTML = `<span style="font-size:12px;color:#6b7d98;">No clues yet — sweep the lounge (Act I) first.</span>`;
      $('btn-present-evidence').disabled = true;
      return;
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `clue-chip${item.isDeduction ? ' is-deduction' : ''}${state.selectedPresentClueId === item.id ? ' selected' : ''}`;
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        AUDIO.click();
        state.selectedPresentClueId = state.selectedPresentClueId === item.id ? null : item.id;
        renderEvidenceStrip();
      });
      strip.appendChild(btn);
    });

    $('btn-present-evidence').disabled = !state.selectedPresentClueId;
    $('present-tip').textContent = state.selectedPresentClueId
      ? 'Ready — click Present to challenge this statement!'
      : 'Select a clue from your Case File';
  }

  function startDialogueQueue(speaker, lines) {
    if (state.typewriterTimer) clearInterval(state.typewriterTimer);
    $('dialogue-speaker').textContent = speaker;
    state.dialogueQueue = lines.slice();
    state.dialogueIndex = 0;
    typeLine(state.dialogueQueue[0] || '');
  }

  function typeLine(text) {
    if (state.typewriterTimer) clearInterval(state.typewriterTimer);
    state.fullLine = text;
    state.typingDone = false;
    const el = $('dialogue-text');
    el.textContent = '';
    let i = 0;

    $('btn-dialogue-next').classList.add('hidden');
    $('dialogue-hint').textContent = 'Click or press Space to skip';

    state.typewriterTimer = setInterval(() => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i % 2 === 0 && text[i - 1] !== ' ') AUDIO.typeTick();
      if (i >= text.length) {
        clearInterval(state.typewriterTimer);
        state.typewriterTimer = null;
        finishTyping();
      }
    }, 18);
  }

  function finishTyping() {
    state.typingDone = true;
    $('dialogue-text').textContent = state.fullLine;
    const hasMore = state.dialogueIndex < state.dialogueQueue.length - 1;
    $('btn-dialogue-next').classList.toggle('hidden', !hasMore);
    $('dialogue-hint').textContent = hasMore
      ? `Line ${state.dialogueIndex + 1}/${state.dialogueQueue.length} · Click to continue`
      : `Line ${state.dialogueIndex + 1}/${state.dialogueQueue.length} · End of testimony`;
  }

  function advanceDialogue() {
    if (!state.typingDone) {
      if (state.typewriterTimer) clearInterval(state.typewriterTimer);
      state.typewriterTimer = null;
      finishTyping();
      return;
    }
    if (state.dialogueIndex < state.dialogueQueue.length - 1) {
      AUDIO.click();
      state.dialogueIndex += 1;
      typeLine(state.dialogueQueue[state.dialogueIndex]);
    }
  }

  function presentSelectedEvidence() {
    const clueId = state.selectedPresentClueId;
    if (!clueId) return;

    const suspect = getSuspect(state.activeSuspectId);
    const statement = suspect.statements.find((st) => st.id === state.activeStatementId);
    if (!statement) return;

    if (state.cracked.includes(statement.id)) {
      showToast('You already shattered this statement. Switch to another topic or suspect.');
      return;
    }

    const match = statement.contradiction && statement.contradiction.clueIds.includes(clueId);
    if (match) {
      state.cracked.push(statement.id);
      state.suspectMoodOverride[suspect.id] = statement.contradiction.resultMood;
      addTimeline('BREAK', statement.contradiction.unlockNote);
      AUDIO.contradiction();
      shakeScreen();
      flashScreen('crimson');
      showStamp(
        statement.contradiction.stampText || 'CONTRADICTION!',
        statement.contradiction.stampSub || 'ALIBI SHATTERED',
        false
      );
      state.selectedPresentClueId = null;
      updateHUD();
      setTimeout(() => renderInterrogation(), 180);
    } else {
      AUDIO.linkInvalid();
      shakeScreen();
      changeCredibility(-DATA.meta.wrongPresentPenalty, 'Weak Objection');
      showToast(`"${suspect.name}" shrugs that off. No direct contradiction on "${statement.label}" (-${DATA.meta.wrongPresentPenalty} Cred).`);
    }
  }

  /* ---------------- Act III: Final Accusation ---------------- */
  function renderAccusation() {
    const suspectWrap = $('accuse-suspects');
    suspectWrap.innerHTML = '';
    const allSuspects = [...DATA.suspects, ...(DATA.accuseExtraSuspects || [])];
    allSuspects.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-card${state.accuseSuspectId === s.id ? ' selected' : ''}`;
      btn.innerHTML = `<div class="choice-title">${s.name}</div><div class="choice-desc">${s.role}</div>`;
      btn.addEventListener('click', () => {
        AUDIO.click();
        state.accuseSuspectId = s.id;
        renderAccusation();
      });
      suspectWrap.appendChild(btn);
    });

    const methodWrap = $('accuse-methods');
    methodWrap.innerHTML = '';
    DATA.accuseMethods.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-card${state.accuseMethodId === m.id ? ' selected' : ''}`;
      btn.innerHTML = `<div class="choice-title">${m.title}</div><div class="choice-desc">${m.desc}</div>`;
      btn.addEventListener('click', () => {
        AUDIO.click();
        state.accuseMethodId = m.id;
        renderAccusation();
      });
      methodWrap.appendChild(btn);
    });

    const proofWrap = $('accuse-proofs');
    proofWrap.innerHTML = '';
    const proofPool = [
      ...state.deductionNotes.map((d) => ({ id: d.id, title: d.title.replace('DEDUCTION: ', '★ '), desc: d.sub })),
      ...state.foundClues.map((cid) => {
        const c = DATA.clues.find((x) => x.id === cid);
        return { id: c.id, title: c.shortTitle || c.title, desc: c.boardSub };
      })
    ];
    if (!proofPool.length) {
      proofWrap.innerHTML = `<div style="font-size:12px;color:#7486a1;padding:12px;">Recover clues in Act I to cite decisive proof.</div>`;
    } else {
      proofPool.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `choice-card${state.accuseProofId === p.id ? ' selected' : ''}`;
        btn.innerHTML = `<div class="choice-title">${p.title}</div><div class="choice-desc">${p.desc}</div>`;
        btn.addEventListener('click', () => {
          AUDIO.click();
          state.accuseProofId = p.id;
          renderAccusation();
        });
        proofWrap.appendChild(btn);
      });
    }

    const ready = Boolean(state.accuseSuspectId && state.accuseMethodId && state.accuseProofId);
    $('btn-submit-accusation').disabled = !ready;
    $('accuse-warning').textContent = ready
      ? 'Warrant armed — this verdict locks your ending.'
      : 'Select a suspect, method, and proof to issue your warrant.';
  }

  function resolveAccusation() {
    const rightSuspect = state.accuseSuspectId === 'detective';
    const methodObj = DATA.accuseMethods.find((m) => m.id === state.accuseMethodId);
    const rightMethod = Boolean(methodObj && methodObj.correct);
    const strongProof = ['ded_mirror_truth', 'ded_staged_timeline', 'special_charm', 'recovery_device', 'mother_dossier'].includes(state.accuseProofId);

    if (rightSuspect && rightMethod && strongProof) {
      showEnding('true', 'verdict');
    } else if (!rightSuspect) {
      showEnding('frame', 'wrong_suspect');
    } else {
      showEnding('cold', 'insufficient_proof');
    }
  }

  /* ---------------- Ending & Somber Epilogue Scorecard ---------------- */
  function showEnding(endingKey, reason = '') {
    state.endingTriggered = true;
    stopTimer();
    const end = DATA.endings[endingKey] || DATA.endings.cold;

    AUDIO.ending(endingKey);
    const card = $('ending-card');
    card.className = `ending-card ${end.kind}`;
    $('ending-type').textContent = end.badge;
    $('ending-title').textContent = end.title;
    $('ending-text').textContent = end.text;
    const epEl = $('ending-epilogue-note');
    if (end.epilogue) {
      epEl.textContent = end.epilogue;
      epEl.classList.remove('hidden');
    } else {
      epEl.classList.add('hidden');
    }
    $('ending-twist-box').textContent = end.twist;
    $('ending-portrait').innerHTML = window.Portraits.renderAsset(end.suspectId, end.mood);

    // Compute Rank
    let rank = 'C';
    if (endingKey === 'true') {
      const score = state.credibility + state.deductions.length * 10 + state.cracked.length * 10 - state.hintsUsed * 6;
      rank = score >= 145 ? 'S' : score >= 120 ? 'A' : 'B';
    } else if (endingKey === 'frame') {
      rank = 'D';
    } else {
      rank = reason === 'credibility_zero' ? 'F' : 'C';
    }
    $('ending-rank').textContent = rank;

    const totalContras = getTotalContradictions();
    const missedContras = Math.max(0, totalContras - state.cracked.length);
    const mins = Math.floor(state.elapsedSeconds / 60);
    const secs = String(state.elapsedSeconds % 60).padStart(2, '0');
    $('scorecard-grid').innerHTML = `
      <div class="score-tile"><div class="score-tile-val">${state.credibility}</div><div class="score-tile-lbl">Credibility</div></div>
      <div class="score-tile"><div class="score-tile-val">${state.foundClues.length}/${DATA.clues.length}</div><div class="score-tile-lbl">Clues</div></div>
      <div class="score-tile"><div class="score-tile-val">${state.deductions.length}/${getTotalDeductions()}</div><div class="score-tile-lbl">Deductions</div></div>
      <div class="score-tile"><div class="score-tile-val">${state.cracked.length}/${totalContras}</div><div class="score-tile-lbl">Broken</div></div>
      <div class="score-tile"><div class="score-tile-val">${missedContras}</div><div class="score-tile-lbl">Missed</div></div>
      <div class="score-tile"><div class="score-tile-val">${mins}:${secs}</div><div class="score-tile-lbl">Time</div></div>
    `;

    switchView('ending');
  }

  /* ---------------- HUD, Credibility, Hints, Drawer ---------------- */
  function changeCredibility(delta, reason) {
    state.credibility = Math.max(0, Math.min(100, state.credibility + delta));
    updateHUD();
    if (state.credibility <= 0 && !state.endingTriggered) {
      showToast(`Credibility exhausted (${reason}). Forced Cold Case resolution!`);
      setTimeout(() => showEnding('cold', 'credibility_zero'), 900);
    }
  }

  function getTotalDeductions() {
    return new Set(DATA.boardRules.filter((r) => r.unlocks).map((r) => r.unlocks.id)).size;
  }

  function getTotalContradictions() {
    return DATA.suspects.reduce(
      (sum, s) => sum + s.statements.filter((st) => st.contradiction).length,
      0
    );
  }

  function updateHUD() {
    $('clue-count-badge').textContent = `${state.foundClues.length}/${DATA.clues.length}`;
    $('deduction-count-badge').textContent = `${state.deductions.length}/${getTotalDeductions()}`;
    $('contradiction-count-badge').textContent = `${state.cracked.length}/${getTotalContradictions()}`;
    $('cred-value').textContent = String(state.credibility);
    const fill = $('cred-bar-fill');
    fill.style.width = `${state.credibility}%`;
    fill.classList.toggle('low', state.credibility <= 35);
  }

  function triggerHint() {
    AUDIO.click();
    const cost = state.hintsUsed >= DATA.meta.freeHints ? DATA.meta.hintPenalty : 0;
    state.hintsUsed += 1;
    const hintObj = DATA.hints.find((h) => h.condition(state)) || DATA.hints[DATA.hints.length - 1];
    if (cost > 0) changeCredibility(-cost, 'Hint Used');
    showToast(`HINT${cost > 0 ? ` (-${cost} Cred)` : ' (Free)'}: ${hintObj.text}`, 6200);
  }

  function toggleCaseFile(force) {
    const next = typeof force === 'boolean' ? force : !state.drawerOpen;
    state.drawerOpen = next;
    $('casefile-drawer').classList.toggle('open', next);
    if (next) {
      AUDIO.paper();
      renderDrawer();
    } else {
      AUDIO.click();
    }
  }

  function renderDrawer() {
    const box = $('drawer-content');
    if (state.drawerTab === 'clues') {
      if (!state.foundClues.length) {
        box.innerHTML = `<div class="drawer-empty">No physical or digital evidence recovered yet.<br/>Inspect glowing hotspots in the penthouse.</div>`;
        return;
      }
      box.innerHTML = state.foundClues.map((cid) => {
        const c = DATA.clues.find((x) => x.id === cid);
        return `<div class="file-entry">
          <div class="file-entry-head"><span class="file-entry-title">${c.title}</span><span class="file-entry-time">${c.time}</span></div>
          <div class="file-entry-body">${c.summary}</div>
        </div>`;
      }).join('');
    } else if (state.drawerTab === 'deductions') {
      if (!state.deductionNotes.length) {
        box.innerHTML = `<div class="drawer-empty">Connect related clues with red string on the Evidence Board to unlock Deduction Nodes.</div>`;
        return;
      }
      box.innerHTML = state.deductionNotes.map((d) => `
        <div class="file-entry is-deduction">
          <div class="file-entry-head"><span class="file-entry-title">${d.title}</span><span class="file-entry-time">LINKED</span></div>
          <div class="file-entry-body">${d.sub}</div>
        </div>
      `).join('');
    } else {
      box.innerHTML = state.timelineLog.slice().reverse().map((ev) => `
        <div class="file-entry">
          <div class="file-entry-head"><span class="file-entry-title">${ev.time}</span></div>
          <div class="file-entry-body">${ev.text}</div>
        </div>
      `).join('');
    }
  }

  function addTimeline(time, text) {
    state.timelineLog.push({ time, text });
  }

  function toggleMute() {
    AUDIO.toggleMute();
    updateMuteIcons();
  }

  function updateMuteIcons() {
    $('icon-sound-on').classList.toggle('hidden', AUDIO.muted);
    $('icon-sound-off').classList.toggle('hidden', !AUDIO.muted);
    $('btn-mute').setAttribute('aria-pressed', String(AUDIO.muted));
  }

  /* ---------------- Dramatic Juice Helpers ---------------- */
  function shakeScreen() {
    const app = $('app');
    app.classList.remove('shake');
    void app.offsetWidth;
    app.classList.add('shake');
    setTimeout(() => app.classList.remove('shake'), 450);
  }

  function flashScreen(color) {
    const fl = $('flash-overlay');
    fl.className = `flash-overlay flash-${color}`;
    setTimeout(() => { fl.className = 'flash-overlay'; }, 240);
  }

  function showStamp(main, sub, cyanMode) {
    const el = $('stamp-overlay');
    $('stamp-text').textContent = main;
    $('stamp-sub').textContent = sub;
    el.className = `stamp-overlay${cyanMode ? ' cyan-mode' : ''}`;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 1150);
  }

  function showActBanner(sub, title) {
    const el = $('act-banner');
    $('act-banner-sub').textContent = sub;
    $('act-banner-title').textContent = title;
    el.classList.add('hidden');
    void el.offsetWidth;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 2450);
  }

  function showToast(msg, duration = 4200) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), duration);
  }

  /* ---------------- Judges / Demo Quick Jump ---------------- */
  function runDemoAction(action) {
    if (!state.started) startGame(true);
    state.endingTriggered = false;
    $('ending-overlay').classList.add('hidden');

    if (action === 'act1') {
      switchView('scene');
    } else if (action === 'reveal_board') {
      state.foundClues = DATA.clues.map((c) => c.id);
      scene.setFoundClues(state.foundClues);
      syncBoardNodes();
      updateHUD();
      switchView('board');
      board.autoLayout();
      showToast('DEMO: All 8 clues unlocked on the Evidence Board.');
    } else if (action === 'interrogate') {
      if (state.foundClues.length < DATA.clues.length) {
        state.foundClues = DATA.clues.map((c) => c.id);
        scene.setFoundClues(state.foundClues);
      }
      updateHUD();
      switchView('interrogate');
    } else if (action === 'accuse') {
      if (state.foundClues.length < DATA.clues.length) {
        state.foundClues = DATA.clues.map((c) => c.id);
        scene.setFoundClues(state.foundClues);
      }
      if (!state.deductions.includes('ded_mirror_truth')) {
        state.deductions.push('ded_planted_frame', 'ded_mirror_truth');
        state.deductionNotes.push(
          { id: 'ded_planted_frame', title: 'DEDUCTION: Planted Frame-Up', sub: 'Lifted print & moved object staged to frame the friend.' },
          { id: 'ded_mirror_truth', title: 'DEDUCTION: The Detective’s Confession', sub: 'Special charm, mother’s dossier, and offline device expose the detective.' }
        );
      }
      updateHUD();
      switchView('accuse');
    } else if (action === 'end_true') {
      showEnding('true', 'demo');
    } else if (action === 'end_frame') {
      showEnding('frame', 'demo');
    } else if (action === 'end_cold') {
      showEnding('cold', 'demo');
    } else if (action === 'max_cred') {
      state.credibility = 100;
      updateHUD();
      showToast('DEMO: Credibility restored to 100.');
    }
  }

  window.addEventListener('DOMContentLoaded', init);
})();
