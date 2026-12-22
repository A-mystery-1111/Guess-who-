/**
 * GUESS WHO? — Single Source of Truth Case Data Module
 * ----------------------------------------------------
 * Edit this file to tweak copy, reorder clues, adjust contradiction rules,
 * or drop in a 4th suspect in minutes — no engine edits required!
 *
 * To add a 4th suspect:
 *   1. Add an entry to CASE_DATA.suspects (with id, name, role, palette, statements, contradictions).
 *   2. Add their portrait renderer in src/portraits.js (or reuse a palette preset).
 *   3. Add optional clues/boardLinks/accuseMethods below.
 */
(function () {
  window.CASE_DATA = {
    meta: {
      caseId: 'NT-2091-04',
      title: 'GUESS WHO?',
      victim: 'Dr. Aris Sato',
      location: 'Skyline Penthouse 88 — Neo-Tokyo Bay',
      startingCredibility: 100,
      invalidLinkPenalty: 5,
      wrongPresentPenalty: 12,
      hintPenalty: 5,
      freeHints: 1
    },

    /* Scene hotspots mapped to normalized world coordinates (0..1) inside the 2.5D lounge */
    clues: [
      {
        id: 'smart_glass',
        title: 'Wiped Smart-Glass Log',
        shortTitle: 'Smart-Glass Wipe',
        location: 'Panoramic Window Console',
        time: '23:11',
        icon: 'terminal',
        hotspot: { x: 0.28, y: 0.42, label: 'Window Console', zoom: 1.48 },
        summary: 'The smart-glass privacy and telemetry buffer was wiped at 23:11 — four minutes before the alarm sounded at 23:15.',
        detail: 'TRUNCATED CHECKSUM RECOVERED:\n> OVRD-REQ :: DUAL-KEY [A + B]\n> STATUS :: LOG BUFFER FLUSHED @ 23:11:04',
        boardPos: { x: 80, y: 70 },
        boardSub: '4-min wipe left DUAL-KEY fragment'
      },
      {
        id: 'vent_relay',
        title: 'Halon Climate Override',
        shortTitle: 'Halon Override',
        location: 'East Wall Panel',
        time: '23:14',
        icon: 'vent',
        hotspot: { x: 0.87, y: 0.36, label: 'Climate Panel', zoom: 1.55 },
        summary: 'The penthouse fire-suppressant vent sealed airtight at 23:14 and purged oxygen for 90 seconds. No glass was broken, no lock was forced.',
        detail: 'OVERRIDE REASON: "SIMULTANEOUS EMERGENCY"\nNOTE: Requires 2 independent auth pings inside 120s.',
        boardPos: { x: 310, y: 70 },
        boardSub: 'Oxygen purge triggered digitally'
      },
      {
        id: 'sato_memo',
        title: 'Sato’s Final Audio Slate',
        shortTitle: 'Sato Audio Slate',
        location: 'Victim’s Side Table',
        time: '23:09',
        icon: 'slate',
        hotspot: { x: 0.50, y: 0.65, label: 'Victim’s Slate', zoom: 1.52 },
        summary: 'Dr. Sato dictated a frantic memo five minutes before the oxygen purge: someone was preparing to bury his AI safety audit.',
        detail: 'TRANSCRIPT [23:09]:\n"They think two partial keys look like accidents. If they stack a press latch with a medical bypass during this storm..."',
        boardPos: { x: 80, y: 245 },
        boardSub: 'Mentions "two partial keys"'
      },
      {
        id: 'mara_badge',
        title: 'Balcony Sensor Ping',
        shortTitle: 'KEY-A Balcony Ping',
        location: 'North Balcony Latch',
        time: '23:12',
        icon: 'badge',
        hotspot: { x: 0.14, y: 0.50, label: 'North Balcony Door', zoom: 1.5 },
        summary: 'The exterior balcony door logged a clean keycard swipe at 23:12 — registered to journalist Mara Vance.',
        detail: 'ACCESS LOG [DOOR-A / BALCONY]:\n> CREDENTIAL: M. VANCE (PRESS PASS #44)\n> SLOT ASSIGNED: AUTH KEY-A @ 23:12:18',
        boardPos: { x: 310, y: 245 },
        boardSub: 'Mara’s pass armed KEY-A @ 23:12'
      },
      {
        id: 'kenji_fob',
        title: 'Pulse-Spoof Transponder',
        shortTitle: 'KEY-B Medical Fob',
        location: 'Service Dumbwaiter',
        time: '23:12',
        icon: 'fob',
        hotspot: { x: 0.74, y: 0.57, label: 'Service Dumbwaiter', zoom: 1.55 },
        summary: 'Hidden inside the silver service lift: a modified medical telemetry fob broadcasting a fake cardiac emergency beacon.',
        detail: 'DEVICE ID: MED-BYPASS // DR. K. TAKAHASHI\n> PINGED: DOOR-B @ 23:12:19 (1s after KEY-A)\n> SLOT ASSIGNED: AUTH KEY-B',
        boardPos: { x: 540, y: 245 },
        boardSub: 'Kenji’s fob armed KEY-B @ 23:12'
      },
      {
        id: 'sync_receipt',
        title: 'Storm-Mesh Sync Cable',
        shortTitle: 'REV-4 Sync Cable',
        location: 'Under Rug by Lounge Lamp',
        time: '23:10',
        icon: 'cable',
        hotspot: { x: 0.36, y: 0.77, label: 'Rug Edge / Lamp', zoom: 1.62 },
        summary: 'A razor-thin braided relay cable taped beneath the rug bridges the balcony sensor directly into the Halon override bus.',
        detail: 'LASER-ETCHED FERRULE:\n> "K.T. // REV-4 STORM BRIDGE"\n> ARMED: 23:10:42 · AUTO-FLUSH: +18s',
        boardPos: { x: 770, y: 245 },
        boardSub: 'Bridge engraved K.T. // REV-4'
      },
      {
        id: 'elena_ledger',
        title: 'Amended Insurance Rider',
        shortTitle: 'Insurance Rider',
        location: 'Bar Credenza',
        time: '3d ago',
        icon: 'ledger',
        hotspot: { x: 0.66, y: 0.43, label: 'Bar Credenza', zoom: 1.52 },
        summary: 'A wet-signed addendum from Foundation Chair Elena Kurosawa quietly altered Sato’s key-person policy three days ago.',
        detail: 'CLAUSE 9B — PAYOUT SCHEDULE:\n> Homicide / Foul Play: ¥0\n> Automated Facility Failure: ¥4.8B (300%)',
        boardPos: { x: 770, y: 70 },
        boardSub: 'Pays ¥4.8B on "facility failure"'
      },
      {
        id: 'storm_barometer',
        title: 'Barometric Glass Seal',
        shortTitle: 'Storm Seal Sensor',
        location: 'Window Sill Housing',
        time: '23:14',
        icon: 'barometer',
        hotspot: { x: 0.52, y: 0.37, label: 'Rain Sensor Sill', zoom: 1.5 },
        summary: 'Atmospheric pressure collapsed to storm-threshold right at 23:14 — auto-locking the blast glass while Halon mode ran.',
        detail: 'STORM PROTOCOL ENGAGED @ 23:14:02\n> Exterior seals locked airtight by weather daemon.\n> Zero chance of manual exit during purge.',
        boardPos: { x: 540, y: 70 },
        boardSub: 'Storm locked seals at 23:14'
      }
    ],

    /* Extra anchor nodes shown on the Evidence Board right away */
    boardAnchors: [
      {
        id: 'ts_2311',
        kind: 'timestamp',
        title: '23:11 · 4-Min Wipe',
        sub: 'Smart-glass logs vanished before alarm',
        boardPos: { x: 180, y: 410 }
      },
      {
        id: 'ts_2312',
        kind: 'timestamp',
        title: '23:12 · Dual Ping',
        sub: 'KEY-A & KEY-B fired 1 second apart',
        boardPos: { x: 430, y: 410 }
      },
      {
        id: 'suspect_mara',
        kind: 'suspect',
        title: 'Mara Vance',
        sub: 'Alibi: Bar call at 23:12',
        boardPos: { x: 660, y: 410 }
      },
      {
        id: 'suspect_kenji',
        kind: 'suspect',
        title: 'Dr. Kenji Takahashi',
        sub: 'Alibi: In downstairs lab',
        boardPos: { x: 890, y: 410 }
      },
      {
        id: 'suspect_elena',
        kind: 'suspect',
        title: 'Elena Kurosawa',
        sub: 'Alibi: Supports Sato’s audit',
        boardPos: { x: 960, y: 245 }
      }
    ],

    /* Red-string deduction rules: connect pair A + B to unlock a Deduction Node (or bonus link) */
    boardRules: [
      {
        id: 'rule_weapon',
        pair: ['smart_glass', 'vent_relay'],
        unlocks: {
          id: 'ded_no_weapon',
          title: 'DEDUCTION: No Physical Weapon',
          sub: 'The 4-min wipe masked a Halon override that suffocated Sato inside a sealed room.'
        },
        message: 'Breakthrough! No knife or toxin — the lounge itself became the weapon.'
      },
      {
        id: 'rule_dual_key',
        pair: ['mara_badge', 'kenji_fob'],
        unlocks: {
          id: 'ded_dual_key',
          title: 'DEDUCTION: Dual-Key Spoof',
          sub: 'Mara’s balcony latch (KEY-A) + Kenji’s medical fob (KEY-B) merged into an emergency override.'
        },
        message: 'Link confirmed! Two separate alibis combined to arm the override.'
      },
      {
        id: 'rule_trap',
        pair: ['kenji_fob', 'sync_receipt'],
        unlocks: {
          id: 'ded_storm_trap',
          title: 'DEDUCTION: The Storm Trap',
          sub: 'Kenji’s REV-4 cable hijacked Mara’s 23:12 routine during peak barometric seal.'
        },
        message: 'Case cracking open! Kenji wired the storm bridge personally.'
      },
      {
        id: 'rule_trap_alt',
        pair: ['ded_dual_key', 'sync_receipt'],
        unlocks: {
          id: 'ded_storm_trap',
          title: 'DEDUCTION: The Storm Trap',
          sub: 'Kenji’s REV-4 cable hijacked Mara’s 23:12 routine during peak barometric seal.'
        },
        message: 'Case cracking open! The dual-key spoof ran through Kenji’s REV-4 cable.'
      },
      /* Bonus corroborating links (valid, no error spark, small narrative payoff) */
      { pair: ['smart_glass', 'ts_2311'], message: 'Verified: 23:11 wipe hid the incoming DUAL-KEY request.' },
      { pair: ['mara_badge', 'ts_2312'], message: 'Verified: KEY-A fired at 23:12:18.' },
      { pair: ['kenji_fob', 'ts_2312'], message: 'Verified: KEY-B fired at 23:12:19 — 1 second later.' },
      { pair: ['mara_badge', 'suspect_mara'], message: 'Contradiction flagged! Present this badge to Mara.' },
      { pair: ['kenji_fob', 'suspect_kenji'], message: 'Contradiction flagged! Confront Kenji with his medical fob.' },
      { pair: ['elena_ledger', 'suspect_elena'], message: 'Red herring or motive? Confront Elena about Clause 9B.' },
      { pair: ['vent_relay', 'storm_barometer'], message: 'Confirmed: Storm mode locked the glass airtight during the purge.' },
      { pair: ['sato_memo', 'ded_dual_key'], message: 'Sato’s last words predicted the dual-key override!' },
      { pair: ['sato_memo', 'smart_glass'], message: 'Sato knew two partial keys could spoof the system.' },
      { pair: ['sync_receipt', 'suspect_kenji'], message: 'Direct match: K.T. // REV-4 points straight to Kenji.' },
      { pair: ['ded_no_weapon', 'elena_ledger'], message: 'An "automated failure" pays Elena’s foundation ¥4.8B.' }
    ],

    /* Suspects & Branching Interrogation Trees */
    suspects: [
      {
        id: 'mara',
        name: 'Mara Vance',
        role: 'Tech Journalist · Ex-Confidante',
        shortAlibi: 'At the bar taking an editor call at 23:12',
        moodDefault: 'calm',
        accent: '#38e8ff',
        statements: [
          {
            id: 'mara_alibi',
            label: '23:12 Alibi',
            speaker: 'MARA VANCE',
            mood: 'calm',
            lines: [
              'I know how this looks, Detective. Aris asked me here for an off-the-record leak about the AI safety audit.',
              'At 23:12 I was glued to the bar counter, whispering into my earpiece to my editor. I never touched the north balcony door all night.'
            ],
            contradiction: {
              clueIds: ['mara_badge'],
              resultMood: 'defensive',
              stampText: 'CONTRADICTION!',
              stampSub: 'KEY-A LOGGED AT 23:12:18',
              lines: [
                '...Damn it. Fine. Don’t look at me like that.',
                'Yes, I stepped onto the balcony at 23:12 — every Thursday night I take my live drop call out there where the bar mics can’t catch it.',
                'I didn’t kill Aris! Wait — right after my latch clicked, the smart-glass buzzed a *second* override chime from the service side. One second after mine!'
              ],
              unlockNote: 'Mara admits stepping onto the balcony at 23:12 (unwittingly supplying KEY-A) and heard a second chime from the service side.'
            }
          },
          {
            id: 'mara_audit',
            label: 'The Audit',
            speaker: 'MARA VANCE',
            mood: 'calm',
            lines: [
              'Aris was going to publish the red-team logs tomorrow morning. The Foundation’s board was panicking.',
              'If you want motive, ask Elena Kurosawa how much cash her shiny ethics institute burns every quarter.'
            ]
          },
          {
            id: 'mara_storm',
            label: 'Smart-Glass Wipe',
            speaker: 'MARA VANCE',
            mood: 'defensive',
            lines: [
              'I’m a reporter, not a firmware architect. Only one person in this tower writes storm-daemon overrides in his sleep — Kenji Takahashi.'
            ]
          }
        ]
      },
      {
        id: 'kenji',
        name: 'Dr. Kenji Takahashi',
        role: 'Lead Systems Architect',
        shortAlibi: 'Downstairs in the telemetry lab until 23:15',
        moodDefault: 'calm',
        accent: '#f5a64b',
        statements: [
          {
            id: 'kenji_alibi',
            label: 'Lab Alibi',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'calm',
            lines: [
              'A tragedy. Truly. The coastal squall spiked the penthouse barometric bus right as the Halon valve misfired.',
              'My medical telemetry fob never left my lab desk three floors below. I didn’t come near this lounge until the alarm sounded at 23:15.'
            ],
            contradiction: {
              clueIds: ['kenji_fob'],
              resultMood: 'defensive',
              stampText: 'ALIBI CRACKED!',
              stampSub: 'KEY-B PINGED FROM DUMBWAITER',
              lines: [
                'Wait — you pulled that out of the service lift? That’s... someone must have cloned my fob remotely! My encryption key rotates every hour!',
                'I didn’t wire anything in here. Without a physical bridge inside the penthouse, a cloned fob can’t even touch the Halon override bus!'
              ],
              unlockNote: 'Kenji admits his fob triggered KEY-B, but claims it was cloned and insists there was no physical bridge in the lounge.'
            }
          },
          {
            id: 'kenji_bridge',
            label: 'No Bridge Claim',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'defensive',
            lines: [
              'Look around, Detective. Pure glass and slate. No physical tampering, no splice cable, no murder weapon.',
              'Even if two emergency pings arrived at 23:12, the lounge daemon would ignore them without a direct relay cable.'
            ],
            contradiction: {
              clueIds: ['sync_receipt', 'ded_storm_trap'],
              resultMood: 'cornered',
              stampText: 'CHECKMATE!',
              stampSub: 'REV-4 BRIDGE CONFIRMED',
              lines: [
                'No... I set the ferrule to auto-flush—!',
                '...Okay. Fine. The smart-glass wipe was mine. Four minutes of static to erase the handshake.',
                'Aris was about to expose my black-budget autopilot deaths. I knew Mara always took her 23:12 call on the balcony. All I had to do was wait for her badge to arm KEY-A, drop my cardiac spoof down the dumbwaiter for KEY-B, and let the storm seal the glass.',
                'No poison. No blade. Just two harmless alibis stacked inside a hurricane.'
              ],
              unlockNote: 'FULL BREAK: Kenji confesses to wiring the REV-4 bridge and spoofing the dual-key emergency override using Mara’s routine.'
            }
          },
          {
            id: 'kenji_sato',
            label: 'Relationship w/ Sato',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'calm',
            lines: [
              'Aris was brilliant, reckless, and obsessed with publishing incomplete metrics. I argued with him, yes — we all did.'
            ]
          }
        ]
      },
      {
        id: 'elena',
        name: 'Elena Kurosawa',
        role: 'Foundation Chair · Benefactor',
        shortAlibi: 'Supported Sato’s audit; zero gain from his death',
        moodDefault: 'calm',
        accent: '#ff3b5c',
        statements: [
          {
            id: 'elena_motive',
            label: 'No Motive Claim',
            speaker: 'ELENA KUROSAWA',
            mood: 'calm',
            lines: [
              'Spare me the noir theatrics. I funded Dr. Sato’s lab for six years. His AI safety audit was our flagship announcement.',
              'I have zero financial incentive for Aris to die — least of all in an embarrassing facility malfunction.'
            ],
            contradiction: {
              clueIds: ['elena_ledger'],
              resultMood: 'cornered',
              stampText: 'MOTIVE EXPOSED!',
              stampSub: 'CLAUSE 9B — ¥4.8B PAYOUT',
              lines: [
                'Keep your voice down. You don’t understand what bankruptcy looks like at this altitude.',
                'Yes, I amended the rider to pay triple on "automated facility failure." If the audit sank our Series D, the Foundation died overnight.',
                'Wait — I am greedy, Detective, NOT an engineer. I don’t even know what a Halon bus or a dual-key override is! Ask the man who wrote the firmware!'
              ],
              unlockNote: 'Elena confesses to the ¥4.8B insurance amendment (strong red herring), but lacks technical access to execute the override.'
            }
          },
          {
            id: 'elena_alibi',
            label: '23:12 Location',
            speaker: 'ELENA KUROSAWA',
            mood: 'calm',
            lines: [
              'I was on the private elevator descending to my car at 23:10. Security cameras in the lobby will verify I never re-entered before the sirens.'
            ]
          }
        ]
      }
    ],

    /* Act III Final Accusation options */
    accuseMethods: [
      {
        id: 'dual_key_override',
        title: 'Spoofed Dual-Key Override',
        desc: 'Stacked Mara’s KEY-A balcony ping with Kenji’s KEY-B medical spoof during storm seal.',
        correct: true
      },
      {
        id: 'sedative_drink',
        title: 'Poisoned Champagne Glass',
        desc: 'Fast-acting neurotoxin slipped into Sato’s drink before the storm hit.',
        correct: false
      },
      {
        id: 'forced_lock',
        title: 'Forced Exterior Break-In',
        desc: 'Someone breached the north balcony during the squall and vented the room manually.',
        correct: false
      },
      {
        id: 'accident_glitch',
        title: 'Random Storm Firmware Glitch',
        desc: 'Barometric spike accidentally tripped the Halon fire suppression system.',
        correct: false
      }
    ],

    /* Smart context-aware hint ladder */
    hints: [
      { condition: (s) => s.foundClues.length < 4, text: 'Sweep the lounge: check the glowing Window Console, East Climate Panel, North Balcony Door, and Service Dumbwaiter.' },
      { condition: (s) => !s.foundClues.includes('sync_receipt'), text: 'Look low near the floor lamp by the rug edge — there is a hidden cable taped under the velvet.' },
      { condition: (s) => !s.deductions.includes('ded_dual_key'), text: 'Open the Evidence Board and drag a red string between KEY-A Balcony Ping and KEY-B Medical Fob.' },
      { condition: (s) => !s.deductions.includes('ded_storm_trap'), text: 'Connect the REV-4 Sync Cable to Kenji’s Medical Fob (or the Dual-Key Spoof node) on the Board.' },
      { condition: (s) => !s.cracked.includes('mara_alibi'), text: 'Interrogate Mara Vance on her "23:12 Alibi" and present the Balcony Sensor Ping.' },
      { condition: (s) => !s.cracked.includes('kenji_alibi'), text: 'Confront Dr. Kenji Takahashi on his "Lab Alibi" with the Pulse-Spoof Transponder.' },
      { condition: (s) => !s.cracked.includes('kenji_bridge'), text: 'Press Kenji’s "No Bridge Claim" and present the REV-4 Sync Cable (or The Storm Trap deduction).' },
      { condition: () => true, text: 'You have the full truth. Proceed to Act III (Accuse): name Dr. Kenji Takahashi, the Spoofed Dual-Key Override, and cite the Dual-Key/REV-4 proof.' }
    ],

    /* Endings */
    endings: {
      true: {
        kind: 'ending-true',
        badge: 'TRUE CONVICTION',
        title: 'The Dual-Key Alibi',
        suspectId: 'kenji',
        mood: 'cornered',
        text: 'As rain hammers the 88th floor, Kenji Takahashi is led past the shattered glow of the smart-glass console. By proving he wired the REV-4 storm bridge to fuse Mara’s unwitting balcony ping with his spoofed cardiac beacon, you expose the cleanest digital murder Neo-Tokyo has seen in a decade.',
        twist: 'CASE TWIST SOLVED: There was no blade, poison, or intruder. The murder weapon was the penthouse safety system itself — triggered by stacking two ordinary alibis during a coastal storm.'
      },
      frame: {
        kind: 'ending-frame',
        badge: 'FRAME-UP',
        title: 'Rain Washes the Ledger',
        suspectId: 'elena',
        mood: 'defensive',
        text: 'Your warrant lands on the wrong desk. The press feasts on the sensational motive — a ¥4.8B insurance amendment or a journalist’s secret balcony call — while the true architect slips downstairs through the service lift. Months later, a quiet appeals court vacates the conviction.',
        twist: 'MISSED TRUTH: Motive isn’t mechanism. The key lay in combining Mara’s KEY-A balcony ping with Kenji’s KEY-B medical spoof and the REV-4 sync cable hidden under the rug.'
      },
      cold: {
        kind: 'ending-cold',
        badge: 'COLD CASE',
        title: 'Four Minutes of Static',
        suspectId: 'kenji',
        mood: 'calm',
        text: 'Without unbreakable proof or the credibility to hold the room, the District Attorney shelves Case NT-2091-04 as an "unresolved automated failure." Downstairs in the telemetry lab, Dr. Takahashi smiles faintly as the smart-glass resets to crystal clear.',
        twist: 'UNRESOLVED: To lock in a True Conviction, expose both keys on the Evidence Board, break Kenji’s "No Bridge" claim, and indict him for the Spoofed Dual-Key Override.'
      }
    }
  };
})();
