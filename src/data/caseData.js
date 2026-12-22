/**
 * GUESS WHO? — Single Source of Truth Case Data Module
 * ----------------------------------------------------
 * Edit this file to tweak copy, reorder clues, adjust contradiction rules,
 * or drop in a 4th suspect in minutes — no engine edits required!
 */
(function () {
  window.CASE_DATA = {
    meta: {
      caseId: 'NT-2091-04',
      title: 'GUESS WHO?',
      victim: 'Dr. Aris Sato',
      location: 'Skyline Residence & Private Clinic — 3F Penthouse',
      startingCredibility: 100,
      invalidLinkPenalty: 5,
      wrongPresentPenalty: 12,
      hintPenalty: 5,
      freeHints: 1
    },

    /* Scene hotspots mapped to normalized world coordinates (0..1) inside the 2.5D lounge */
    clues: [
      {
        id: 'oxygen_rig',
        title: 'Rigged Oxygen Valve',
        shortTitle: 'Oxygen Malfunction',
        location: 'East Climate Panel',
        time: '23:15',
        icon: 'vent',
        hotspot: { x: 0.87, y: 0.36, label: 'Oxygen Valve', zoom: 1.55 },
        summary: 'Dr. Sato was found dead at 23:15, initially ruled an oxygen malfunction in his room. Equipment serial logs still tie the system to his funder, Elena Kurosawa.',
        detail: 'INITIAL RULING: OXYGEN MALFUNCTION\n> ASSET OWNER: E. KUROSAWA (FOUNDATION)\n> FORENSIC FLAG: Valve tampered manually; time of death precedes 23:11.',
        boardPos: { x: 80, y: 70 },
        boardSub: 'Linked to funder; dead before 23:11'
      },
      {
        id: 'witness_2306',
        title: '23:06 Corridor Sighting',
        shortTitle: '23:06 Sighting',
        location: 'North Balcony Entrance',
        time: '23:06',
        icon: 'badge',
        hotspot: { x: 0.14, y: 0.50, label: 'Corridor Entrance', zoom: 1.5 },
        summary: 'Staff saw journalist Mara Vance at the entrance, and a witness spotted her walking toward the doctor’s room at 23:06 — a five-minute walk that undercuts her claim he called her at 23:11.',
        detail: 'WITNESS LOG [23:06]:\n> SUBJECT: M. VANCE (JOURNALIST)\n> PATH: Entrance → Room (5 min walk)\n> CONTRADICTS: Claimed 23:11 call from Dr. Sato',
        boardPos: { x: 310, y: 70 },
        boardSub: '5-min walk breaks 23:11 call alibi'
      },
      {
        id: 'cctv_elevator',
        title: 'CCTV Blackout & Elevator Log',
        shortTitle: 'CCTV & Elevator',
        location: 'Window Security Console',
        time: '22:00–23:15',
        icon: 'terminal',
        hotspot: { x: 0.28, y: 0.42, label: 'Security Console', zoom: 1.48 },
        summary: 'An argument between the colleague and funder occurred during a CCTV blackout. Witnesses say Dr. Takahashi was missing for 1.5 hours, and the elevator moved 3F → 1F during that gap.',
        detail: 'SYSTEM LOG [BLACKOUT]:\n> CCTV: MANUALLY DISABLED\n> ELEVATOR: 3RD FLOOR → 1ST FLOOR\n> GAP: ~90 MIN UNACCOUNTED (K. TAKAHASHI)',
        boardPos: { x: 540, y: 70 },
        boardSub: 'Blackout + 3F→1F elevator move'
      },
      {
        id: 'pointed_object',
        title: 'Funder’s Pointed Object',
        shortTitle: 'Pointed Object',
        location: 'Bar Credenza',
        time: '22:45',
        icon: 'object',
        hotspot: { x: 0.66, y: 0.43, label: 'Bar Credenza', zoom: 1.52 },
        summary: 'The janitor reported a pointed object belonging to funder Elena Kurosawa that had not been there before — and admitted he moved it between rooms while cleaning.',
        detail: 'JANITOR STATEMENT:\n> "That pointed object wasn’t there before tonight. I moved it between rooms before the police sealed the wing."',
        boardPos: { x: 770, y: 70 },
        boardSub: 'Elena’s item; moved by janitor'
      },
      {
        id: 'lifted_print',
        title: 'Lifted Fingerprint Trace',
        shortTitle: 'Lifted Print',
        location: 'Rain Sensor Sill / Terminal',
        time: '23:11',
        icon: 'ledger',
        hotspot: { x: 0.52, y: 0.37, label: 'Workstation Trace', zoom: 1.5 },
        summary: 'Workstation traces show Elena’s fingerprint had been lifted and reused across the building’s systems — casting colleague Dr. Takahashi as an accomplice in a false frame-up.',
        detail: 'BIOMETRIC AUDIT:\n> PRINT: E. KUROSAWA (SYNTHETIC LIFT)\n> USED ON: Access, Climate & Lockout @ 23:11\n> NOTE: Too clean to be accidental.',
        boardPos: { x: 80, y: 245 },
        boardSub: 'Staged print used across systems'
      },
      {
        id: 'mother_file',
        title: 'Sealed Experiment Dossier',
        shortTitle: 'Mother’s Dossier',
        location: 'Victim’s Side Table',
        time: 'Archive',
        icon: 'slate',
        hotspot: { x: 0.50, y: 0.65, label: 'Sealed Dossier', zoom: 1.52 },
        summary: 'Hidden beneath Sato’s case notes: a buried government-protected file proving he illegally used the detective’s mother’s body for experiments — and escaped punishment.',
        detail: 'CLASSIFIED [REDACT-09]:\n> SUBJECT: DETECTIVE’S MOTHER\n> LEAD: DR. A. SATO (IMMUNITY GRANTED)\n> STATUS: Never prosecuted.',
        boardPos: { x: 310, y: 245 },
        boardSub: 'Sato used detective’s mother illegally'
      },
      {
        id: 'detective_charm',
        title: 'Specially Made Charm',
        shortTitle: 'Left-Behind Charm',
        location: 'Under Rug by Lounge Lamp',
        time: 'Reopened',
        icon: 'charm',
        hotspot: { x: 0.36, y: 0.77, label: 'Rug Edge / Charm', zoom: 1.62 },
        summary: 'A specially made charm left behind inside the room. The janitor — who had moved the pointed object between rooms — recognized it from a photo and reported it to the police.',
        detail: 'EVIDENCE TAG // REOPENED CASE:\n> ITEM: CUSTOM ENGRAVED CHARM\n> MATCH: Confirmed from photograph\n> OWNER: THE DETECTIVE',
        boardPos: { x: 540, y: 245 },
        boardSub: 'Janitor matched it to the detective'
      },
      {
        id: 'recovery_device',
        title: 'Offline Recovery Device',
        shortTitle: 'Recovery Device',
        location: 'Service Dumbwaiter',
        time: 'Pre-23:11',
        icon: 'fob',
        hotspot: { x: 0.74, y: 0.57, label: 'Service Alcove', zoom: 1.55 },
        summary: 'An offline lost-and-recovery device disconnected from the main workstation. Unlike the wiped logs, it quietly recorded the detective’s true entry time.',
        detail: 'OFFLINE CACHE [UNSYNCED]:\n> DEVICE: LOST-AND-RECOVERY MODULE\n> ENTRY LOGGED: LEAD DETECTIVE\n> TIME: BEFORE 23:11 ROOM LOCK',
        boardPos: { x: 770, y: 245 },
        boardSub: 'Logged detective’s real entry time'
      }
    ],

    /* Extra anchor nodes shown on the Evidence Board right away */
    boardAnchors: [
      {
        id: 'ts_2306',
        kind: 'timestamp',
        title: '23:06 · 5-Min Walk',
        sub: 'Journalist spotted walking toward room',
        boardPos: { x: 140, y: 410 }
      },
      {
        id: 'ts_2311',
        kind: 'timestamp',
        title: '23:11 · Room Locked',
        sub: 'Locked after Sato was already dead',
        boardPos: { x: 350, y: 410 }
      },
      {
        id: 'suspect_mara',
        kind: 'suspect',
        title: 'Mara Vance',
        sub: 'Journalist · Fired for false reports',
        boardPos: { x: 560, y: 410 }
      },
      {
        id: 'suspect_kenji',
        kind: 'suspect',
        title: 'Dr. Kenji Takahashi',
        sub: 'Colleague · Missing 1.5 hrs',
        boardPos: { x: 770, y: 410 }
      },
      {
        id: 'suspect_elena',
        kind: 'suspect',
        title: 'Elena Kurosawa',
        sub: 'Funder · Backed by family alibi',
        boardPos: { x: 960, y: 245 }
      },
      {
        id: 'suspect_detective',
        kind: 'suspect',
        title: 'You (The Detective)',
        sub: 'Investigator · Or the architect?',
        boardPos: { x: 960, y: 410 }
      }
    ],

    /* Red-string deduction rules */
    boardRules: [
      {
        id: 'rule_frame',
        pair: ['lifted_print', 'pointed_object'],
        unlocks: {
          id: 'ded_false_frame',
          title: 'DEDUCTION: False Frame-Up',
          sub: 'The lifted fingerprint and moved pointed object were staged to frame the funder and colleague.'
        },
        message: 'Breakthrough! Elena’s print was lifted and planted — the case against Kenji is a frame-up.'
      },
      {
        id: 'rule_timeline',
        pair: ['cctv_elevator', 'recovery_device'],
        unlocks: {
          id: 'ded_true_timeline',
          title: 'DEDUCTION: Impossible Entry',
          sub: 'The offline recovery device proves the detective entered before the 23:11 lock during the CCTV blackout.'
        },
        message: 'Wait… the offline device recorded *your* entry time before 23:11.'
      },
      {
        id: 'rule_mirror',
        pair: ['detective_charm', 'mother_file'],
        unlocks: {
          id: 'ded_self_verdict',
          title: 'DEDUCTION: The Mirror Confession',
          sub: 'Your specially made charm and your mother’s sealed dossier reveal motive, means, and presence.'
        },
        message: 'Sitting in your chair, the truth finally hits: you were the killer all along.'
      },
      {
        id: 'rule_mirror_alt',
        pair: ['detective_charm', 'recovery_device'],
        unlocks: {
          id: 'ded_self_verdict',
          title: 'DEDUCTION: The Mirror Confession',
          sub: 'Your specially made charm and the offline recovery device seal your presence at the scene.'
        },
        message: 'The charm and recovery device leave no doubt — the killer is you.'
      },
      /* Corroborating links */
      { pair: ['witness_2306', 'ts_2306'], message: 'Verified: Mara was spotted at 23:06 — a 5-minute walk to the room.' },
      { pair: ['witness_2306', 'suspect_mara'], message: 'Contradiction flagged! Present the 23:06 Sighting to Mara.' },
      { pair: ['cctv_elevator', 'suspect_kenji'], message: 'Contradiction flagged! Confront Kenji with the CCTV & Elevator log.' },
      { pair: ['oxygen_rig', 'suspect_elena'], message: 'Equipment still tied to Elena — confront her about her absence claim.' },
      { pair: ['lifted_print', 'ts_2311'], message: 'Verified: The room was locked after 23:11 using the lifted print.' },
      { pair: ['detective_charm', 'suspect_detective'], message: 'The janitor matched that charm to a photo of yours.' },
      { pair: ['mother_file', 'suspect_detective'], message: 'Revenge and justice — Dr. Sato escaped punishment for using your mother.' },
      { pair: ['recovery_device', 'suspect_detective'], message: 'Disconnected from the workstation, it still remembered you.' },
      { pair: ['oxygen_rig', 'lifted_print'], message: 'The staged malfunction and lifted print were designed to mislead.' },
      { pair: ['pointed_object', 'detective_charm'], message: 'The janitor moved Elena’s object — and spotted your charm.' },
      { pair: ['ded_false_frame', 'ded_self_verdict'], message: 'You used everyone’s schedules to frame them and walk away.' }
    ],

    /* Suspects & Branching Interrogation Trees */
    suspects: [
      {
        id: 'mara',
        name: 'Mara Vance',
        role: 'Journalist · Fired After False Reports',
        shortAlibi: 'Claims the doctor called her at 23:11',
        moodDefault: 'calm',
        accent: '#38e8ff',
        statements: [
          {
            id: 'mara_alibi',
            label: '23:11 Call Claim',
            speaker: 'MARA VANCE',
            mood: 'calm',
            lines: [
              'Yes, I kept interviewing him after my network fired me for false reports. He allegedly asked them to ruin me after those patient deaths.',
              'But I didn’t sneak in there. The doctor called me himself at 23:11 — that’s why I was still anywhere near this building.'
            ],
            contradiction: {
              clueIds: ['witness_2306'],
              resultMood: 'defensive',
              stampText: 'CONTRADICTION!',
              stampSub: 'SPOTTED WALKING AT 23:06',
              lines: [
                'Fine! Staff saw me at the entrance, and a witness spotted me walking toward his room at 23:06 — a five-minute walk.',
                'I lied about the 23:11 call because I didn’t want to look guilty. But when I got near the door, the room was already eerily silent.'
              ],
              unlockNote: 'Mara admits lying about the 23:11 call after being spotted walking toward the room at 23:06.'
            }
          },
          {
            id: 'mara_articles',
            label: 'Her Articles',
            speaker: 'MARA VANCE',
            mood: 'calm',
            lines: [
              'I published every timetable, every clinic schedule, every death cluster I could verify.',
              'Someone who read my articles closely would know exactly where everyone was supposed to be tonight.'
            ]
          }
        ]
      },
      {
        id: 'kenji',
        name: 'Dr. Kenji Takahashi',
        role: 'Colleague & Friend · Same Field',
        shortAlibi: 'Claims he stayed in his study for hours',
        moodDefault: 'calm',
        accent: '#f5a64b',
        statements: [
          {
            id: 'kenji_alibi',
            label: 'Study Alibi',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'calm',
            lines: [
              'Our relationship was strained after the deaths. I urged him repeatedly to stop his research — he wouldn’t listen.',
              'Still, I was inside my study for a long time tonight. I never went down to his wing during the evening.'
            ],
            contradiction: {
              clueIds: ['cctv_elevator'],
              resultMood: 'defensive',
              stampText: 'ALIBI CRACKED!',
              stampSub: 'MISSING 1.5 HRS · 3F → 1F',
              lines: [
                'All right, I wasn’t in my study! I was gone for an hour and a half — and I argued with the funder during the CCTV blackout.',
                'Yes, the elevator moved from the third floor to the first floor in that gap. I was angry, Detective, NOT a killer!'
              ],
              unlockNote: 'Kenji admits a 1.5-hour absence, an argument with Elena during the CCTV blackout, and the 3F→1F elevator trip.'
            }
          },
          {
            id: 'kenji_frame',
            label: 'Accomplice Accusation',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'defensive',
            lines: [
              'The workstation traces make me look like Elena’s accomplice in some elaborate plot.',
              'Look closer at how those fingerprints were used across the building’s systems. That wasn’t us — we were set up.'
            ],
            contradiction: {
              clueIds: ['lifted_print', 'ded_false_frame'],
              resultMood: 'cornered',
              stampText: 'FRAME-UP EXPOSED!',
              stampSub: 'STAGED BIOMETRIC TRACE',
              lines: [
                'Thank God someone finally sees it! Her fingerprint was lifted and replayed across the systems to make it look like we worked together.',
                'Wait… if neither of us disabled the CCTV or locked the room after 23:11, who knew both our schedules well enough to stage this?'
              ],
              unlockNote: 'Kenji realizes the lifted fingerprint was planted to cast him as an accomplice in a false frame-up.'
            }
          }
        ]
      },
      {
        id: 'elena',
        name: 'Elena Kurosawa',
        role: 'Funder · Former Backer',
        shortAlibi: 'Claims she was not there at all',
        moodDefault: 'calm',
        accent: '#ff3b5c',
        statements: [
          {
            id: 'elena_alibi',
            label: 'Not There Claim',
            speaker: 'ELENA KUROSAWA',
            mood: 'calm',
            lines: [
              'I funded him before, yes — until reporters started calling me about dead patients. I grew distant immediately.',
              'Ask my family. I was not there tonight at all. I have nothing to do with that room.'
            ],
            contradiction: {
              clueIds: ['oxygen_rig', 'pointed_object'],
              resultMood: 'cornered',
              stampText: 'CONTRADICTION!',
              stampSub: 'EQUIPMENT & OBJECT LINKED',
              lines: [
                'The oxygen equipment is still registered under my foundation, yes — and fine, the janitor found a pointed object of mine that wasn’t there before!',
                'I didn’t rig the valve! And I certainly didn’t leave my fingerprint on every workstation terminal in the building!'
              ],
              unlockNote: 'Elena is tied to the oxygen equipment and pointed object, yet insists someone lifted her fingerprint to frame her.'
            }
          },
          {
            id: 'elena_janitor',
            label: 'The Janitor’s Report',
            speaker: 'ELENA KUROSAWA',
            mood: 'defensive',
            lines: [
              'Wait — talk to the janitor again. He moved my pointed object between rooms while cleaning.',
              'He also mentioned something else lying in the room… a specially made charm he swears he recognized from a photograph.'
            ]
          }
        ]
      }
    ],

    /* Act III Final Accusation options */
    accuseExtraSuspects: [
      {
        id: 'detective',
        name: 'You (The Detective)',
        role: 'Lead Investigator · Seeking Revenge'
      }
    ],

    accuseMethods: [
      {
        id: 'self_orchestrated',
        title: 'Staged Malfunction & Lifted Print',
        desc: 'Disabled CCTV, killed the doctor earlier, planted Elena’s lifted print, and locked the room after 23:11.',
        correct: true
      },
      {
        id: 'oxygen_accident',
        title: 'Accidental Oxygen Malfunction',
        desc: 'The room’s oxygen equipment failed on its own at 23:15.',
        correct: false
      },
      {
        id: 'funder_colleague_plot',
        title: 'Funder & Colleague Conspiracy',
        desc: 'Elena and Kenji jointly disabled CCTV and rigged the oxygen system.',
        correct: false
      },
      {
        id: 'journalist_revenge',
        title: 'Journalist Retaliation',
        desc: 'Mara slipped in at 23:06 to kill the doctor for ruining her career.',
        correct: false
      }
    ],

    /* Smart context-aware hint ladder */
    hints: [
      { condition: (s) => s.foundClues.length < 4, text: 'Sweep the room: inspect the Oxygen Valve, Corridor Entrance, Security Console, and Bar Credenza.' },
      { condition: (s) => !s.foundClues.includes('detective_charm'), text: 'Check low near the rug edge by the floor lamp — there is a specially made charm left behind.' },
      { condition: (s) => !s.foundClues.includes('recovery_device'), text: 'Check the Service Alcove (dumbwaiter) for the offline lost-and-recovery device.' },
      { condition: (s) => !s.deductions.includes('ded_false_frame'), text: 'On the Evidence Board, link the Lifted Print and the Pointed Object to expose the false frame-up.' },
      { condition: (s) => !s.deductions.includes('ded_self_verdict'), text: 'Connect the Left-Behind Charm with Mother’s Dossier (or the Recovery Device) on the Evidence Board.' },
      { condition: (s) => !s.cracked.includes('mara_alibi'), text: 'Challenge Mara’s "23:11 Call Claim" with the 23:06 Sighting.' },
      { condition: (s) => !s.cracked.includes('kenji_alibi'), text: 'Challenge Kenji’s "Study Alibi" with the CCTV & Elevator log.' },
      { condition: () => true, text: 'In Act III (Accuse), look past the suspects: name Yourself (The Detective), choose "Staged Malfunction & Lifted Print", and cite the Charm, Recovery Device, or Mirror Confession.' }
    ],

    /* Endings */
    endings: {
      true: {
        kind: 'ending-true',
        badge: 'TRUE CONFESSION',
        title: 'The Detective in the Chair',
        suspectId: 'detective',
        mood: 'cornered',
        text: 'Days later, sitting alone in your chair, the pieces finally lock into place: you were the killer. Using Mara’s articles and everyone’s schedules, you disabled the CCTV, rigged the oxygen malfunction, planted Elena’s lifted fingerprint to frame Kenji, and locked the room after 23:11 — though Dr. Sato had already been dead much longer. When a friend warned you the case had reopened over the charm the janitor recognized and the offline recovery device that recorded your entry, you reached for your gun in the quiet rain — choosing to end your own life to protect the others involved and bury the remaining evidence.',
        twist: 'TRUTH REVEALED: Motive was revenge and justice after the doctor illegally used your mother’s body for experiments under government protection and escaped punishment.'
      },
      frame: {
        kind: 'ending-frame',
        badge: 'FALSE FRAME-UP',
        title: 'Wrongful Conviction',
        suspectId: 'kenji',
        mood: 'defensive',
        text: 'The warrant seals a lie. The journalist, colleague, or funder takes the fall based on staged traces and convenient contradictions — while the lifted fingerprint and moved pointed object hide the real architect. Days later, the janitor recognizes a specially made charm from a photo and the offline recovery device surfaces anyway.',
        twist: 'MISSED TRUTH: The colleague was cast as an accomplice in a false frame-up. Re-examine the charm, your mother’s sealed dossier, and the offline recovery device.'
      },
      cold: {
        kind: 'ending-cold',
        badge: 'COLD CASE',
        title: 'Reopened After 23:15',
        suspectId: 'detective',
        mood: 'calm',
        text: 'The case stalls as an unexplained oxygen malfunction in a locked room. For a few quiet days, it looks like the truth will stay buried behind the CCTV blackout. Yet down in evidence storage, an offline lost-and-recovery device and a specially made charm wait for someone to look closer.',
        twist: 'UNRESOLVED: To unlock the True Confession, connect the charm with the sealed dossier or recovery device and confront the killer in Act III.'
      }
    }
  };
})();
