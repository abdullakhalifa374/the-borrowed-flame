import { DialogueLine, DialogueScript, GameState } from '../types';

export const DIALOGUES: Record<string, DialogueScript> = {
  // ================= PROLOGUE =================
  intro_awakening: {
    id: 'intro_awakening',
    lines: (state: GameState): DialogueLine[] => [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Cold seawater pools around your knees. The rotting wharf planks above you gave way in the squall.',
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'sad',
        text: 'Ugh... my shoulder. Another delivery ruined. I can\'t even cross a pier without falling through it...',
      },
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Half-submerged beside your hand lies an antique brass lantern. A hairline crack splits its glass, and yet a calm golden-blue flame burns inside it, untouched by the water.',
        effect: 'flash_gold',
      },
      {
        speaker: '???',
        voice: 'auren',
        expression: 'warm',
        text: state.flags['ng_plus_run']
          ? '...Wait. Why do your fingers already know the curve of this handle? Pick me up gently, friend. My ribs are still sore from the last century.'
          : '...Careful there. Pick me up by the handle, not the glass. My ribs are still sore from the last century.',
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'surprised',
        text: 'W-what?! Did the lantern just talk?!',
        effect: 'shake',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'Easy, little courier. Breathe. My name is Auren... or at least, that is the only word that didn\'t wash away down here.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'neutral',
        text: 'You took a hard fall. When you grabbed the lantern, our flames tangled together. Until we find out why the Vale\'s five bells went silent and why the sky stopped moving, it seems I am your passenger.',
        unlockLore: ['lore_brass_vessel'],
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'First, let\'s get out of this flooded cellar. Climb the stone stairs north to the Drowned Wharf and speak with Old Maren. Use Soul Sight whenever you sense hidden marks, speak with me anytime, or open Tasks to check your path.',
        setFlags: ['seen_intro'],
      },
    ],
  },

  // ================= SHRINES & FAST TRAVEL =================
  shrine_rest: {
    id: 'shrine_rest',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'The brazier rests cool and peaceful beneath the warm morning sun. There is no need to ward off the dusk anymore.',
          },
        ];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'You hold your chilled hands above the glowing brazier. Warmth settles into your chest, and your journey is safely remembered.',
          effect: 'heal',
          delta: { hp: 999 },
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'warm',
          text:
            state.invokeCount >= 4
              ? 'Take a slow breath, Nio. You\'re carrying a lot... and I\'m glad I\'m here to take the weight off your shoulders.'
              : 'Warmth returns quickly when you stop running for a minute. Ready when you are, Nio.',
        },
      ];
    },
  },

  ferry_to_cathedral: {
    id: 'ferry_to_cathedral',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'A quiet wooden skiff floats patiently at the pier\'s edge, tethered to the Sunken Cathedral.',
        choices: [
          { text: 'Row back to the Sunken Cathedral', next: 'ferry_go_cathedral' },
          { text: 'Stay at the Wharf for now' },
        ],
      },
    ],
  },
  ferry_go_cathedral: {
    id: 'ferry_go_cathedral',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Oars dip softly into the starlit tide...',
        teleport: { room: 'cathedral_nave', x: 680, y: 565 },
      },
    ],
  },
  ferry_to_wharf: {
    id: 'ferry_to_wharf',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'A wooden skiff rests in the shallow nave water. You could return to the Drowned Wharf to visit old friends or search for missed memories.',
        choices: [
          { text: 'Return to the Drowned Wharf', next: 'ferry_go_wharf' },
          { text: 'Stay in the Cathedral' },
        ],
      },
    ],
  },
  ferry_go_wharf: {
    id: 'ferry_go_wharf',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The skiff glides quietly back toward the harbor...',
        teleport: { room: 'wharf_pier', x: 960, y: 425 },
      },
    ],
  },

  // ================= CELLAR & WHARF INSPECTIONS / NPCS =================
  inspect_cellar_crates: {
    id: 'inspect_cellar_crates',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Salt-bleached crates stamped with the seal of the Old Harbor. Inside: tarnished brass lamp fittings and dried lavender.',
      },
    ],
  },
  inspect_cellar_tablet: {
    id: 'inspect_cellar_tablet',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Carved into the damp stone: "To every Toll-Keeper: five bells turn the dusk into dawn. Leave even one unrung, and the tide remembers what it should forgive."',
        unlockLore: ['lore_toll_keepers'],
      },
    ],
  },
  inspect_cellar_mural: {
    id: 'inspect_cellar_mural',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'surprised',
        text: 'There, through my sight. That chalk sigil is my handwriting... "If anyone finds this lamp, do not let the dusk keep you."',
        effect: 'whisper',
        unlockLore: ['lore_toll_keepers'],
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'neutral',
        text: 'You wrote a warning to yourself?',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'Or to whoever picked me up after I forgot.',
      },
    ],
  },
  inspect_maren_boat: {
    id: 'inspect_maren_boat',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The cedar hull is planed impossibly smooth, worn thin from decades of sanding the exact same boards.',
        unlockLore: ['lore_maren_boat'],
      },
    ],
  },
  inspect_pier_sign: {
    id: 'inspect_pier_sign',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: '"EAST → Whispering Reedmere & Ashen Village of Lyr. Beware the marsh fog after dusk." Underneath, someone scratched: "(It is always after dusk.)"',
      },
    ],
  },
  inspect_pier_mural: {
    id: 'inspect_pier_mural',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Glowing in Soul Sight along the seawall: "The harbor waited for forty-three boats the night the Quiet Rain began. Twenty-one returned."',
        effect: 'whisper',
        unlockLore: ['lore_quiet_rain'],
      },
    ],
  },
  npc_maren_talk: {
    id: 'npc_maren_talk',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Old Maren',
            voice: 'maren',
            expression: 'warm',
            text: 'Look at that sunlight on the cedar, kid. First morning I\'ve seen in forty years... and would you believe it? I finally drove the last nail in.',
          },
          {
            speaker: 'Old Maren',
            voice: 'maren',
            expression: 'warm',
            text: 'I\'m launching her at noon. Not to chase what\'s gone, just to see what\'s past the breakwater. Thank you, Nio.',
          },
        ];
      }
      if (state.flags['boss_drift_soothed']) {
        return [
          {
            speaker: 'Old Maren',
            voice: 'maren',
            expression: 'warm',
            text: 'Heard that first bell toll out in the reeds... strange thing. My hands stopped shaking for the first time in years.',
          },
          {
            speaker: 'Old Maren',
            voice: 'maren',
            expression: 'neutral',
            text: 'Maybe I don\'t need to sand this plank a thousandth time after all. Walk safe up to Lyr, kid.',
          },
        ];
      }
      if (state.flags['boss_drift_shattered']) {
        return [
          {
            speaker: 'Old Maren',
            voice: 'maren',
            expression: 'sad',
            text: 'Something cracked out in the marsh. The wind smells like iron now. Whatever you did out there... was it really the only way?',
          },
        ];
      }
      return [
        {
          speaker: 'Old Maren',
          voice: 'maren',
          expression: 'neutral',
          text: 'Hmph. You\'re soaked to the ribs, Nio. Fell through the south pilings again?',
        },
        {
          speaker: 'Nio',
          voice: 'nio',
          expression: 'sad',
          text: 'The boards gave out... Maren, are you still working on that cedar hull?',
        },
        {
          speaker: 'Old Maren',
          voice: 'maren',
          expression: 'sad',
          text: 'A boat\'s never finished till every seam is true. My boy told me he\'d take her out once the rain cleared. So I keep planing.',
          unlockLore: ['lore_maren_boat'],
        },
        {
          speaker: 'Old Maren',
          voice: 'maren',
          expression: 'neutral',
          text: 'Wait... that brass lantern you\'re holding. Haven\'t seen Keeper-work since I was small. Something restless has been rattling chains out in Reedmere to the east. Keep your flame close.',
        },
      ];
    },
  },

  // ================= REEDMERE & BELL 1 =================
  inspect_reed_bridge_hint: {
    id: 'inspect_reed_bridge_hint',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'An old stone marker at the edge of the flooded chasm: "Where mortal timber rotted, the Keeper\'s memory still holds weight."',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'Toggle Soul Sight, Nio! Let my light lay down the phantom planks so we can cross.',
      },
    ],
  },
  boss_drift_intro: {
    id: 'boss_drift_intro',
    lines: [
      {
        speaker: 'The Drift-Warden',
        voice: 'spirit',
        expression: 'sad',
        text: 'Clank... clank... Who walks the marsh? Have you seen the ferry? Tell them to wait...!',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'determined',
        text: 'Steady, Nio! It\'s an Echo, a memory too heavy to sink. Glide around the Astrolabe: stand in Emerald chimes to illuminate its memory, Amber chimes to strike, or trigger Auren Shift to let me step forward!',
        startBattle: 'drift_warden',
      },
    ],
  },
  post_drift_soothe: {
    id: 'post_drift_soothe',
    lines: [
      {
        speaker: 'The Drift-Warden',
        voice: 'spirit',
        expression: 'warm',
        text: 'The harbor light... yes, I remember the way back now. Thank you... little lamplighter.',
        effect: 'flash_gold',
      },
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Its rusted chains dissolve into warm harbor mist, drifting peacefully out toward the sea.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'You listened to it instead of just swinging. That takes more courage than people think, Nio. Now go, ring the Bell of Arrival.',
      },
    ],
  },
  post_drift_shatter: {
    id: 'post_drift_shatter',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The iron frame fractures with a hollow metallic sigh and sinks beneath the black reeds.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: '...It is quiet now. Though I wonder if breaking a grieving thing truly lets it rest. The Bell of Arrival is clear.',
      },
    ],
  },
  interact_bell_1: {
    id: 'interact_bell_1',
    lines: (state: GameState): DialogueLine[] => {
      if (!state.flags['boss_drift_done']) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'The Bell of Arrival hangs silent, tangled in the Drift-Warden\'s restless fog.',
          },
        ];
      }
      if (state.flags['bell_1_rung']) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'The Bell of Arrival hums softly in the breeze. Its note still lingers over the reeds.',
          },
        ];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'You lift the heavy bronze clapper and strike the Bell of Arrival. A deep, clear chord rolls across the marsh, parting the northern mist.',
          effect: 'bell_toll',
          ringBell: 1,
          setFlags: ['bell_1_rung'],
          unlockLore: ['lore_five_bells'],
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'surprised',
          text: 'Oh... I remember that sound! Five bells in a single chord. Four left. The path north to Lyr is open.',
        },
      ];
    },
  },
  locked_reed_gate: {
    id: 'locked_reed_gate',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'neutral',
        text: 'The northern mist is too thick to pass while the First Bell stays silent. Let\'s tend to the Bell of Arrival first.',
      },
    ],
  },

  // ================= VILLAGE OF LYR =================
  inspect_lyr_well: {
    id: 'inspect_lyr_well',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Copper coins gleam at the dry bottom of the well. Every single one bears the same scratched wish: "Let tomorrow wait."',
      },
    ],
  },
  inspect_chalk_sun: {
    id: 'inspect_chalk_sun',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'A giant lopsided yellow sun drawn in bright chalk across the cobblestones, complete with smiling rays.',
      },
    ],
  },
  inspect_lyr_sign: {
    id: 'inspect_lyr_sign',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'WEST: Talia\'s Teahouse | NORTH: Corin\'s Archive | EAST (South Arch): Banquet Hall | EAST (North Arch): Clockwork Viaduct.',
      },
    ],
  },
  npc_pip_talk: {
    id: 'npc_pip_talk',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Pip',
            voice: 'pip',
            expression: 'warm',
            text: 'Nio! Nio!! Look up!! The real one is SO much bigger than my chalk drawing!!',
          },
          {
            speaker: 'Pip',
            voice: 'pip',
            expression: 'warm',
            text: 'And it\'s warm on my nose! Did you and your lantern friend do that?!',
          },
        ];
      }
      if (state.bellsRung.length >= 3) {
        return [
          {
            speaker: 'Pip',
            voice: 'pip',
            expression: 'warm',
            text: 'Nio!! The clouds over the harbor flickered golden just a second ago! Did you see?! I think the real sun heard your bells!',
          },
        ];
      }
      return [
        {
          speaker: 'Pip',
          voice: 'pip',
          expression: 'warm',
          text: 'Hey Nio! Look what I drew! Grandpa says there used to be a bright golden lantern in the sky that moved all the way across!',
        },
        {
          speaker: 'Nio',
          voice: 'nio',
          expression: 'warm',
          text: 'That\'s a really good sun, Pip. Why did you give it eyebrows?',
        },
        {
          speaker: 'Pip',
          voice: 'pip',
          expression: 'neutral',
          text: 'So it looks brave! Grown-ups here are always scared of morning. They say if night ends, things change. Do you think change is always bad, Nio?',
          choices: [
            {
              text: '"Change hurts sometimes, but it lets new things grow."',
              next: 'pip_reply_hope',
              delta: { empathy: 1, resolve: 1 },
            },
            {
              text: '"I understand why they\'re scared. Losing things is hard."',
              next: 'pip_reply_gentle',
              delta: { empathy: 1 },
            },
            {
              text: '"If it stayed like this forever, nobody would ever grow up."',
              next: 'pip_reply_bold',
              delta: { resolve: 1 },
            },
          ],
        },
      ];
    },
  },
  pip_reply_hope: {
    id: 'pip_reply_hope',
    lines: [
      { speaker: 'Pip', voice: 'pip', expression: 'warm', text: 'Yeah! Like flowers! You can\'t bloom in the dark forever!' },
      { speaker: 'Auren', voice: 'auren', expression: 'sad', text: '...A child with a piece of chalk saw it faster than I did.' },
    ],
  },
  pip_reply_gentle: {
    id: 'pip_reply_gentle',
    lines: [
      { speaker: 'Pip', voice: 'pip', expression: 'neutral', text: 'Yeah... Talia cries when she thinks nobody is looking. Maybe morning won\'t erase them, though. Right?' },
    ],
  },
  pip_reply_bold: {
    id: 'pip_reply_bold',
    lines: [
      { speaker: 'Pip', voice: 'pip', expression: 'warm', text: 'Whoa, I\'d stay eight years old forever! No way, I want to be tall enough to reach the cookie jar!' },
    ],
  },

  inspect_two_cups: {
    id: 'inspect_two_cups',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Two porcelain cups steam softly across from one another. Only one chair has scuffed legs.',
        unlockLore: ['lore_talia_cups'],
      },
    ],
  },
  inspect_teahouse_letter: {
    id: 'inspect_teahouse_letter',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Revealed by Soul Sight behind a pressed-flower frame: "Dear Talia, if the fever takes me, drink both cups on winter nights. Don\'t leave the kettle burning for a ghost."',
        effect: 'whisper',
        setFlags: ['found_talia_letter'],
        unlockLore: ['lore_talia_cups'],
      },
    ],
  },
  npc_talia_talk: {
    id: 'npc_talia_talk',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Talia',
            voice: 'talia',
            expression: 'warm',
            text: 'Good morning, Nio... Oh, how strange and lovely it feels to say "morning." I put the second cup on the shelf beside her photograph.',
          },
          {
            speaker: 'Talia',
            voice: 'talia',
            expression: 'warm',
            text: 'Come sit whenever you like. There\'s fresh honey-mint tea, the first new leaves we\'ve harvested in years.',
          },
        ];
      }
      if (state.teaCount < state.maxTea) {
        return [
          {
            speaker: 'Talia',
            voice: 'talia',
            expression: 'warm',
            text: 'Come in out of the ash, Nio. Your flask is running low. Let me fill it with warm chamomile. Keep your hands steady out there.',
            delta: { tea: 4, hp: 999 },
            effect: 'heal',
          },
          {
            speaker: 'Talia',
            voice: 'talia',
            expression: 'sad',
            text:
              state.flags['found_talia_letter']
                ? 'You noticed the old note behind my pressed flowers, didn\'t you? I read it every winter and still couldn\'t put the second cup away... maybe soon.'
                : state.flags['boss_hearth_soothed']
                ? 'When the Bell of Warmth rang in the Banquet Hall, I felt like I could breathe again. Thank you for being gentle with what was left in there.'
                : 'If you go east to the Banquet Hall... please be kind. Whatever still guards that table was built out of love before it turned to smoke.',
          },
        ];
      }
      return [
        {
          speaker: 'Talia',
          voice: 'talia',
          expression: 'warm',
          text: state.flags['found_talia_letter']
            ? 'Your tea flask is full, dear. Thank you for reading her note gently... it feels lighter knowing someone else remembers her voice too.'
            : 'Your tea flask is full, dear. Sit by the kettle anytime you grow tired. Even brave people need somewhere warm to put their coats down.',
        },
      ];
    },
  },

  inspect_archive_shelves: {
    id: 'inspect_archive_shelves',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Rows of identical ledger pages, every single entry dated "Autumn 14th, Evening."',
      },
    ],
  },
  inspect_archive_bells: {
    id: 'inspect_archive_bells',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: '"The Five Bells: Arrival at the Marsh, Warmth in Lyr, Hours on the Viaduct, Names in the Orchard, and the Great Bell upon the Quiet Sea."',
        unlockLore: ['lore_five_bells'],
      },
    ],
  },
  inspect_ledger_stillness: {
    id: 'inspect_ledger_stillness',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Behind a phantom shelf lies an ash-signed petition from every family in Lyr: "Keeper Auren, do not ring the fifth bell. Hold the twilight for us. We cannot bear to wake without them."',
        effect: 'whisper',
        unlockLore: ['lore_hearth_oath'],
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: '...My name is on the bottom of that page. "Witnessed and granted." Nio... I didn\'t fail to stop the dusk. I was the one who promised them it would stay.',
        setFlags: ['discovered_petition'],
      },
    ],
  },
  npc_corin_talk: {
    id: 'npc_corin_talk',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Archivist Corin',
            voice: 'corin',
            expression: 'warm',
            text: 'I opened a brand-new ledger this morning, Nio! At the top of page one I wrote: "Autumn 15th." My hand shook the whole time.',
          },
        ];
      }
      const loreCount = state.loreUnlocked.length;
      const shardCount = state.shardsFound.length;
      return [
        {
          speaker: 'Archivist Corin',
          voice: 'corin',
          expression: 'neutral',
          text: `Ah, young Nio. You have catalogued ${loreCount} of 16 Constellation memories and gathered ${shardCount} Memory Shards so far.`,
        },
        {
          speaker: 'Archivist Corin',
          voice: 'corin',
          expression: 'warm',
          text:
            state.flags['discovered_petition']
              ? 'So you found the Ledger of Stillness behind the false shelf... I sealed it there myself years ago. I was ashamed to admit we were the ones who begged the Keeper to stop the sky.'
              : loreCount >= 10
              ? 'Remarkable... with what you know now, even the bricked seal beneath the Sunken Cathedral would recognize your lantern.'
              : 'Open your Constellation Journal anytime to study the stars you have lit. People think the Long Dusk was a monster\'s curse. I suspect the truth sits much closer to our own hearts.',
        },
      ];
    },
  },

  inspect_banquet: {
    id: 'inspect_banquet',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Twelve silver spoons, twelve folded napkins, and candle stubs melted into tall ivory towers.',
      },
    ],
  },
  boss_hearth_intro: {
    id: 'boss_hearth_intro',
    lines: [
      {
        speaker: 'The Hearth-Keeper\'s Regret',
        voice: 'spirit',
        expression: 'sad',
        text: 'Sit down! Don\'t leave! The broth is still hot! Nobody leaves until everyone comes back to the table!',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'determined',
        text: 'Careful, Nio, its coals burn hot. Remember, stand in Emerald chimes to reach its heart, or use Auren Shift if the flames overwhelm you.',
        startBattle: 'hearth_regret',
      },
    ],
  },
  post_hearth_soothe: {
    id: 'post_hearth_soothe',
    lines: [
      {
        speaker: 'The Hearth-Keeper\'s Regret',
        voice: 'spirit',
        expression: 'warm',
        text: 'The plates are clean... the hearth can sleep now. Goodnight, everyone...',
        effect: 'flash_gold',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'That was gentler than anything I could have done with force, Nio. Go ring the Bell of Warmth.',
      },
    ],
  },
  post_hearth_shatter: {
    id: 'post_hearth_shatter',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The wax giant collapses into gray soot, scattering across the empty dinner plates.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'The room feels colder now than before... Let\'s ring the bell and move on.',
      },
    ],
  },
  interact_bell_2: {
    id: 'interact_bell_2',
    lines: (state: GameState): DialogueLine[] => {
      if (!state.flags['boss_hearth_done']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'Heat shimmers around the Bell of Warmth. You cannot reach it yet.' }];
      }
      if (state.flags['bell_2_rung']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'The Bell of Warmth glows softly like dying hearth embers.' }];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'The Bell of Warmth rings out, round, tender, and steady. Far to the northeast, the iron portcullis to the Clockwork Viaduct lifts with a groan.',
          effect: 'bell_toll',
          ringBell: 2,
          setFlags: ['bell_2_rung'],
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'warm',
          text: 'Two bells awake. The way east to the Clockwork Viaduct is open. Listen closely when the rain starts.',
        },
      ];
    },
  },
  locked_viaduct_gate: {
    id: 'locked_viaduct_gate',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The Viaduct portcullis is rusted shut. Only the resonance of Lyr\'s Bell of Warmth in the Banquet Hall can stir its counterweights.',
      },
    ],
  },

  // ================= CLOCKWORK VIADUCT =================
  inspect_stopped_gear: {
    id: 'inspect_stopped_gear',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'A giant bronze cog frozen beneath rainwater. Its teeth show scrape marks where someone intentionally jammed an iron pin.',
      },
    ],
  },
  inspect_quiet_rain_tablet: {
    id: 'inspect_quiet_rain_tablet',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'A rain-washed memorial plaque: "In memory of the Year of Quiet Rain, when thirty days fell without thunder, and half the valley walked past the tide."',
        unlockLore: ['lore_quiet_rain'],
      },
    ],
  },
  npc_sable_talk: {
    id: 'npc_sable_talk',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Sable',
            voice: 'sable',
            expression: 'warm',
            text: 'Hah! I have to redraw EVERY map of the Vale now that shadows actually move across the ground! Best problem I\'ve ever had.',
          },
        ];
      }
      return [
        {
          speaker: 'Sable',
          voice: 'sable',
          expression: 'warm',
          text: 'Whoa, another living soul out on the arches! Careful, my ink\'s barely dry. I\'m Sable. I map things that don\'t want to stay mapped.',
        },
        {
          speaker: 'Sable',
          voice: 'sable',
          expression: 'neutral',
          text: 'Interesting lantern you\'ve got. Funny thing, from where I\'m sitting, you cast TWO shadows against the wet stone.',
        },
        {
          speaker: 'Nio',
          voice: 'nio',
          expression: 'surprised',
          text: 'You can see Auren?!',
        },
        {
          speaker: 'Sable',
          voice: 'sable',
          expression: 'warm',
          text: 'Just the outline. Listen: the Gallery east of here is sealed by three bronze chimes. Use whatever trick your lantern has: there\'s hidden sheet music painted above the arches!',
        },
      ];
    },
  },
  inspect_chime_hint: {
    id: 'inspect_chime_hint',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Carved into the Tuner\'s Stone: "Begin in the deep where we arrive, reach for the sky where memory stays, and settle in the middle where a human heart beats."',
        unlockLore: ['lore_chime_prayer'],
      },
    ],
  },
  inspect_chime_solution: {
    id: 'inspect_chime_solution',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'Look at the glowing notes above the arch: Low (Left), then High (Right), then Middle (Center). Ring them in that order!',
        unlockLore: ['lore_chime_prayer'],
      },
    ],
  },
  locked_chime_gate: {
    id: 'locked_chime_gate',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The bronze gate waits for the three-note Viaduct Chord. Inspect the stone or use Soul Sight above the chimes.',
      },
    ],
  },
  inspect_span_mural: {
    id: 'inspect_span_mural',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'That torn hem of blue cloth... I remember standing on this bridge during the rain. People grabbed my coat and begged me not to let the night end.',
        effect: 'whisper',
        unlockLore: ['lore_auren_sin'],
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'I thought I was strong enough to carry everyone\'s grief at once. Look how foolish I was.',
      },
    ],
  },
  boss_orin_intro: {
    id: 'boss_orin_intro',
    lines: [
      {
        speaker: 'Orin, the Pendulum Sentinel',
        voice: 'orin',
        expression: 'determined',
        text: 'Step back from the gear! It is five minutes to midnight! If the hand moves, she walks off the bridge and never comes back!',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'Orin... he was Lyr\'s watchmaker. He froze his own heart right beside the clocktower. Stand steady, Nio!',
        startBattle: 'orin_sentinel',
      },
    ],
  },
  post_orin_soothe: {
    id: 'post_orin_soothe',
    lines: [
      {
        speaker: 'Orin',
        voice: 'orin',
        expression: 'warm',
        text: 'Twelve o\'clock... ah. Even after midnight strikes, I can still see her laughing in the rain. Thank you... for not letting me stay trapped in that second.',
        effect: 'flash_gold',
      },
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Orin gently pulls the iron wedge from the gear. The clock hand ticks forward once, calm and clear, as his spirit fades into silver rain.',
      },
    ],
  },
  post_orin_shatter: {
    id: 'post_orin_shatter',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The iron pendulum snaps in two, plunging into the mist below. The clocktower falls dead silent.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'You forced the clock to move... but he didn\'t get to say goodbye. Go ring the Bell of Hours.',
      },
    ],
  },
  interact_bell_3: {
    id: 'interact_bell_3',
    lines: (state: GameState): DialogueLine[] => {
      if (!state.flags['boss_orin_done']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'The swinging pendulum bars you from the Bell of Hours.' }];
      }
      if (state.flags['bell_3_rung']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'The Bell of Hours resonates steadily with the ticking rain.' }];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'You strike the Bell of Hours. Its resonant chord cuts cleanly through the storm, unlocking the high stone stairway north to the Glass Orchard.',
          effect: 'bell_toll',
          ringBell: 3,
          setFlags: ['bell_3_rung'],
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'neutral',
          text: 'Three bells... Nio, my memories are coming back faster now. And I\'m not sure you\'re going to like what waits in the Orchard.',
        },
      ];
    },
  },
  locked_orchard_gate: {
    id: 'locked_orchard_gate',
    lines: [{ speaker: 'Narrator', voice: 'narrator', text: 'The northern stairs are sealed until the Bell of Hours rings.' }],
  },

  // ================= GLASS ORCHARD =================
  inspect_fruit_1: {
    id: 'inspect_fruit_1',
    lines: [
      {
        speaker: 'Memory Echo',
        voice: 'talia',
        expression: 'warm',
        text: '"Hang the paper lanterns higher, Auren! Even the children from the wharf came up for the harvest bells tonight!"',
        effect: 'whisper',
        unlockLore: ['lore_orchard_glass'],
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'warm',
        text: 'The valley used to be so loud and bright...',
      },
    ],
  },
  inspect_fruit_2: {
    id: 'inspect_fruit_2',
    lines: [
      {
        speaker: 'Memory Echo',
        voice: 'maren',
        expression: 'sad',
        text: '"Don\'t ring the fifth bell, Keeper! Please! If tomorrow starts, we have to bury them and go home to empty rooms!"',
        effect: 'whisper',
        unlockLore: ['lore_quiet_rain'],
      },
    ],
  },
  inspect_fruit_auren_1: {
    id: 'inspect_fruit_auren_1',
    lines: [
      {
        speaker: 'Memory Echo',
        voice: 'auren',
        expression: 'sad',
        text: '"If the brass vessel holds a Keeper\'s flame instead of oil... then evening cannot turn. Forgive me, Lyra. I can\'t bear to watch them break."',
        effect: 'flash_gold',
        unlockLore: ['lore_auren_sin'],
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'surprised',
        text: 'Auren... you sealed yourself in the lantern on purpose?! To freeze the sky for them?!',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'Yes. And then I sank under the wharf, forgot my own name, and left everyone frozen in their grief for a hundred years. Some savior I turned out to be.',
      },
    ],
  },
  inspect_fruit_auren_2: {
    id: 'inspect_fruit_auren_2',
    lines: (state: GameState): DialogueLine[] => [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Inside the cracked crystal hangs a vision of your own journey. Every time Auren\'s golden shield flared in front of you, a pale silver rib of Auren\'s ember crumbled into ash.',
        effect: 'whisper',
        unlockLore: ['lore_borrowed_cost'],
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'sad',
        text:
          state.invokeCount > 0
            ? 'Wait... every time I called on you to fight for me, it was burning you away?! Why didn\'t you tell me?!'
            : 'Wait... if I borrow your flame too much, it burns away what\'s left of your soul?! Why didn\'t you warn me?!',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'Because you were scared, Nio. And when someone you care about is scared, you don\'t tell them what the shield costs. You just hold it up.',
      },
    ],
  },
  inspect_grove_mural: {
    id: 'inspect_grove_mural',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Etched in silver frost beneath Soul Sight: "A borrowed flame keeps the winter off your skin, until you forget how to strike your own spark."',
        effect: 'whisper',
        unlockLore: ['lore_borrowed_cost'],
      },
    ],
  },
  inspect_silver_mirror: {
    id: 'inspect_silver_mirror',
    lines: (state: GameState): DialogueLine[] => {
      if (!state.flags['boss_mirror_done']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'Your reflection watches you calmly, standing slightly taller than you feel.' }];
      }
      if (state.flags['ng_plus_run'] && (state.flags['seen_amber_ever'] || state.flags['seen_iron_ever'])) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: state.flags['seen_amber_ever']
              ? 'For a split second, the silver glass shows an older dusk where you never let go of the lantern... then the image clears into your own steady eyes.'
              : 'For a split second, the silver glass shows splintered brass scattered across a cold morning... then it softens back into your own steady eyes.',
          },
        ];
      }
      if (state.reliance >= 4) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'In the silver glass, Auren\'s golden aura still wraps tightly around your shoulders, sheltering you from the wind.' }];
      }
      return [{ speaker: 'Narrator', voice: 'narrator', text: 'In the silver glass, you see yourself: small, windblown, lantern held low, and standing steadily on your own two feet.' }];
    },
  },
  boss_mirror_intro: {
    id: 'boss_mirror_intro',
    lines: (state: GameState): DialogueLine[] => [
      {
        speaker: 'The Mirror of Borrowed Faces',
        voice: 'spirit',
        expression: 'neutral',
        text:
          state.invokeCount >= 3
            ? 'Ah, the courier who hides behind an ancient giant. Tell me, if the lantern goes out tonight, does anything of you remain?'
            : 'Ah, the quiet courier who carries an ancient sun in a cracked jar. Tell me, whose courage brought you this far?',
      },
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'determined',
        text: 'I don\'t have all the answers yet. But I\'m not running away from looking at myself anymore.',
        startBattle: 'mirror_faces',
      },
    ],
  },
  post_mirror_soothe: {
    id: 'post_mirror_soothe',
    lines: [
      {
        speaker: 'The Mirror of Borrowed Faces',
        voice: 'spirit',
        expression: 'warm',
        text: 'Good. Then walk east to the Cathedral, and remember what you saw here when the tide asks you to let go.',
        effect: 'flash_white',
      },
    ],
  },
  post_mirror_shatter: {
    id: 'post_mirror_shatter',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The glass explodes into a thousand cold needles, scattering your reflection across the frost.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'Breaking a mirror doesn\'t change what it showed us, Nio... Still, the Bell of Names awaits.',
      },
    ],
  },
  interact_bell_4: {
    id: 'interact_bell_4',
    lines: (state: GameState): DialogueLine[] => {
      if (!state.flags['boss_mirror_done']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'Silver shards orbit the Bell of Names, keeping it silent.' }];
      }
      if (state.flags['bell_4_rung']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'The Bell of Names rings faintly whenever the orchard wind passes.' }];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'You strike the Bell of Names. Its crystalline note rings across the entire valley, four notes of the five-bell chord now singing together.',
          effect: 'bell_toll',
          ringBell: 4,
          setFlags: ['bell_4_rung'],
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'sad',
          text: 'Only one bell left now, Nio. The Great Dusk-Bell past the Sunken Cathedral... Once we walk east, we are near the end of our road.',
        },
      ];
    },
  },
  locked_cathedral_gate: {
    id: 'locked_cathedral_gate',
    lines: [{ speaker: 'Narrator', voice: 'narrator', text: 'The silver archway east remains closed until the Bell of Names is rung.' }],
  },

  // ================= SUNKEN CATHEDRAL & HIDDEN CRYPT =================
  inspect_statue_lyra: {
    id: 'inspect_statue_lyra',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'A weathered marble statue of a smiling Keeper holding a lowered lantern. The plinth reads: "Lyra, who rang the old age closed with open hands."',
        unlockLore: ['lore_first_keeper'],
      },
    ],
  },
  inspect_statue_auren: {
    id: 'inspect_statue_auren',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'An empty pedestal. Its nameplate was chiselled away from the inside, by someone who didn\'t feel worthy of standing beside the Keepers before them.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: '...Please don\'t look at that one too long, Nio.',
      },
    ],
  },
  inspect_crypt_seal: {
    id: 'inspect_crypt_seal',
    lines: (state: GameState): DialogueLine[] => {
      if (state.flags['crypt_unlocked']) {
        return [{ speaker: 'Narrator', voice: 'narrator', text: 'The silver seal lies open, revealing stone stairs descending beneath the nave.' }];
      }
      const qualified = state.shardsFound.length >= 5 || state.loreUnlocked.length >= 10;
      if (qualified) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'Your Constellation memories resonate with the bricked stairway! Silver runes bloom across the floor, and the hidden passage opens.',
            effect: 'flash_white',
            setFlags: ['crypt_unlocked'],
          },
          {
            speaker: 'Auren',
            voice: 'auren',
            expression: 'surprised',
            text: 'Wait, Nio, that stairway leads to Lyra\'s tomb... I bricked it over a hundred years ago because I couldn\'t face her. Are you sure you want to go down there?',
          },
        ];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: `A silver seal covers a hidden stairway. It hums faintly, asking for deeper understanding (${state.shardsFound.length}/5 Memory Shards or ${state.loreUnlocked.length}/10 Constellation memories).`,
        },
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'Hint: You can take the Ferry Skiff on the south side of the Nave back to explore earlier regions if you wish.',
        },
      ];
    },
  },
  locked_crypt_seal: {
    id: 'locked_crypt_seal',
    lines: [{ speaker: 'Narrator', voice: 'narrator', text: 'Inspect the silver Crypt Seal beside the stairs to unlock this hidden descent.' }],
  },
  npc_sable_cathedral: {
    id: 'npc_sable_cathedral',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Sable',
            voice: 'sable',
            expression: 'warm',
            text: 'Look at how the stained glass throws real morning gold across the water now! Stay as long as you want, Nio.',
          },
        ];
      }
      return [
        {
          speaker: 'Sable',
          voice: 'sable',
          expression: 'warm',
          text: 'Made it all the way to the Cathedral, huh? Look at the water here: no ripples except the ones you make.',
        },
        {
          speaker: 'Sable',
          voice: 'sable',
          expression: 'neutral',
          text: state.flags['crypt_unlocked']
            ? 'You opened the stairway beneath the nave! Whatever you find down there, carry it with both hands.'
            : 'By the way, my compass spins wildly near the northwest floor seal. If you\'ve gathered enough memories or shards, inspect it. There\'s a whole hidden room below us.',
        },
        {
          speaker: 'Sable',
          voice: 'sable',
          expression: state.shatteredSpirits.length >= 2 ? 'sad' : 'warm',
          text:
            state.soothedSpirits.length >= 3
              ? 'People all the way back in Lyr say the air feels lighter since you passed through. Whatever waits on the Quiet Sea... I\'m glad I met you on the arches, Nio.'
              : state.shatteredSpirits.length >= 2
              ? 'You cut through the valley fast, Nio. Just remember... you don\'t have to break everything that scares you. Be careful out on the Quiet Sea.'
              : 'And Nio? Whatever happens out on the Quiet Sea... I\'m glad I met you on the arches.',
        },
      ];
    },
  },

  inspect_lyra_tomb: {
    id: 'inspect_lyra_tomb',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Etched in silver along the rim of the quiet tomb: "To my stubborn apprentice Auren: when your turn comes, do not carry the whole coast on your back. Put the lantern down, and meet me past the tide."',
        unlockLore: ['lore_first_keeper', 'lore_unspoken_name'],
      },
    ],
  },
  boss_echo_intro: {
    id: 'boss_echo_intro',
    lines: [
      {
        speaker: 'Lyra\'s Echo',
        voice: 'spirit',
        expression: 'warm',
        text: 'A lantern with two heartbeats... Ah. So Auren finally found someone who walks beside them instead of behind them.',
      },
      {
        speaker: 'Lyra\'s Echo',
        voice: 'spirit',
        expression: 'warm',
        text: 'Before you step onto the Quiet Sea, dance one resonance with an old Keeper. Let me see the strength you\'ve grown.',
        startBattle: 'silent_echo',
      },
    ],
  },
  post_echo_soothe: {
    id: 'post_echo_soothe',
    lines: [
      {
        speaker: 'Lyra\'s Echo',
        voice: 'spirit',
        expression: 'warm',
        text: 'Beautifully done, Nio. Tell Auren I kept a seat warm beyond the horizon. And tell them... they were a good Keeper.',
        effect: 'flash_gold',
        unlockLore: ['lore_unspoken_name'],
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: '...She waited for me? All this time, I thought she would turn her face away. Thank you for bringing me down here, Nio.',
      },
    ],
  },
  post_echo_shatter: {
    id: 'post_echo_shatter',
    lines: [
      {
        speaker: 'Lyra\'s Echo',
        voice: 'spirit',
        expression: 'sad',
        text: 'Fierce as winter wind... Remember, Nio: strength without gentleness is only another kind of cage.',
      },
    ],
  },

  // ================= DUSK OVERLOOK CAMPFIRE =================
  locked_need_campfire: {
    id: 'locked_need_campfire',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'Wait a minute before we step onto the sea, Nio. Come sit by the campfire with me. There\'s something I need to tell you first.',
      },
    ],
  },
  campfire_farewell: {
    id: 'campfire_farewell',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'Warm ash rests inside the stone ring beside two tin cups. Sunlight glints gently off the open eastern horizon.',
            delta: { hp: 999, tea: 4 },
            effect: 'heal',
          },
        ];
      }
      if (state.flags['had_campfire_talk']) {
        return [
          {
            speaker: 'Auren',
            voice: 'auren',
            expression: 'warm',
            text: 'Whenever you\'re ready, Nio. The Quiet Sea lies just east of the pier.',
            delta: { hp: 999, tea: 4 },
            effect: 'heal',
          },
        ];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'You pour the last warm chamomile into two tin cups and set one beside the cracked brass lantern. The twilight ocean stretches out endlessly, smooth as dark glass.',
          delta: { hp: 999, tea: 4 },
          effect: 'heal',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'warm',
          text: 'Do you remember when you fell into the cellar? You muttered an apology to the rotten pier planks for breaking them.',
        },
        {
          speaker: 'Nio',
          voice: 'nio',
          expression: 'warm',
          text: 'Hey, they were very old planks.',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'sad',
          text:
            state.invokeCount >= 4
              ? 'Heh... You leaned on my flame whenever the dark pressed close, and I was glad to shield you. Still, I can feel how little of my own wick is left now.'
              : state.soothedSpirits.length >= 3
              ? 'Heh... Every restless soul we met along the way, you listened to them instead of just striking. You showed me a gentler kind of courage than I ever had.'
              : state.shatteredSpirits.length >= 2
              ? 'Heh... You grew fierce out there, Nio. Stronger than I expected. I only hope your hands haven\'t forgotten how to be gentle too.'
              : 'Heh... Nio, I need to be honest with you now. No more half-truths to spare your feelings.',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'sad',
          text: 'The fifth bell, the Great Dusk-Bell out on the Quiet Sea, won\'t ring while my flame is still chained to your lantern. Because my soul IS the wedge holding the dusk in place.',
          unlockLore: ['lore_shadow_growth'],
        },
        {
          speaker: 'Nio',
          voice: 'nio',
          expression: 'surprised',
          text: 'Wait... if we ring the Great Bell... you\'ll be gone?',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'warm',
          text: 'I\'ll finally be able to cross the Quiet Sea and rest. And you... you\'ll wake up in a valley where time moves again. Where you get to grow older, make mistakes, lose things, love new things, live your own life.',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'determined',
          text: 'But I can\'t leave while I\'m still wondering whether you\'ll be alright without me. Out on that water... I am going to step out of this lantern, and face you properly. One last duel.',
        },
        {
          speaker: 'Nio',
          voice: 'nio',
          expression: 'sad',
          text: 'Auren... I don\'t want to fight you.',
          choices: [
            {
              text: '"If facing you is what lets you finally rest, I\'ll stand across from you."',
              next: 'campfire_reply_brave',
              delta: { empathy: 2, resolve: 2 },
            },
            {
              text: '"Can\'t we just stay here a little longer? Why does everything have to end?"',
              next: 'campfire_reply_cling',
              delta: { reliance: 2 },
            },
          ],
        },
      ];
    },
  },
  campfire_reply_brave: {
    id: 'campfire_reply_brave',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text: 'Look how far you\'ve come since that flooded cellar... Take as much time as you need, Nio. When you step east onto the sea, I\'ll be waiting.',
        setFlags: ['had_campfire_talk'],
      },
    ],
  },
  campfire_reply_cling: {
    id: 'campfire_reply_cling',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'I asked that exact question a hundred years ago, Nio. And it turned the whole valley into a museum of grief. Come out to the sea when you\'re ready, and we\'ll find our answer together.',
        setFlags: ['had_campfire_talk'],
      },
    ],
  },

  // ================= QUIET SEA FINALE =================
  finale_pre_duel: {
    id: 'finale_pre_duel',
    lines: (state: GameState): DialogueLine[] => [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'As you walk across the mirror ocean, the cracked brass lantern grows feather-light in your hand. Its golden-blue flame rises into the starlit air, taking tall, radiant human shape before the Great Dusk-Bell.',
        effect: 'flash_gold',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'radiant',
        text: 'Here we are, Nio. No shadows left to hide behind. Just you, me, and the bell I was too afraid to ring.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'warm',
        text:
          state.flags['lyra_blessing']
            ? 'You even went down to Lyra\'s crypt for me... You always carried a much bigger heart than you gave yourself credit for.'
            : state.flags['ng_plus_run']
            ? 'Strange... standing here on this mirror water feels like a song we have almost finished once before.'
            : 'Every step you took across this valley, every person you sat beside, brought us here.',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'determined',
        text: 'You cannot invoke me now. My strength is standing across from you. Show me your own small flame, Nio. Prove to me that you will be alright when the sun comes up!',
        startBattle: 'auren_finale',
      },
    ],
  },

  finale_choice_soothe: {
    id: 'finale_choice_soothe',
    lines: (state: GameState): DialogueLine[] => {
      const hasSecret = !!state.flags['lyra_blessing'] && state.loreUnlocked.length >= 10;
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'The starlit storm dissolves into gentle, falling embers. Auren\'s blade of light vanishes. They sink to one knee upon the quiet water, smiling with eyes finally unburdened.',
          effect: 'flash_gold',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'warm',
          text: 'You stood your ground... without borrowing a single spark from me. Oh, Nio, you were never weak. You just needed someone to remind you until you believed it yourself.',
        },
        {
          speaker: 'Auren',
          voice: 'auren',
          expression: 'fading',
          text: 'The Great Dusk-Bell is right behind me. The choice is yours. What kind of morning do you want?',
          choices: [
            ...(hasSecret
              ? [
                  {
                    text: 'Embrace Auren, whisper Lyra\'s words, and ring the Great Bell together',
                    next: 'ending_trigger_echo',
                  },
                ]
              : []),
            {
              text: 'Ring the Great Dusk-Bell and let Auren rest in peace',
              next: 'ending_trigger_dawn',
            },
            {
              text: 'Refuse the bell · hold onto Auren in the twilight forever',
              next: 'ending_trigger_amber',
            },
          ],
        },
      ];
    },
  },

  finale_choice_shatter: {
    id: 'finale_choice_shatter',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'Your final strike rings like shattered brass across the silent sea. Auren staggers back, their golden mantle splintering into pale sparks.',
        effect: 'shake',
      },
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'fading',
        text: '...You really did become strong, Nio. Stronger than I ever was. Just... promise me you won\'t harden your heart so much that nothing can reach it anymore.',
      },
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'The Great Dusk-Bell looms before you. What will you do?',
        choices: [
          {
            text: 'Shatter the cracked lantern and force the dawn alone',
            next: 'ending_trigger_iron',
          },
          {
            text: 'Lower your hand, apologize softly, and ring the bell cleanly',
            next: 'ending_trigger_dawn',
          },
        ],
      },
    ],
  },

  ending_trigger_dawn: {
    id: 'ending_trigger_dawn',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'fading',
        text: 'Thank you for walking with me, Nio. Live a loud, messy, wonderful life for both of us... Goodbye.',
        effect: 'bell_toll',
        ringBell: 5,
        triggerEnding: 'dawn',
      },
    ],
  },
  ending_trigger_echo: {
    id: 'ending_trigger_echo',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'radiant',
        text: 'Lyra is really waiting past the horizon...? Hah... then this isn\'t even a sad goodbye. Take care of the morning for me, my friend.',
        effect: 'bell_toll',
        ringBell: 5,
        triggerEnding: 'echo',
      },
    ],
  },
  ending_trigger_amber: {
    id: 'ending_trigger_amber',
    lines: [
      {
        speaker: 'Auren',
        voice: 'auren',
        expression: 'sad',
        text: 'Oh, Nio... you chose to keep me here? I will stay beside you as long as you ask... even if the sun never rises again.',
        effect: 'fade_slow',
        triggerEnding: 'amber',
      },
    ],
  },
  ending_trigger_iron: {
    id: 'ending_trigger_iron',
    lines: [
      {
        speaker: 'Narrator',
        voice: 'narrator',
        text: 'You strike the brass lantern against the Great Bell. Both shatter with a blinding flash, tearing the twilight apart by sheer force.',
        effect: 'flash_white',
        ringBell: 5,
        triggerEnding: 'iron',
      },
    ],
  },

  interact_great_bell: {
    id: 'interact_great_bell',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'The Great Dusk-Bell sways softly in the clean morning breeze, its warm bronze quiet after a century of silence.',
          },
        ];
      }
      if (state.flags['finale_complete']) {
        return [
          {
            speaker: 'Narrator',
            voice: 'narrator',
            text: 'The Great Dusk-Bell hums softly above the mirror sea. Its chord waits for your final choice, or you may walk west back to the Vale.',
            choices: [
              { text: 'Stand before the Bell and choose your ending', next: state.flags['finale_shattered'] ? 'finale_choice_shatter' : 'finale_choice_soothe' },
              { text: 'Step back quietly' },
            ],
          },
        ];
      }
      return [
        {
          speaker: 'Narrator',
          voice: 'narrator',
          text: 'The Great Dusk-Bell towers above the mirror sea, silent since the Year of Quiet Rain.',
        },
      ];
    },
  },

  // ================= OPTIONAL COMPANION TALKS IN EVERY ROOM =================
  auren_wharf_cellar: {
    id: 'auren_wharf_cellar',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'Damp down here, isn\'t it? Use Soul Sight to check the walls. Old Keepers hated leaving rooms without a secret.' },
    ],
  },
  auren_wharf_pier: {
    id: 'auren_wharf_pier',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [{ speaker: 'Nio', voice: 'nio', expression: 'warm', text: 'The brass lantern is quiet and cool at my hip now. Yet somehow... it still feels like you\'re walking right beside me, Auren.' }];
      }
      return [
        { speaker: 'Auren', voice: 'auren', expression: 'sad', text: 'Maren has been sanding that same cedar boat for decades... People hold onto unfinished work because finishing means admitting what comes next.' },
      ];
    },
  },
  auren_reedmere: {
    id: 'auren_reedmere',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'Whenever you see a broken bridge or strange shimmer, use Soul Sight. My memory still remembers where the old timber stood.' },
    ],
  },
  auren_lyr_square: {
    id: 'auren_lyr_square',
    lines: (state: GameState): DialogueLine[] => {
      if (state.epilogueMode) {
        return [{ speaker: 'Nio', voice: 'nio', expression: 'warm', text: 'Look at Lyr in real daylight, Auren. Even the ash washed away.' }];
      }
      return [
        { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'Lyr smells like chamomile and woodsmoke. I love this town... even if it feels like a snowglobe nobody dared to shake.' },
      ];
    },
  },
  auren_teahouse: {
    id: 'auren_teahouse',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'Talia pours two cups every evening. Don\'t pity her. Sometimes a ritual is the only bridge that keeps a heart from breaking.' },
    ],
  },
  auren_archive: {
    id: 'auren_archive',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'neutral', text: 'Corin keeps immaculate records. Try Soul Sight near the back wall. Archivists always hide the pages that hurt to read.' },
    ],
  },
  auren_hearth_hall: {
    id: 'auren_hearth_hall',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'sad', text: 'Twelve chairs. Someone loved their family so fiercely that the fire itself refused to go cold.' },
    ],
  },
  auren_viaduct_gate: {
    id: 'auren_viaduct_gate',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'I like that Sable kid. Anyone stubborn enough to map a frozen valley has the right spirit.' },
    ],
  },
  auren_viaduct_chimes: {
    id: 'auren_viaduct_chimes',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'Three bronze chimes. Read the Tuner\'s Stone, or look upward with Soul Sight to hear the old Keeper\'s chord.' },
    ],
  },
  auren_viaduct_span: {
    id: 'auren_viaduct_span',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'determined', text: 'Don\'t look down at the mist. Keep Soul Sight steady and walk straight across. I\'ve got you.' },
    ],
  },
  auren_viaduct_belfry: {
    id: 'auren_viaduct_belfry',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'sad', text: 'Five minutes to midnight... We all have a minute in our lives we wish we could wedge an iron pin into.' },
    ],
  },
  auren_orchard_entry: {
    id: 'auren_orchard_entry',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'neutral', text: 'Every glass fruit in this orchard holds a real hour someone couldn\'t let pass. Touch them gently, Nio.' },
    ],
  },
  auren_orchard_grove: {
    id: 'auren_orchard_grove',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'sad', text: 'You\'re seeing all my worst mistakes laid out in silver glass... Thank you for not dropping the lantern.' },
    ],
  },
  auren_orchard_mirror: {
    id: 'auren_orchard_mirror',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'A mirror never lies about who is carrying whom. Whatever it shows you, Nio, you are already braver than you think.' },
    ],
  },
  auren_cathedral_nave: {
    id: 'auren_cathedral_nave',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'sad', text: 'This is where Keepers used to take their vows. Look at the reflections in the water... it feels like standing inside the sky.' },
    ],
  },
  auren_crypt: {
    id: 'auren_crypt',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'sad', text: 'Lyra taught me everything I know about ringing bells... and nothing about how to say goodbye to my teacher.' },
    ],
  },
  auren_overlook: {
    id: 'auren_overlook',
    lines: [
      { speaker: 'Auren', voice: 'auren', expression: 'warm', text: 'Sit by the fire with me a little while, Nio. The sea isn\'t going anywhere.' },
    ],
  },
  auren_quiet_sea: {
    id: 'auren_quiet_sea',
    lines: [
      { speaker: 'Nio', voice: 'nio', expression: 'determined', text: 'The lantern is empty in my hand now. Auren is waiting ahead by the Great Bell.' },
    ],
  },
  epilogue_reflect: {
    id: 'epilogue_reflect',
    lines: [
      {
        speaker: 'Nio',
        voice: 'nio',
        expression: 'warm',
        text: 'The brass lantern hangs cool and quiet at my hip now. Morning light feels warm on my shoulders... thank you for walking with me until I could stand on my own, Auren.',
      },
    ],
  },
};
