import { GameState } from '../types';

export interface GameTask {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  active?: boolean;
}

export interface TaskSnapshot {
  currentMain: { title: string; detail: string };
  mainTasks: GameTask[];
  sideTasks: GameTask[];
}

export function getTasks(state: GameState): TaskSnapshot {
  if (state.epilogueMode) {
    return {
      currentMain: {
        title: 'Walk the Sunlit Vale',
        detail: 'Visit Maren at the Wharf and your friends in the Village of Lyr.',
      },
      mainTasks: [
        { id: 't_epilogue', title: 'Walk the Sunlit Vale', detail: 'Speak with old friends beneath the first morning sun.', done: false, active: true },
      ],
      sideTasks: [],
    };
  }

  const leftCellar = state.visitedRooms.includes('wharf_pier');
  const bell1 = !!state.flags['bell_1_rung'];
  const bell2 = !!state.flags['bell_2_rung'];
  const chimesSolved = !!state.flags['chime_puzzle_solved'];
  const bell3 = !!state.flags['bell_3_rung'];
  const bell4 = !!state.flags['bell_4_rung'];
  const campfire = !!state.flags['had_campfire_talk'];
  const finale = !!state.flags['finale_complete'];

  const rawMain: Array<{ id: string; title: string; detail: string; done: boolean }> = [
    {
      id: 'm_cellar',
      title: 'Escape the Flooded Cellar',
      detail: 'Climb the stone stairs north to the Drowned Wharf and speak with Old Maren.',
      done: leftCellar,
    },
    {
      id: 'm_bell1',
      title: 'Ring the First Bell (Reedmere)',
      detail: 'Head east from the Wharf into Reedmere. Use Soul Sight to cross the broken bridge and ring the Bell of Arrival.',
      done: bell1,
    },
    {
      id: 'm_bell2',
      title: 'Ring the Second Bell (Village of Lyr)',
      detail: 'Travel north into Lyr, visit Talia & Corin, then enter the Empty Banquet Hall east to awaken the Bell of Warmth.',
      done: bell2,
    },
    {
      id: 'm_chimes',
      title: 'Unlock the Viaduct Gallery',
      detail: 'Go east from Lyr onto the Clockwork Viaduct and strike the Three Bronze Chimes in the Keeper\'s chord.',
      done: chimesSolved,
    },
    {
      id: 'm_bell3',
      title: 'Ring the Third Bell (Clocktower)',
      detail: 'Cross the Broken Span using Soul Sight and reach the Stopped Clocktower to awaken the Bell of Hours.',
      done: bell3,
    },
    {
      id: 'm_bell4',
      title: 'Ring the Fourth Bell (Glass Orchard)',
      detail: 'Climb north into the Glass Orchard, inspect the memory grove, and face the Hall of Reflections.',
      done: bell4,
    },
    {
      id: 'm_campfire',
      title: 'Rest at the Dusk Overlook',
      detail: 'Cross the Sunken Cathedral east to the pier and sit by the campfire with Auren.',
      done: campfire,
    },
    {
      id: 'm_bell5',
      title: 'Cross the Quiet Sea',
      detail: 'Step east onto the mirror ocean toward the Great Dusk-Bell.',
      done: finale,
    },
  ];

  let foundActive = false;
  let currentMain = { title: 'Cross the Quiet Sea', detail: 'Step east toward the Great Dusk-Bell.' };
  const mainTasks: GameTask[] = rawMain.map((t) => {
    if (!t.done && !foundActive) {
      foundActive = true;
      currentMain = { title: t.title, detail: t.detail };
      return { ...t, active: true };
    }
    return { ...t, active: false };
  });

  const sideTasks: GameTask[] = [
    {
      id: 's_ledger',
      title: 'Secrets of the Archive',
      detail: 'Use Soul Sight along the north wall inside Corin\'s Archive in Lyr.',
      done: state.loreUnlocked.includes('lore_hearth_oath'),
    },
    {
      id: 's_letter',
      title: 'Talia\'s Hidden Note',
      detail: 'Use Soul Sight inside Talia\'s Teahouse to uncover what waits behind the frame.',
      done: state.loreUnlocked.includes('lore_talia_cups') && state.visitedRooms.includes('lyr_teahouse'),
    },
    {
      id: 's_shards',
      title: `Gather Memory Shards (${state.shardsFound.length}/12)`,
      detail: 'Find crystallized echoes hidden across the Vale—some appear only in Soul Sight.',
      done: state.shardsFound.length >= 12,
    },
    {
      id: 's_crypt',
      title: 'The Bricked Stairway',
      detail: 'Unseal the hidden Crypt beneath the Sunken Cathedral Nave (requires 5 Shards or 10 Constellation memories).',
      done: !!state.flags['boss_echo_done'],
    },
  ];

  return { currentMain, mainTasks, sideTasks };
}
