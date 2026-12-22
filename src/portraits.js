/**
 * GUESS WHO? — Custom Stylized SVG Character Portraits & Clue Icons
 * Zero external image dependencies. Expression states: calm | defensive | cornered
 */
(function () {
  function moodVars(mood) {
    if (mood === 'cornered') {
      return {
        browTilt: 9,
        browY: -2,
        eyeOpen: 0.72,
        pupilShift: 3,
        mouth: 'M 148 206 Q 170 198 192 208',
        headShift: 'translate(0, 6) rotate(-2.5 170 210)',
        rimColor: '#ff3b5c',
        auraOpacity: '0.45',
        sweat: true
      };
    }
    if (mood === 'defensive') {
      return {
        browTilt: 5,
        browY: 2,
        eyeOpen: 0.85,
        pupilShift: -2,
        mouth: 'M 149 205 L 191 201',
        headShift: 'translate(2, 2) rotate(1.5 170 210)',
        rimColor: '#f5a64b',
        auraOpacity: '0.32',
        sweat: false
      };
    }
    return {
      browTilt: 0,
      browY: 0,
      eyeOpen: 1,
      pupilShift: 0,
      mouth: 'M 150 202 Q 170 208 190 202',
      headShift: 'translate(0, 0)',
      rimColor: '#38e8ff',
      auraOpacity: '0.24',
      sweat: false
    };
  }

  function rainLines(idPrefix) {
    return `
      <g opacity="0.18" stroke="#8ceeff" stroke-width="1">
        <line x1="40" y1="20" x2="18" y2="120"/>
        <line x1="95" y1="10" x2="70" y2="130"/>
        <line x1="265" y1="28" x2="240" y2="155"/>
        <line x1="310" y1="55" x2="288" y2="175"/>
        <line x1="210" y1="0" x2="186" y2="92"/>
      </g>
    `;
  }

  function renderMara(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mara Vance, ${mood}">
      <defs>
        <linearGradient id="maraCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#172438"/>
          <stop offset="55%" stop-color="#0d1421"/>
          <stop offset="100%" stop-color="#070a12"/>
        </linearGradient>
        <linearGradient id="maraSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#d7b6a6"/>
          <stop offset="65%" stop-color="#a88072"/>
          <stop offset="100%" stop-color="#6b4b48"/>
        </linearGradient>
        <radialGradient id="maraAura" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#05080f" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#maraAura)"/>
      ${rainLines('mara')}
      <!-- Shoulders / Cyber-noir Trench -->
      <path d="M 42 420 L 62 308 Q 108 262 170 264 Q 232 262 278 308 L 298 420 Z" fill="url(#maraCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.55"/>
      <!-- High upturned collar -->
      <path d="M 110 266 L 128 232 L 170 258 L 212 232 L 230 266 L 198 320 L 170 296 L 142 320 Z" fill="#101a2c" stroke="#38e8ff" stroke-opacity="0.35" stroke-width="1.2"/>
      <!-- Press Lanyard -->
      <path d="M 142 264 L 166 368 L 176 368 L 198 264" fill="none" stroke="#38e8ff" stroke-width="3" opacity="0.65"/>
      <rect x="155" y="366" width="32" height="42" rx="4" fill="#0c1524" stroke="#38e8ff" stroke-width="1.4"/>
      <line x1="161" y1="378" x2="181" y2="378" stroke="#f5a64b" stroke-width="2"/>
      <line x1="161" y1="386" x2="177" y2="386" stroke="#38e8ff" stroke-width="1.5" opacity="0.7"/>
      <g transform="${m.headShift}">
        <!-- Neck -->
        <rect x="150" y="216" width="40" height="58" rx="14" fill="#8b665d"/>
        <!-- Back bob hair -->
        <path d="M 98 158 Q 92 78 170 68 Q 248 78 242 158 L 236 226 Q 214 218 202 224 L 138 224 Q 126 218 104 226 Z" fill="#0c111d"/>
        <!-- Face -->
        <path d="M 122 146 Q 122 92 170 92 Q 218 92 218 146 Q 218 208 170 226 Q 122 208 122 146 Z" fill="url(#maraSkin)"/>
        <!-- Dramatic noir shadow left -->
        <path d="M 122 146 Q 122 92 170 92 L 160 224 Q 122 208 122 146 Z" fill="#182038" opacity="0.34"/>
        <!-- Rim light right cheek -->
        <path d="M 218 146 Q 218 188 190 214" fill="none" stroke="${m.rimColor}" stroke-width="3" opacity="0.65"/>
        <!-- Cyan glowing earpiece -->
        <circle cx="216" cy="170" r="6" fill="#07121e" stroke="#38e8ff" stroke-width="2"/>
        <circle cx="216" cy="170" r="2.5" fill="#38e8ff"/>
        <!-- Eyes -->
        <g transform="translate(0, 0)">
          <ellipse cx="148" cy="154" rx="12" ry="${6.2 * m.eyeOpen}" fill="#f1f5f9"/>
          <circle cx="${148 + m.pupilShift}" cy="154" r="4.2" fill="#101827"/>
          <circle cx="${149.5 + m.pupilShift}" cy="152.5" r="1.4" fill="#38e8ff"/>
          <ellipse cx="192" cy="154" rx="12" ry="${6.2 * m.eyeOpen}" fill="#f1f5f9"/>
          <circle cx="${192 + m.pupilShift}" cy="154" r="4.2" fill="#101827"/>
          <circle cx="${193.5 + m.pupilShift}" cy="152.5" r="1.4" fill="#38e8ff"/>
        </g>
        <!-- Brows -->
        <line x1="133" y1="${140 + m.browY - m.browTilt * 0.4}" x2="161" y2="${139 + m.browY + m.browTilt * 0.6}" stroke="#0d111a" stroke-width="4" stroke-linecap="round"/>
        <line x1="179" y1="${139 + m.browY + m.browTilt * 0.6}" x2="207" y2="${140 + m.browY - m.browTilt * 0.4}" stroke="#0d111a" stroke-width="4" stroke-linecap="round"/>
        <!-- Nose & Mouth -->
        <path d="M 170 156 L 166 182 L 175 184" fill="none" stroke="#6f4d46" stroke-width="2" stroke-linecap="round"/>
        <path d="${m.mouth}" fill="none" stroke="#5b2832" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Sharp angled bob bangs -->
        <path d="M 106 150 Q 108 72 172 68 Q 238 72 234 156 L 222 146 Q 214 108 178 106 Q 152 108 134 134 Z" fill="#101829" stroke="${m.rimColor}" stroke-width="1" stroke-opacity="0.4"/>
        <path d="M 118 118 L 154 138 L 114 166 Z" fill="#0d1424"/>
        ${m.sweat ? '<path d="M 206 130 Q 211 140 206 146 Q 201 140 206 130 Z" fill="#89f0ff" opacity="0.85"/>' : ''}
      </g>
    </svg>`;
  }

  function renderKenji(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dr. Kenji Takahashi, ${mood}">
      <defs>
        <linearGradient id="kenjiCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#202634"/>
          <stop offset="55%" stop-color="#111520"/>
          <stop offset="100%" stop-color="#07090f"/>
        </linearGradient>
        <linearGradient id="kenjiSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dbbda9"/>
          <stop offset="70%" stop-color="#a88875"/>
          <stop offset="100%" stop-color="#6b5146"/>
        </linearGradient>
        <radialGradient id="kenjiAura" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#05080f" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#kenjiAura)"/>
      ${rainLines('kenji')}
      <!-- Structured architect coat -->
      <path d="M 30 420 L 54 300 Q 108 258 170 262 Q 232 258 286 300 L 310 420 Z" fill="url(#kenjiCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.55"/>
      <!-- High turtleneck -->
      <path d="M 134 252 Q 170 264 206 252 L 210 318 L 170 330 L 130 318 Z" fill="#0d111b" stroke="#f5a64b" stroke-opacity="0.3"/>
      <!-- Amber tech seam -->
      <line x1="170" y1="330" x2="170" y2="420" stroke="#f5a64b" stroke-width="1.6" opacity="0.45"/>
      <rect x="206" y="328" width="28" height="7" rx="3" fill="#f5a64b" opacity="0.7"/>
      <g transform="${m.headShift}">
        <!-- Neck -->
        <rect x="148" y="218" width="44" height="52" rx="14" fill="#927362"/>
        <!-- Face -->
        <path d="M 118 142 Q 120 88 170 86 Q 220 88 222 142 Q 222 208 170 228 Q 118 208 118 142 Z" fill="url(#kenjiSkin)"/>
        <path d="M 118 142 Q 120 88 170 86 L 164 226 Q 118 208 118 142 Z" fill="#0f172a" opacity="0.38"/>
        <path d="M 222 142 Q 220 186 192 214" fill="none" stroke="${m.rimColor}" stroke-width="3" opacity="0.7"/>
        <!-- Slicked-back dark hair with silver temples -->
        <path d="M 112 138 Q 108 66 170 62 Q 232 66 228 138 L 216 122 Q 204 94 170 94 Q 136 94 124 122 Z" fill="#111622"/>
        <path d="M 116 128 L 128 112" stroke="#94a3b8" stroke-width="3" opacity="0.65"/>
        <path d="M 224 128 L 212 112" stroke="#94a3b8" stroke-width="3" opacity="0.65"/>
        <!-- Eyes behind glasses -->
        <ellipse cx="146" cy="154" rx="11" ry="${5.4 * m.eyeOpen}" fill="#edf2f7"/>
        <circle cx="${146 + m.pupilShift}" cy="154" r="3.8" fill="#111827"/>
        <ellipse cx="194" cy="154" rx="11" ry="${5.4 * m.eyeOpen}" fill="#edf2f7"/>
        <circle cx="${194 + m.pupilShift}" cy="154" r="3.8" fill="#111827"/>
        <!-- Wire-rim glasses with cyan terminal reflection -->
        <rect x="128" y="141" width="36" height="26" rx="6" fill="rgba(56,232,255,0.12)" stroke="#c7d8ee" stroke-width="2"/>
        <rect x="176" y="141" width="36" height="26" rx="6" fill="rgba(56,232,255,0.12)" stroke="#c7d8ee" stroke-width="2"/>
        <line x1="164" y1="152" x2="176" y2="152" stroke="#c7d8ee" stroke-width="2"/>
        <line x1="133" y1="145" x2="147" y2="162" stroke="${mood === 'cornered' ? '#ff3b5c' : '#38e8ff'}" stroke-width="2.5" opacity="0.48"/>
        <line x1="181" y1="145" x2="195" y2="162" stroke="${mood === 'cornered' ? '#ff3b5c' : '#38e8ff'}" stroke-width="2.5" opacity="0.48"/>
        <!-- Brows -->
        <line x1="129" y1="${136 + m.browY - m.browTilt * 0.4}" x2="160" y2="${135 + m.browY + m.browTilt * 0.7}" stroke="#0d111a" stroke-width="4" stroke-linecap="round"/>
        <line x1="180" y1="${135 + m.browY + m.browTilt * 0.7}" x2="211" y2="${136 + m.browY - m.browTilt * 0.4}" stroke="#0d111a" stroke-width="4" stroke-linecap="round"/>
        <!-- Nose & Mouth -->
        <path d="M 170 156 L 166 184 L 176 186" fill="none" stroke="#6f4f44" stroke-width="2" stroke-linecap="round"/>
        <path d="${m.mouth}" fill="none" stroke="#533330" stroke-width="3.2" stroke-linecap="round"/>
        ${m.sweat ? '<path d="M 124 128 Q 119 140 124 148 Q 129 140 124 128 Z" fill="#89f0ff" opacity="0.9"/><path d="M 210 124 Q 214 134 210 140 Q 206 134 210 124 Z" fill="#89f0ff" opacity="0.8"/>' : ''}
      </g>
    </svg>`;
  }

  function renderElena(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Elena Kurosawa, ${mood}">
      <defs>
        <linearGradient id="elenaCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2b1620"/>
          <stop offset="55%" stop-color="#140c13"/>
          <stop offset="100%" stop-color="#08060c"/>
        </linearGradient>
        <linearGradient id="elenaSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dfbfb0"/>
          <stop offset="70%" stop-color="#ad8374"/>
          <stop offset="100%" stop-color="#6e4b45"/>
        </linearGradient>
        <radialGradient id="elenaAura" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#05080f" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#elenaAura)"/>
      ${rainLines('elena')}
      <!-- Structured luxury blazer -->
      <path d="M 34 420 L 60 304 Q 112 264 170 266 Q 228 264 280 304 L 306 420 Z" fill="url(#elenaCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.55"/>
      <!-- Crimson-gold silk scarf -->
      <path d="M 124 268 Q 170 296 216 268 L 228 312 Q 170 338 112 312 Z" fill="#991b35" stroke="#f5a64b" stroke-width="1.4" stroke-opacity="0.75"/>
      <path d="M 150 318 L 138 408 L 166 408 L 172 322 Z" fill="#7a142a"/>
      <g transform="${m.headShift}">
        <!-- Updo hair bun -->
        <circle cx="170" cy="64" r="34" fill="#12101a" stroke="#f5a64b" stroke-width="1.2" stroke-opacity="0.4"/>
        <!-- Hairpin -->
        <line x1="126" y1="78" x2="218" y2="54" stroke="#f5a64b" stroke-width="3" stroke-linecap="round"/>
        <circle cx="220" cy="53" r="4.5" fill="#ff3b5c"/>
        <!-- Neck -->
        <rect x="152" y="218" width="36" height="58" rx="14" fill="#8f675e"/>
        <!-- Minimalist earrings -->
        <line x1="122" y1="172" x2="122" y2="196" stroke="#f5a64b" stroke-width="2"/>
        <circle cx="122" cy="199" r="3.5" fill="#f5a64b"/>
        <line x1="218" y1="172" x2="218" y2="196" stroke="#f5a64b" stroke-width="2"/>
        <circle cx="218" cy="199" r="3.5" fill="#f5a64b"/>
        <!-- Face -->
        <path d="M 124 146 Q 124 90 170 88 Q 216 90 216 146 Q 216 208 170 226 Q 124 208 124 146 Z" fill="url(#elenaSkin)"/>
        <path d="M 124 146 Q 124 90 170 88 L 160 224 Q 124 208 124 146 Z" fill="#1e1024" opacity="0.32"/>
        <path d="M 216 146 Q 216 188 190 214" fill="none" stroke="${m.rimColor}" stroke-width="3" opacity="0.65"/>
        <!-- Sculpted hair frame -->
        <path d="M 118 148 Q 116 74 170 74 Q 224 74 222 148 Q 212 104 170 98 Q 128 104 118 148 Z" fill="#110f1a"/>
        <!-- Eyes -->
        <ellipse cx="148" cy="153" rx="11.5" ry="${5.4 * m.eyeOpen}" fill="#f8fafc"/>
        <circle cx="${148 + m.pupilShift}" cy="153" r="4" fill="#1a1019"/>
        <ellipse cx="192" cy="153" rx="11.5" ry="${5.4 * m.eyeOpen}" fill="#f8fafc"/>
        <circle cx="${192 + m.pupilShift}" cy="153" r="4" fill="#1a1019"/>
        <!-- Sharp winged eyeliner -->
        <path d="M 134 152 L 159 150" stroke="#0c0810" stroke-width="2.5"/>
        <path d="M 181 150 L 206 152" stroke="#0c0810" stroke-width="2.5"/>
        <!-- Brows -->
        <line x1="133" y1="${139 + m.browY - m.browTilt * 0.4}" x2="160" y2="${137 + m.browY + m.browTilt * 0.6}" stroke="#120d16" stroke-width="3.6" stroke-linecap="round"/>
        <line x1="180" y1="${137 + m.browY + m.browTilt * 0.6}" x2="207" y2="${139 + m.browY - m.browTilt * 0.4}" stroke="#120d16" stroke-width="3.6" stroke-linecap="round"/>
        <!-- Nose & crimson lips -->
        <path d="M 170 156 L 166 182 L 174 184" fill="none" stroke="#6f4d46" stroke-width="2" stroke-linecap="round"/>
        <path d="${m.mouth}" fill="none" stroke="#9f1d38" stroke-width="4" stroke-linecap="round"/>
        ${m.sweat ? '<path d="M 205 130 Q 210 140 205 147 Q 200 140 205 130 Z" fill="#89f0ff" opacity="0.85"/>' : ''}
      </g>
    </svg>`;
  }

  function renderDetective(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Detective, ${mood}">
      <defs>
        <linearGradient id="detCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1b2230"/>
          <stop offset="100%" stop-color="#05070c"/>
        </linearGradient>
        <radialGradient id="detAura" cx="50%" cy="36%" r="58%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#04060b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#detAura)"/>
      ${rainLines('det')}
      <!-- Trench silhouette -->
      <path d="M 28 420 L 58 296 Q 112 252 170 256 Q 228 252 282 296 L 312 420 Z" fill="url(#detCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.5"/>
      <path d="M 118 260 L 146 318 L 170 286 L 194 318 L 222 260" fill="none" stroke="${m.rimColor}" stroke-width="1.6" opacity="0.5"/>
      <g transform="${m.headShift}">
        <rect x="148" y="216" width="44" height="52" rx="14" fill="#182030"/>
        <path d="M 122 146 Q 122 92 170 92 Q 218 92 218 146 Q 218 208 170 226 Q 122 208 122 146 Z" fill="#101521" stroke="${m.rimColor}" stroke-width="1.4" stroke-opacity="0.45"/>
        <!-- Fedora brim & crown -->
        <path d="M 110 112 L 128 60 Q 170 46 212 60 L 230 112 Z" fill="#090c14"/>
        <ellipse cx="170" cy="116" rx="92" ry="14" fill="#070a11" stroke="${m.rimColor}" stroke-width="1.5" stroke-opacity="0.6"/>
        <!-- Glowing shadowed eyes -->
        <ellipse cx="148" cy="154" rx="9" ry="3.2" fill="${m.rimColor}" opacity="0.85"/>
        <ellipse cx="192" cy="154" rx="9" ry="3.2" fill="${m.rimColor}" opacity="0.85"/>
        <!-- Subtle charm glint near collar -->
        <circle cx="170" cy="342" r="7" fill="none" stroke="#f5a64b" stroke-width="2"/>
        <path d="M 170 335 L 170 322" stroke="#f5a64b" stroke-width="1.5"/>
      </g>
    </svg>`;
  }

  function renderClueIcon(icon) {
    const map = {
      terminal: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="14" y="20" width="92" height="68" rx="8" fill="#091524" stroke="#38e8ff" stroke-width="3"/>
        <path d="M28 42h64M28 56h42M28 70h52" stroke="#38e8ff" stroke-width="3" stroke-linecap="round"/>
        <circle cx="88" cy="70" r="5" fill="#ff3b5c"/>
        <path d="M40 100h40M60 88v12" stroke="#38e8ff" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      vent: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="18" y="18" width="84" height="84" rx="10" fill="#101827" stroke="#f5a64b" stroke-width="3"/>
        <path d="M30 40h60M30 54h60M30 68h60M30 82h60" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
        <circle cx="84" cy="30" r="5" fill="#ff3b5c"/>
      </svg>`,
      slate: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="26" y="14" width="68" height="92" rx="9" fill="#0a1220" stroke="#38e8ff" stroke-width="3"/>
        <path d="M38 48v24M48 36v48M58 50v20M68 32v56M78 46v28" stroke="#f5a64b" stroke-width="4" stroke-linecap="round"/>
      </svg>`,
      badge: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="22" width="72" height="82" rx="8" fill="#0c1a2a" stroke="#38e8ff" stroke-width="3"/>
        <rect x="48" y="12" width="24" height="14" rx="4" fill="#38e8ff"/>
        <circle cx="60" cy="54" r="13" stroke="#f5a64b" stroke-width="3"/>
        <path d="M38 82h44M38 92h28" stroke="#38e8ff" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      fob: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="34" y="18" width="52" height="84" rx="14" fill="#18121f" stroke="#ff3b5c" stroke-width="3"/>
        <path d="M46 58h8l5-12 6 24 5-12h6" stroke="#ff3b5c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="60" cy="34" r="5" fill="#f5a64b"/>
        <path d="M48 84h24" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      cable: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 82 C 42 82, 34 34, 62 34 C 88 34, 78 84, 102 84" stroke="#f5a64b" stroke-width="6" stroke-linecap="round"/>
        <rect x="8" y="74" width="16" height="16" rx="3" fill="#38e8ff"/>
        <rect x="96" y="76" width="16" height="16" rx="3" fill="#ff3b5c"/>
        <circle cx="62" cy="34" r="6" fill="#fff"/>
      </svg>`,
      ledger: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="22" y="16" width="76" height="88" rx="6" fill="#1a121b" stroke="#f5a64b" stroke-width="3"/>
        <path d="M36 36h48M36 52h48M36 68h32M36 84h24" stroke="#d6e4f7" stroke-width="3" stroke-linecap="round"/>
        <circle cx="78" cy="80" r="10" fill="rgba(255,59,92,0.3)" stroke="#ff3b5c" stroke-width="2.5"/>
      </svg>`,
      barometer: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="42" fill="#0b1526" stroke="#38e8ff" stroke-width="3"/>
        <path d="M34 76 A32 32 0 1 1 86 76" stroke="#38e8ff" stroke-width="3" opacity="0.5"/>
        <line x1="60" y1="60" x2="84" y2="42" stroke="#ff3b5c" stroke-width="4" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="6" fill="#f5a64b"/>
      </svg>`,
      object: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M60 14 L78 88 L60 104 L42 88 Z" fill="#18121f" stroke="#ff3b5c" stroke-width="3" stroke-linejoin="round"/>
        <line x1="60" y1="18" x2="60" y2="96" stroke="#f5a64b" stroke-width="2" opacity="0.7"/>
      </svg>`,
      charm: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M60 12 V34" stroke="#f5a64b" stroke-width="3" stroke-linecap="round"/>
        <circle cx="60" cy="68" r="30" fill="#1a1624" stroke="#f5a64b" stroke-width="3.5"/>
        <path d="M60 46 L68 68 L60 90 L52 68 Z" fill="#38e8ff" opacity="0.8"/>
        <circle cx="60" cy="68" r="5" fill="#fff"/>
      </svg>`
    };
    return map[icon] || map.terminal;
  }

  window.Portraits = {
    render(suspectId, mood = 'calm') {
      if (suspectId === 'mara') return renderMara(mood);
      if (suspectId === 'kenji') return renderKenji(mood);
      if (suspectId === 'elena') return renderElena(mood);
      if (suspectId === 'detective') return renderDetective(mood);
      // Fallback styled silhouette so a custom 4th suspect always renders cleanly!
      return renderKenji(mood).replace(/#f5a64b/g, '#a78bfa');
    },
    clueIcon: renderClueIcon
  };
})();
