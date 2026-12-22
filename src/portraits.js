/**
 * GUESS WHO? — Victorian Noir SVG Portraits, Clue Icons & Optional Local Asset Loader
 * Automatically tries local .webp files first:
 *   - assets/portraits/<suspectId>_<mood>.webp
 *   - assets/cards/<clueId>.webp
 * Falls back seamlessly to procedural inline SVG if any file is missing.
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
        rimColor: '#c94b4b',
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
        rimColor: '#d99b43',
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
      rimColor: '#c49a52',
      auraOpacity: '0.26',
      sweat: false
    };
  }

  function mistWisps() {
    return `
      <g opacity="0.16" stroke="#d8cbb2" stroke-width="1.2">
        <line x1="28" y1="30" x2="10" y2="120"/>
        <line x1="92" y1="12" x2="72" y2="132"/>
        <line x1="268" y1="24" x2="246" y2="148"/>
        <line x1="312" y1="56" x2="292" y2="168"/>
      </g>
    `;
  }

  function renderMara(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mara Vance, ${mood}">
      <defs>
        <linearGradient id="maraCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2b241d"/>
          <stop offset="55%" stop-color="#1a1510"/>
          <stop offset="100%" stop-color="#0d0a08"/>
        </linearGradient>
        <linearGradient id="maraSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dfc3ae"/>
          <stop offset="65%" stop-color="#ad8972"/>
          <stop offset="100%" stop-color="#6c5040"/>
        </linearGradient>
        <radialGradient id="maraAura" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#0c0a08" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#maraAura)"/>
      ${mistWisps()}
      <path d="M 42 420 L 62 308 Q 108 262 170 264 Q 232 262 278 308 L 298 420 Z" fill="url(#maraCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.55"/>
      <path d="M 110 266 L 128 232 L 170 258 L 212 232 L 230 266 L 198 320 L 170 296 L 142 320 Z" fill="#211b15" stroke="#c49a52" stroke-opacity="0.4" stroke-width="1.2"/>
      <path d="M 142 264 L 166 368 L 176 368 L 198 264" fill="none" stroke="#d99b43" stroke-width="2.4" opacity="0.65"/>
      <rect x="155" y="366" width="32" height="42" rx="4" fill="#1a1510" stroke="#c49a52" stroke-width="1.4"/>
      <line x1="161" y1="378" x2="181" y2="378" stroke="#f0ba65" stroke-width="2"/>
      <line x1="161" y1="386" x2="177" y2="386" stroke="#c49a52" stroke-width="1.5" opacity="0.7"/>
      <g transform="${m.headShift}">
        <rect x="150" y="216" width="40" height="58" rx="14" fill="#8f6c58"/>
        <path d="M 98 158 Q 92 78 170 68 Q 248 78 242 158 L 236 226 Q 214 218 202 224 L 138 224 Q 126 218 104 226 Z" fill="#14100d"/>
        <path d="M 122 146 Q 122 92 170 92 Q 218 92 218 146 Q 218 208 170 226 Q 122 208 122 146 Z" fill="url(#maraSkin)"/>
        <path d="M 122 146 Q 122 92 170 92 L 160 224 Q 122 208 122 146 Z" fill="#1a130e" opacity="0.34"/>
        <path d="M 218 146 Q 218 188 190 214" fill="none" stroke="${m.rimColor}" stroke-width="3" opacity="0.65"/>
        <ellipse cx="148" cy="154" rx="12" ry="${6.2 * m.eyeOpen}" fill="#f5efe2"/>
        <circle cx="${148 + m.pupilShift}" cy="154" r="4.2" fill="#18120d"/>
        <circle cx="${149.5 + m.pupilShift}" cy="152.5" r="1.4" fill="#f0ba65"/>
        <ellipse cx="192" cy="154" rx="12" ry="${6.2 * m.eyeOpen}" fill="#f5efe2"/>
        <circle cx="${192 + m.pupilShift}" cy="154" r="4.2" fill="#18120d"/>
        <circle cx="${193.5 + m.pupilShift}" cy="152.5" r="1.4" fill="#f0ba65"/>
        <line x1="133" y1="${140 + m.browY - m.browTilt * 0.4}" x2="161" y2="${139 + m.browY + m.browTilt * 0.6}" stroke="#120d0a" stroke-width="4" stroke-linecap="round"/>
        <line x1="179" y1="${139 + m.browY + m.browTilt * 0.6}" x2="207" y2="${140 + m.browY - m.browTilt * 0.4}" stroke="#120d0a" stroke-width="4" stroke-linecap="round"/>
        <path d="M 170 156 L 166 182 L 175 184" fill="none" stroke="#6f4d3f" stroke-width="2" stroke-linecap="round"/>
        <path d="${m.mouth}" fill="none" stroke="#69332f" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M 106 150 Q 108 72 172 68 Q 238 72 234 156 L 222 146 Q 214 108 178 106 Q 152 108 134 134 Z" fill="#1a1410" stroke="${m.rimColor}" stroke-width="1" stroke-opacity="0.4"/>
        <path d="M 118 118 L 154 138 L 114 166 Z" fill="#14100d"/>
        ${m.sweat ? '<path d="M 206 130 Q 211 140 206 146 Q 201 140 206 130 Z" fill="#e8dec8" opacity="0.78"/>' : ''}
      </g>
    </svg>`;
  }

  function renderKenji(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dr. Kenji Takahashi, ${mood}">
      <defs>
        <linearGradient id="kenjiCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c241d"/>
          <stop offset="55%" stop-color="#191410"/>
          <stop offset="100%" stop-color="#0c0907"/>
        </linearGradient>
        <linearGradient id="kenjiSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0c5af"/>
          <stop offset="70%" stop-color="#ad8d75"/>
          <stop offset="100%" stop-color="#6e5342"/>
        </linearGradient>
        <radialGradient id="kenjiAura" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#0c0a08" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#kenjiAura)"/>
      ${mistWisps()}
      <path d="M 30 420 L 54 300 Q 108 258 170 262 Q 232 258 286 300 L 310 420 Z" fill="url(#kenjiCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.55"/>
      <path d="M 134 252 Q 170 264 206 252 L 210 318 L 170 330 L 130 318 Z" fill="#17120e" stroke="#c49a52" stroke-opacity="0.35"/>
      <line x1="170" y1="330" x2="170" y2="420" stroke="#c49a52" stroke-width="1.6" opacity="0.45"/>
      <g transform="${m.headShift}">
        <rect x="148" y="218" width="44" height="52" rx="14" fill="#92735c"/>
        <path d="M 118 142 Q 120 88 170 86 Q 220 88 222 142 Q 222 208 170 228 Q 118 208 118 142 Z" fill="url(#kenjiSkin)"/>
        <path d="M 118 142 Q 120 88 170 86 L 164 226 Q 118 208 118 142 Z" fill="#17120e" opacity="0.36"/>
        <path d="M 222 142 Q 220 186 192 214" fill="none" stroke="${m.rimColor}" stroke-width="3" opacity="0.7"/>
        <path d="M 112 138 Q 108 66 170 62 Q 232 66 228 138 L 216 122 Q 204 94 170 94 Q 136 94 124 122 Z" fill="#18130f"/>
        <path d="M 116 128 L 128 112" stroke="#a69783" stroke-width="3" opacity="0.65"/>
        <path d="M 224 128 L 212 112" stroke="#a69783" stroke-width="3" opacity="0.65"/>
        <ellipse cx="146" cy="154" rx="11" ry="${5.4 * m.eyeOpen}" fill="#f5efe2"/>
        <circle cx="${146 + m.pupilShift}" cy="154" r="3.8" fill="#17110d"/>
        <ellipse cx="194" cy="154" rx="11" ry="${5.4 * m.eyeOpen}" fill="#f5efe2"/>
        <circle cx="${194 + m.pupilShift}" cy="154" r="3.8" fill="#17110d"/>
        <!-- Brass spectacles -->
        <rect x="128" y="141" width="36" height="26" rx="12" fill="rgba(217,155,67,0.12)" stroke="#c49a52" stroke-width="2.2"/>
        <rect x="176" y="141" width="36" height="26" rx="12" fill="rgba(217,155,67,0.12)" stroke="#c49a52" stroke-width="2.2"/>
        <line x1="164" y1="152" x2="176" y2="152" stroke="#c49a52" stroke-width="2.2"/>
        <line x1="129" y1="${136 + m.browY - m.browTilt * 0.4}" x2="160" y2="${135 + m.browY + m.browTilt * 0.7}" stroke="#120d0a" stroke-width="4" stroke-linecap="round"/>
        <line x1="180" y1="${135 + m.browY + m.browTilt * 0.7}" x2="211" y2="${136 + m.browY - m.browTilt * 0.4}" stroke="#120d0a" stroke-width="4" stroke-linecap="round"/>
        <path d="M 170 156 L 166 184 L 176 186" fill="none" stroke="#6f4f3f" stroke-width="2" stroke-linecap="round"/>
        <path d="${m.mouth}" fill="none" stroke="#53332b" stroke-width="3.2" stroke-linecap="round"/>
        ${m.sweat ? '<path d="M 124 128 Q 119 140 124 148 Q 129 140 124 128 Z" fill="#e8dec8" opacity="0.8"/>' : ''}
      </g>
    </svg>`;
  }

  function renderElena(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Elena Kurosawa, ${mood}">
      <defs>
        <linearGradient id="elenaCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#331d19"/>
          <stop offset="55%" stop-color="#1a110f"/>
          <stop offset="100%" stop-color="#0d0908"/>
        </linearGradient>
        <linearGradient id="elenaSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e3c8b4"/>
          <stop offset="70%" stop-color="#b28b75"/>
          <stop offset="100%" stop-color="#6e5042"/>
        </linearGradient>
        <radialGradient id="elenaAura" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#0c0a08" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#elenaAura)"/>
      ${mistWisps()}
      <path d="M 34 420 L 60 304 Q 112 264 170 266 Q 228 264 280 304 L 306 420 Z" fill="url(#elenaCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.55"/>
      <path d="M 124 268 Q 170 296 216 268 L 228 312 Q 170 338 112 312 Z" fill="#7d2525" stroke="#c49a52" stroke-width="1.4" stroke-opacity="0.75"/>
      <path d="M 150 318 L 138 408 L 166 408 L 172 322 Z" fill="#5e1b1b"/>
      <g transform="${m.headShift}">
        <circle cx="170" cy="64" r="34" fill="#17120e" stroke="#c49a52" stroke-width="1.2" stroke-opacity="0.4"/>
        <line x1="126" y1="78" x2="218" y2="54" stroke="#c49a52" stroke-width="3" stroke-linecap="round"/>
        <circle cx="220" cy="53" r="4.5" fill="#b33939"/>
        <rect x="152" y="218" width="36" height="58" rx="14" fill="#8f6a56"/>
        <line x1="122" y1="172" x2="122" y2="196" stroke="#c49a52" stroke-width="2"/>
        <circle cx="122" cy="199" r="3.5" fill="#c49a52"/>
        <line x1="218" y1="172" x2="218" y2="196" stroke="#c49a52" stroke-width="2"/>
        <circle cx="218" cy="199" r="3.5" fill="#c49a52"/>
        <path d="M 124 146 Q 124 90 170 88 Q 216 90 216 146 Q 216 208 170 226 Q 124 208 124 146 Z" fill="url(#elenaSkin)"/>
        <path d="M 124 146 Q 124 90 170 88 L 160 224 Q 124 208 124 146 Z" fill="#1f1410" opacity="0.32"/>
        <path d="M 216 146 Q 216 188 190 214" fill="none" stroke="${m.rimColor}" stroke-width="3" opacity="0.65"/>
        <path d="M 118 148 Q 116 74 170 74 Q 224 74 222 148 Q 212 104 170 98 Q 128 104 118 148 Z" fill="#16110e"/>
        <ellipse cx="148" cy="153" rx="11.5" ry="${5.4 * m.eyeOpen}" fill="#f5efe2"/>
        <circle cx="${148 + m.pupilShift}" cy="153" r="4" fill="#1a120d"/>
        <ellipse cx="192" cy="153" rx="11.5" ry="${5.4 * m.eyeOpen}" fill="#f5efe2"/>
        <circle cx="${192 + m.pupilShift}" cy="153" r="4" fill="#1a120d"/>
        <line x1="133" y1="${139 + m.browY - m.browTilt * 0.4}" x2="160" y2="${137 + m.browY + m.browTilt * 0.6}" stroke="#120d0a" stroke-width="3.6" stroke-linecap="round"/>
        <line x1="180" y1="${137 + m.browY + m.browTilt * 0.6}" x2="207" y2="${139 + m.browY - m.browTilt * 0.4}" stroke="#120d0a" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 170 156 L 166 182 L 174 184" fill="none" stroke="#6f4d3f" stroke-width="2" stroke-linecap="round"/>
        <path d="${m.mouth}" fill="none" stroke="#852626" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  function renderDetective(mood) {
    const m = moodVars(mood);
    return `
    <svg viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Detective, ${mood}">
      <defs>
        <linearGradient id="detCoat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2a231c"/>
          <stop offset="100%" stop-color="#0b0907"/>
        </linearGradient>
        <radialGradient id="detAura" cx="50%" cy="36%" r="58%">
          <stop offset="0%" stop-color="${m.rimColor}" stop-opacity="${m.auraOpacity}"/>
          <stop offset="100%" stop-color="#090705" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="420" fill="url(#detAura)"/>
      ${mistWisps()}
      <path d="M 28 420 L 58 296 Q 112 252 170 256 Q 228 252 282 296 L 312 420 Z" fill="url(#detCoat)" stroke="${m.rimColor}" stroke-width="1.6" stroke-opacity="0.5"/>
      <path d="M 118 260 L 146 318 L 170 286 L 194 318 L 222 260" fill="none" stroke="${m.rimColor}" stroke-width="1.6" opacity="0.5"/>
      <g transform="${m.headShift}">
        <rect x="148" y="216" width="44" height="52" rx="14" fill="#211b15"/>
        <path d="M 122 146 Q 122 92 170 92 Q 218 92 218 146 Q 218 208 170 226 Q 122 208 122 146 Z" fill="#14100d" stroke="${m.rimColor}" stroke-width="1.4" stroke-opacity="0.45"/>
        <path d="M 110 112 L 128 60 Q 170 46 212 60 L 230 112 Z" fill="#0d0a08"/>
        <ellipse cx="170" cy="116" rx="92" ry="14" fill="#0a0806" stroke="${m.rimColor}" stroke-width="1.5" stroke-opacity="0.6"/>
        <ellipse cx="148" cy="154" rx="9" ry="3.2" fill="${m.rimColor}" opacity="0.88"/>
        <ellipse cx="192" cy="154" rx="9" ry="3.2" fill="${m.rimColor}" opacity="0.88"/>
        <circle cx="170" cy="342" r="7" fill="none" stroke="#f0ba65" stroke-width="2"/>
        <path d="M 170 335 L 170 322" stroke="#f0ba65" stroke-width="1.5"/>
      </g>
    </svg>`;
  }

  function renderEmptyChair() {
    return `
    <svg viewBox="0 0 340 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Empty chair beneath fading gaslamp">
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="18%" r="68%">
          <stop offset="0%" stop-color="#f0ba65" stop-opacity="0.42"/>
          <stop offset="55%" stop-color="#7a5424" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#090705" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="340" height="380" fill="#0b0907"/>
      <rect width="340" height="380" fill="url(#lampGlow)"/>
      <!-- Lamp cone -->
      <polygon points="154,36 186,36 286,340 54,340" fill="url(#lampGlow)" opacity="0.45"/>
      <line x1="170" y1="0" x2="170" y2="34" stroke="#5b4933" stroke-width="3"/>
      <path d="M 142 36 Q 170 16 198 36 Z" fill="#2b2117" stroke="#c49a52" stroke-width="1.8"/>
      <circle cx="170" cy="40" r="6" fill="#f0ba65"/>
      <!-- Empty Victorian chair -->
      <g stroke="#705435" stroke-width="3" fill="none">
        <path d="M 118 292 L 122 146 Q 170 128 218 146 L 222 292" fill="#17120e" stroke="#8a6842"/>
        <rect x="108" y="252" width="124" height="18" rx="4" fill="#231a12" stroke="#9e7849"/>
        <line x1="116" y1="270" x2="112" y2="344"/>
        <line x1="224" y1="270" x2="228" y2="344"/>
        <line x1="138" y1="270" x2="140" y2="334"/>
        <line x1="202" y1="270" x2="200" y2="334"/>
      </g>
      <!-- Folded final note on floor beside chair -->
      <polygon points="222,332 272,324 282,340 232,348" fill="#dfd2b8" stroke="#9e8762" stroke-width="1"/>
      <circle cx="252" cy="336" r="4" fill="#852626"/>
    </svg>`;
  }

  function renderClueIcon(icon) {
    const map = {
      terminal: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="14" y="20" width="92" height="68" rx="6" fill="#191410" stroke="#c49a52" stroke-width="3"/>
        <path d="M28 42h64M28 56h42M28 70h52" stroke="#e2ac56" stroke-width="3" stroke-linecap="round"/>
        <circle cx="88" cy="70" r="5" fill="#b33939"/>
        <path d="M40 100h40M60 88v12" stroke="#c49a52" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      vent: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="18" y="18" width="84" height="84" rx="8" fill="#1c1611" stroke="#c49a52" stroke-width="3"/>
        <path d="M30 40h60M30 54h60M30 68h60M30 82h60" stroke="#a69783" stroke-width="4" stroke-linecap="round"/>
        <circle cx="84" cy="30" r="5" fill="#b33939"/>
      </svg>`,
      slate: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="14" width="72" height="92" rx="6" fill="#211912" stroke="#c49a52" stroke-width="3"/>
        <path d="M38 36h44M38 52h36M38 68h44M38 84h26" stroke="#d99b43" stroke-width="3" stroke-linecap="round"/>
        <circle cx="76" cy="84" r="7" fill="rgba(179,57,57,0.45)" stroke="#b33939" stroke-width="2"/>
      </svg>`,
      badge: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="22" width="72" height="82" rx="6" fill="#1d1712" stroke="#c49a52" stroke-width="3"/>
        <rect x="48" y="12" width="24" height="14" rx="4" fill="#c49a52"/>
        <circle cx="60" cy="54" r="13" stroke="#e2ac56" stroke-width="3"/>
        <path d="M38 82h44M38 92h28" stroke="#c49a52" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      fob: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="18" width="60" height="84" rx="10" fill="#1c1512" stroke="#b33939" stroke-width="3"/>
        <circle cx="60" cy="48" r="12" stroke="#c49a52" stroke-width="3"/>
        <path d="M46 78h28M46 88h20" stroke="#a69783" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      ledger: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="22" y="16" width="76" height="88" rx="6" fill="#211813" stroke="#c49a52" stroke-width="3"/>
        <path d="M36 36h48M36 52h48M36 68h32M36 84h24" stroke="#e6dcc8" stroke-width="3" stroke-linecap="round"/>
        <circle cx="78" cy="80" r="10" fill="rgba(179,57,57,0.35)" stroke="#b33939" stroke-width="2.5"/>
      </svg>`,
      object: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M60 14 L78 88 L60 104 L42 88 Z" fill="#241816" stroke="#b33939" stroke-width="3" stroke-linejoin="round"/>
        <line x1="60" y1="18" x2="60" y2="96" stroke="#c49a52" stroke-width="2" opacity="0.8"/>
      </svg>`,
      charm: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M60 12 V34" stroke="#f0ba65" stroke-width="3" stroke-linecap="round"/>
        <circle cx="60" cy="68" r="30" fill="#231a12" stroke="#f0ba65" stroke-width="3.5"/>
        <path d="M60 46 L68 68 L60 90 L52 68 Z" fill="#c49a52" opacity="0.9"/>
        <circle cx="60" cy="68" r="5" fill="#f5efe2"/>
      </svg>`
    };
    return map[icon] || map.terminal;
  }

  /**
   * Local asset loader with graceful fallback to procedural inline SVG.
   * Usage: Portraits.hydrateImage(containerEl, 'assets/portraits/mara_calm.webp', fallbackSvg)
   */
  function renderWithFallback(src, fallbackSvg, altText) {
    const encodedFallback = encodeURIComponent(fallbackSvg);
    return `<img src="${src}" alt="${altText}" onerror="this.onerror=null;this.parentNode.innerHTML=decodeURIComponent('${encodedFallback}')" />`;
  }

  window.Portraits = {
    render(suspectId, mood = 'calm') {
      let svg;
      if (suspectId === 'mara') svg = renderMara(mood);
      else if (suspectId === 'kenji') svg = renderKenji(mood);
      else if (suspectId === 'elena') svg = renderElena(mood);
      else if (suspectId === 'empty_chair') svg = renderEmptyChair();
      else svg = renderDetective(mood);
      return svg;
    },
    renderAsset(suspectId, mood = 'calm') {
      const svg = this.render(suspectId, mood);
      const encodedFallback = encodeURIComponent(svg);
      const moodClass = mood === 'cornered' ? 'img-mood-cornered' : mood === 'defensive' ? 'img-mood-defensive' : 'img-mood-calm';
      // Try shared .jpg -> mood .jpg -> shared .png -> mood .webp -> inline SVG fallback
      return `<img class="portrait-img ${moodClass}" src="assets/portraits/${suspectId}.jpg" alt="${suspectId} (${mood})" onerror="if(!this.dataset.step){this.dataset.step='1';this.src='assets/portraits/${suspectId}_${mood}.jpg';}else if(this.dataset.step==='1'){this.dataset.step='2';this.src='assets/portraits/${suspectId}.png';}else if(this.dataset.step==='2'){this.dataset.step='3';this.src='assets/portraits/${suspectId}_${mood}.webp';}else{this.onerror=null;this.parentNode.innerHTML=decodeURIComponent('${encodedFallback}');}" />`;
    },
    clueIcon: renderClueIcon,
    clueAsset(clueId, icon) {
      const svg = renderClueIcon(icon);
      return renderWithFallback(`assets/cards/${clueId}.webp`, svg, clueId);
    }
  };
})();
