/**
 * GUESS WHO? — Single Source of Truth Case Data Module (Victorian Noir Edition)
 * ---------------------------------------------------------------------------
 * Edit this file to tweak copy, reorder clues, adjust contradiction rules,
 * or drop in a 4th suspect in minutes — no engine edits required!
 */
(function () {
  window.CASE_DATA = {
    meta: {
      caseId: 'VN-1897-04',
      title: 'GUESS WHO?',
      victim: 'Dr. Aris Sato',
      location: 'Gaslamp Medical Annex — 3rd Floor Study',
      realProblem: 'Sorting truth from conflicting stories, rumors, and blame under pressure.',
      howItSolves: 'Turns critical thinking into play: gather primary clues, connect corroborating facts on a red-string board, break contradictions, and protect your credibility before accusing.',
      startingCredibility: 100,
      invalidLinkPenalty: 5,
      wrongPresentPenalty: 12,
      hintPenalty: 5,
      freeHints: 1
    },

    /* 8 Clues mapped to normalized world coordinates (0..1) inside the foggy gaslamp study */
    clues: [
      {
        id: 'oxygen_report',
        title: '23:15 Oxygen Malfunction Report',
        shortTitle: '23:15 Oxygen Report',
        location: 'East Oxygen Manifold',
        time: '23:15',
        icon: 'vent',
        hotspot: { x: 0.93, y: 0.59, label: 'Oxygen Valve', zoom: 1.55 },
        summary: 'The medical researcher was found dead at 23:15, initially ruled an oxygen malfunction in his locked room. Equipment records still tie the apparatus to funder Elena Kurosawa.',
        detail: 'INITIAL RULING: OXYGEN MALFUNCTION\n> ASSET OWNER: E. KUROSAWA\n> NOTE: Valve tampered manually; time of death precedes the 23:11 lock-in.',
        boardPos: { x: 80, y: 70 },
        boardSub: 'Ruled malfunction; tied to funder'
      },
      {
        id: 'journalist_walk',
        title: 'Journalist Firing & 23:06 Walk',
        shortTitle: '23:06 Walk Sighting',
        location: 'Entrance Hall Log',
        time: '23:06',
        icon: 'badge',
        hotspot: { x: 0.12, y: 0.53, label: 'Entrance Door', zoom: 1.5 },
        summary: 'After interviewing the victim about mysterious patient deaths, Mara Vance was fired for "false reports" yet kept interviewing him. She claims a 23:11 call, but staff saw her at the entrance and a witness spotted her walking toward the room at 23:06 (a 5-minute walk).',
        detail: 'WITNESS LOG [23:06]:\n> SUBJECT: M. VANCE (JOURNALIST)\n> ROUTE: Entrance → Room (5 min walk)\n> CONTRADICTS: Claimed 23:11 call',
        boardPos: { x: 310, y: 70 },
        boardSub: 'Fired reporter; 5-min walk at 23:06'
      },
      {
        id: 'friend_elevator',
        title: 'Argument, 1.5h Gap & Elevator Log',
        shortTitle: 'Blackout & Elevator',
        location: 'Window Security Console',
        time: 'Blackout',
        icon: 'terminal',
        hotspot: { x: 0.34, y: 0.54, label: 'Blackout Corridor', zoom: 1.52 },
        summary: 'Colleague Dr. Kenji Takahashi repeatedly told the victim to stop his research and argued with the funder. He was missing from his study for 1.5 hours, and the elevator logged Floor 3 → Floor 1 during the CCTV blackout.',
        detail: 'BLACKOUT AUDIT:\n> CCTV: MANUALLY DISABLED\n> ELEVATOR: FLOOR 3 → FLOOR 1\n> GAP: 1.5 HRS MISSING (K. TAKAHASHI)',
        boardPos: { x: 540, y: 70 },
        boardSub: 'Argue + 1.5h gap + 3F→1F lift'
      },
      {
        id: 'funder_trace',
        title: 'Family Alibi & Lifted Fingerprint',
        shortTitle: 'Console Fingerprint',
        location: 'Workstation Sill',
        time: '23:11',
        icon: 'ledger',
        hotspot: { x: 0.90, y: 0.43, label: 'Annex Window', zoom: 1.5 },
        summary: 'Funder Elena Kurosawa’s family backs her absence after press calls made her distance herself. Yet the console bears a fingerprint trace lifted from her object — planting the frame-up on Kenji as accomplice/culprit.',
        detail: 'FORENSIC TRACE:\n> PRINT: E. KUROSAWA (LIFTED FROM OBJECT)\n> REUSED ACROSS: Building Systems @ 23:11\n> EFFECT: Frames colleague as accomplice.',
        boardPos: { x: 770, y: 70 },
        boardSub: 'Lifted print frames friend/funder'
      },
      {
        id: 'pointed_object',
        title: 'Janitor’s Pointed-Object Note',
        shortTitle: 'Pointed Object',
        location: 'Gaslamp Credenza',
        time: '22:45',
        icon: 'object',
        hotspot: { x: 0.65, y: 0.58, label: 'Shopfront Door', zoom: 1.52 },
        summary: 'The janitor reported a pointed object belonging to funder Elena Kurosawa that had not been there before. It was later discovered to have been moved between rooms during the staging.',
        detail: 'JANITOR NOTE:\n> "That pointed object wasn’t there before tonight. Someone moved it between rooms."',
        boardPos: { x: 80, y: 245 },
        boardSub: 'Funder’s item; moved between rooms'
      },
      {
        id: 'mother_dossier',
        title: 'Sealed Experiment Dossier',
        shortTitle: 'Mother’s Dossier',
        location: 'Desk Beneath Gaslamp',
        time: 'Archive',
        icon: 'slate',
        hotspot: { x: 0.25, y: 0.65, label: 'Crates & Barrels', zoom: 1.55 },
        summary: 'A government-backed dossier proving the victim illegally used the detective’s mother’s body for experiments — and escaped punishment. Motive for revenge and justice.',
        detail: 'CLASSIFIED ARCHIVE:\n> SUBJECT: DETECTIVE’S MOTHER\n> RESEARCHER: DR. A. SATO (PROTECTED)\n> OUTCOME: Zero prosecution.',
        boardPos: { x: 310, y: 245 },
        boardSub: 'Victim used detective’s mother'
      },
      {
        id: 'special_charm',
        title: 'Specially Made Charm & Photo Match',
        shortTitle: 'Special Charm',
        location: 'Floorboard by Rug Edge',
        time: 'Reopened',
        icon: 'charm',
        hotspot: { x: 0.48, y: 0.78, label: 'Dropped Charm', zoom: 1.62 },
        summary: 'A specially made charm dropped inside the room. The janitor identified the detective from a photograph and called the police — the single mistake that unraveled the frame-up.',
        detail: 'REOPENED REPORT:\n> ITEM: SPECIALLY MADE CHARM\n> WITNESS: JANITOR (PHOTO MATCH)\n> REPORTED TO: POLICE',
        boardPos: { x: 540, y: 245 },
        boardSub: 'Janitor matched detective’s photo'
      },
      {
        id: 'recovery_device',
        title: 'Offline Lost-and-Recovery Device',
        shortTitle: 'Recovery Device',
        location: 'Service Alcove',
        time: 'Pre-23:11',
        icon: 'fob',
        hotspot: { x: 0.87, y: 0.82, label: 'Service Grate', zoom: 1.55 },
        summary: 'An offline lost-and-recovery device not linked to the workstation. While main logs were wiped after 23:11, this device quietly stored the detective’s true entry timing.',
        detail: 'OFFLINE CACHE:\n> STATUS: DISCONNECTED FROM WORKSTATION\n> STORED ENTRY: THE DETECTIVE\n> TIMING: BEFORE 23:11 LOCK-IN',
        boardPos: { x: 770, y: 245 },
        boardSub: 'Recorded detective’s real entry'
      }
    ],

    /* Extra anchor nodes on the Evidence Board */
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
        title: '23:11 · Lock-In',
        sub: 'Room locked after victim died earlier',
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
        sub: 'Colleague · Missing 1.5h',
        boardPos: { x: 770, y: 410 }
      },
      {
        id: 'suspect_elena',
        kind: 'suspect',
        title: 'Elena Kurosawa',
        sub: 'Funder · Family backs absence',
        boardPos: { x: 960, y: 245 }
      },
      {
        id: 'suspect_detective',
        kind: 'suspect',
        title: 'The Detective (You)',
        sub: 'Revenge & the frame-up architect',
        boardPos: { x: 960, y: 410 }
      }
    ],

    /* 3 primary red-string deductions + corroborating links */
    boardRules: [
      {
        id: 'rule_planted_frame',
        pair: ['funder_trace', 'pointed_object'],
        unlocks: {
          id: 'ded_planted_frame',
          title: 'DEDUCTION: Planted Frame-Up',
          sub: 'The lifted fingerprint and moved pointed object were deliberately staged to frame the friend and funder.'
        },
        message: 'Breakthrough! The lifted print and moved object prove the frame-up was planted.'
      },
      {
        id: 'rule_staged_timeline',
        pair: ['oxygen_report', 'recovery_device'],
        unlocks: {
          id: 'ded_staged_timeline',
          title: 'DEDUCTION: Staged 23:11 Lock-In',
          sub: 'The victim died earlier; the offline recovery device recorded the detective’s true entry before 23:11.'
        },
        message: 'Timeline broken! The oxygen malfunction and 23:11 lock-in were staged after death.'
      },
      {
        id: 'rule_mirror_truth',
        pair: ['special_charm', 'mother_dossier'],
        unlocks: {
          id: 'ded_mirror_truth',
          title: 'DEDUCTION: The Detective’s Confession',
          sub: 'The dropped charm and mother’s sealed dossier reveal your motive, presence, and betrayal of the room.'
        },
        message: 'In the lamplight, the mirror clears: the killer is you.'
      },
      {
        id: 'rule_mirror_alt',
        pair: ['special_charm', 'recovery_device'],
        unlocks: {
          id: 'ded_mirror_truth',
          title: 'DEDUCTION: The Detective’s Confession',
          sub: 'The dropped charm (photo-matched by the janitor) and offline recovery device seal your entry.'
        },
        message: 'Charm + offline device leave no escape — the culprit is the detective.'
      },
      /* Corroborating links */
      { pair: ['journalist_walk', 'ts_2306'], message: 'Verified: 23:06 walk undercuts Mara’s 23:11 call claim.' },
      { pair: ['journalist_walk', 'suspect_mara'], message: 'Contradiction flagged! Present the 23:06 Walk to Mara.' },
      { pair: ['friend_elevator', 'suspect_kenji'], message: 'Contradiction flagged! Confront Kenji with the 1.5h gap & elevator log.' },
      { pair: ['funder_trace', 'ts_2311'], message: 'Verified: Lifted print used across systems at 23:11.' },
      { pair: ['oxygen_report', 'suspect_elena'], message: 'Equipment tied to Elena — challenge her family alibi.' },
      { pair: ['pointed_object', 'special_charm'], message: 'The janitor reported the pointed object and matched your charm from a photo.' },
      { pair: ['special_charm', 'suspect_detective'], message: 'Direct match: the specially made charm belongs to the detective.' },
      { pair: ['recovery_device', 'suspect_detective'], message: 'The unlinked device stored the detective’s entry time.' },
      { pair: ['mother_dossier', 'suspect_detective'], message: 'Motive confirmed: government-backed experiments on the detective’s mother.' },
      { pair: ['friend_elevator', 'funder_trace'], message: 'CCTV blackout masked the planted fingerprint trace.' }
    ],

    /* Interrogations */
    suspects: [
      {
        id: 'mara',
        name: 'Mara Vance',
        role: 'Journalist · Fired for "False Reports"',
        shortAlibi: 'Claims the victim called her at 23:11',
        moodDefault: 'calm',
        accent: '#d99b43',
        statements: [
          {
            id: 'mara_alibi',
            label: '23:11 Call Claim',
            speaker: 'MARA VANCE',
            mood: 'calm',
            lines: [
              'They fired me for "false reports" after I interviewed him about the patient deaths. I kept interviewing him anyway.',
              'I swear I only lingered because he called me at 23:11. I never approached his room earlier.'
            ],
            contradiction: {
              clueIds: ['journalist_walk'],
              resultMood: 'defensive',
              stampText: 'CONTRADICTION!',
              stampSub: '23:06 WALK · 5-MINUTE ROUTE',
              lines: [
                'All right! Staff saw me at the entrance, and a witness saw me walking toward his room at 23:06 — a five-minute walk.',
                'I lied about the 23:11 call out of panic. By the time I drew near, everything inside was already dead quiet.'
              ],
              unlockNote: 'Mara admits her 23:11 call claim was false after the 23:06 sighting and entrance log.'
            }
          },
          {
            id: 'mara_articles',
            label: 'Published Schedules',
            speaker: 'MARA VANCE',
            mood: 'calm',
            lines: [
              'My articles printed everyone’s schedules and the clinic’s routines in plain ink.',
              'Anyone reading my notes could have timed a blackout and a lock-in down to the minute.'
            ]
          }
        ]
      },
      {
        id: 'kenji',
        name: 'Dr. Kenji Takahashi',
        role: 'Colleague & Friend · Medical Field',
        shortAlibi: 'Claims he stayed inside his study',
        moodDefault: 'calm',
        accent: '#c49a52',
        statements: [
          {
            id: 'kenji_alibi',
            label: 'Missing 1.5 Hours',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'calm',
            lines: [
              'I repeatedly begged him to stop his research after the patient deaths. Yes, I argued with the funder.',
              'Still, I kept to my study all evening. I did not wander the corridors during the blackout.'
            ],
            contradiction: {
              clueIds: ['friend_elevator'],
              resultMood: 'defensive',
              stampText: 'ALIBI CRACKED!',
              stampSub: '1.5H GAP · FLOOR 3 → FLOOR 1',
              lines: [
                'Fine — I was missing from my study for an hour and a half! And the elevator did drop from Floor 3 to Floor 1 during the blackout.',
                'I argued with Elena and left in anger. I did NOT tamper with the oxygen valve or lift her fingerprint!'
              ],
              unlockNote: 'Kenji admits the 1.5-hour gap, argument with Elena, and 3F→1F elevator trip during the blackout.'
            }
          },
          {
            id: 'kenji_frame',
            label: 'Planted Frame-Up',
            speaker: 'DR. KENJI TAKAHASHI',
            mood: 'defensive',
            lines: [
              'The console trace makes me look like the accomplice — or the killer.',
              'Look at the fingerprint lifted from Elena’s object. I never touched those systems.'
            ],
            contradiction: {
              clueIds: ['funder_trace', 'ded_planted_frame'],
              resultMood: 'cornered',
              stampText: 'FRAME-UP EXPOSED!',
              stampSub: 'LIFTED PRINT PLANTED',
              lines: [
                'It was lifted and planted across the building’s workstation to pin this on me!',
                'If I’m being framed with someone else’s object… then the real killer is standing right inside this room.'
              ],
              unlockNote: 'Kenji proves the lifted fingerprint was planted to frame him as the accomplice/culprit.'
            }
          }
        ]
      },
      {
        id: 'elena',
        name: 'Elena Kurosawa',
        role: 'Funder · Former Benefactor',
        shortAlibi: 'Family backs her absence',
        moodDefault: 'calm',
        accent: '#b33939',
        statements: [
          {
            id: 'elena_alibi',
            label: 'Family Alibi',
            speaker: 'ELENA KUROSAWA',
            mood: 'calm',
            lines: [
              'I distanced myself the moment reporters started calling me about the deaths. My family backs my absence completely.',
              'I was not inside this building tonight.'
            ],
            contradiction: {
              clueIds: ['oxygen_report', 'pointed_object'],
              resultMood: 'cornered',
              stampText: 'CONTRADICTION!',
              stampSub: 'EQUIPMENT & OBJECT TIED',
              lines: [
                'Yes, the oxygen equipment still bears my registry, and the janitor reported a pointed object of mine that had never been there before!',
                'Someone *moved* that object between rooms and lifted my print from it. I didn’t kill him — ask the janitor what else he found!'
              ],
              unlockNote: 'Elena is tied to the oxygen equipment and pointed object, insisting it was moved and used to frame her and Kenji.'
            }
          },
          {
            id: 'elena_charm',
            label: 'The Janitor’s Photo Match',
            speaker: 'ELENA KUROSAWA',
            mood: 'defensive',
            lines: [
              'The janitor found a specially made charm dropped beside the rug. He identified its owner from a photograph and called the police.',
              'And there’s an offline lost-and-recovery device unlinked from the workstation… it still holds the true entry time.'
            ]
          }
        ]
      }
    ],

    accuseExtraSuspects: [
      {
        id: 'detective',
        name: 'The Detective (You)',
        role: 'Lead Investigator · Seeking Justice for Your Mother'
      }
    ],

    accuseMethods: [
      {
        id: 'self_frame_up',
        title: 'Disabled CCTV, Rigged Oxygen & Frame-Up',
        desc: 'Used reporter’s articles & schedules, killed victim earlier, moved pointed object, planted lifted print, locked room after 23:11.',
        correct: true
      },
      {
        id: 'oxygen_accident',
        title: 'Accidental Oxygen Malfunction',
        desc: 'The medical oxygen line failed naturally at 23:15.',
        correct: false
      },
      {
        id: 'friend_accomplice',
        title: 'Colleague & Funder Conspiracy',
        desc: 'Dr. Takahashi and Elena jointly rigged the room during the blackout.',
        correct: false
      },
      {
        id: 'reporter_attack',
        title: 'Journalist Retaliation',
        desc: 'Mara entered at 23:06 to retaliate for her firing.',
        correct: false
      }
    ],

    hints: [
      { condition: (s) => s.foundClues.length < 4, text: 'Sweep the foggy study: inspect the Oxygen Valve, Corridor Door, Console & Logs, and Workstation Trace.' },
      { condition: (s) => !s.foundClues.includes('special_charm'), text: 'Check low near the rug edge for the dropped, specially made charm.' },
      { condition: (s) => !s.foundClues.includes('recovery_device'), text: 'Inspect the Service Alcove for the offline lost-and-recovery device.' },
      { condition: (s) => !s.deductions.includes('ded_planted_frame'), text: 'On the Evidence Board, connect Console Fingerprint and Pointed Object to uncover the Planted Frame-Up.' },
      { condition: (s) => !s.deductions.includes('ded_mirror_truth'), text: 'Connect Special Charm with Mother’s Dossier (or Recovery Device) on the Evidence Board.' },
      { condition: (s) => !s.cracked.includes('mara_alibi'), text: 'Challenge Mara’s 23:11 Call Claim using the 23:06 Walk Sighting.' },
      { condition: (s) => !s.cracked.includes('kenji_alibi'), text: 'Challenge Kenji’s Missing 1.5 Hours statement with the Blackout & Elevator log.' },
      { condition: () => true, text: 'In Act III, accuse The Detective (You) with "Disabled CCTV, Rigged Oxygen & Frame-Up" and cite the Special Charm or Offline Recovery Device.' }
    ],

    endings: {
      true: {
        kind: 'ending-true',
        badge: 'CASE SEALED · TRUE CONVICTION',
        title: 'The Empty Chair',
        suspectId: 'empty_chair',
        mood: 'cornered',
        text: 'Using the journalist’s articles and everyone’s schedules, you disabled CCTV, rigged the oxygen malfunction, timed the lock-in after 23:11, moved the pointed object between rooms, and planted the frame-up on your friend — all for revenge and justice after the victim illegally used your mother’s body in government-backed experiments. In the end, the dropped charm matched by the janitor and the offline recovery device unmasked you.',
        epilogue: 'A friend’s hushed warning arrives by night: the case has been reopened and the evidence is surfacing. The gaslamp burns down to amber ash over an empty chair, a folded final note, and a single distant sound fading into the fog.',
        twist: 'CASE SEALED: The truth rests beneath the silence — protecting the others involved while the remaining evidence fades with the night.'
      },
      frame: {
        kind: 'ending-frame',
        badge: 'FRAME-UP',
        title: 'The Friend Takes the Fall',
        suspectId: 'kenji',
        mood: 'defensive',
        text: 'Your warrant seals a wrongful conviction against Dr. Kenji Takahashi — or another innocent caught in the staged web. For a moment, the lifted fingerprint and moved pointed object hold together. Yet days later, the janitor recognizes a specially made charm from a photo and the offline recovery device quietly reveals the true entry timing.',
        epilogue: '',
        twist: 'MISSED TRUTH: The colleague was framed. Return to the Board to connect the lifted print with the moved object, then pair the charm with the offline recovery device.'
      },
      cold: {
        kind: 'ending-cold',
        badge: 'COLD CASE',
        title: 'Buried in the Fog',
        suspectId: 'detective',
        mood: 'calm',
        text: 'Without unbreakable proof — or credibility to hold the inquiry — Case VN-1897-04 is shelved as an unresolved oxygen malfunction. Fog rolls back over the cobblestones, leaving the reopened charm report and offline recovery device waiting in the archive.',
        epilogue: '',
        twist: 'UNRESOLVED: To reach True Conviction, present the Special Charm or Offline Recovery Device and accuse the true architect.'
      }
    }
  };
})();
