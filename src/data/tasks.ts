import { GameState } from '../types';

export interface TaskSnapshot {
  currentMain: { title: string; detail: string };
}

export function getTasks(state: GameState): TaskSnapshot {
  if (state.epilogueMode) {
    return {
      currentMain: {
        title: 'Walk the Sunlit Vale',
        detail: 'Wander the sunlit coast and speak with your friends beneath the first morning sky.',
      },
    };
  }

  if (!state.visitedRooms.includes('wharf_pier')) {
    return {
      currentMain: {
        title: 'Find a Way Out',
        detail: 'Follow the stone stairs north from the flooded cellar.',
      },
    };
  }

  if (!state.flags['bell_1_rung']) {
    if (!state.visitedRooms.includes('reedmere_path')) {
      return {
        currentMain: {
          title: 'Explore the Wharf',
          detail: 'Speak with the builder by the hull, then follow the timber road east into the mist.',
        },
      };
    }
    return {
      currentMain: {
        title: 'Cross the Broken Crossing',
        detail: 'Use Soul Sight to reveal the hidden span across the reedwater and awaken the bell beyond.',
      },
    };
  }

  if (!state.flags['bell_2_rung']) {
    if (!state.visitedRooms.includes('lyr_square')) {
      return {
        currentMain: {
          title: 'Follow the Road North',
          detail: 'Take the northern lantern path out of Reedmere.',
        },
      };
    }
    if (!state.visitedRooms.includes('lyr_hearth_hall')) {
      return {
        currentMain: {
          title: 'Visit the Village',
          detail: 'Speak with the villagers in Lyr and investigate the tall doors along the eastern lane.',
        },
      };
    }
    return {
      currentMain: {
        title: 'Quiet the Eastern Hall',
        detail: 'Face the lingering grief inside the Banquet Hall.',
      },
    };
  }

  if (!state.flags['chime_puzzle_solved']) {
    return {
      currentMain: {
        title: 'Travel East from Lyr',
        detail: 'Follow the eastern stone arches past the village and listen closely to the bronze chimes.',
      },
    };
  }

  if (!state.flags['bell_3_rung']) {
    return {
      currentMain: {
        title: 'Cross the Stone Span',
        detail: 'Continue east along the arches toward the silent tower.',
      },
    };
  }

  if (!state.flags['bell_4_rung']) {
    return {
      currentMain: {
        title: 'Ascend Beyond the Tower',
        detail: 'Step through the northern doorway from the clocktower landing.',
      },
    };
  }

  if (!state.visitedRooms.includes('cathedral_nave')) {
    return {
      currentMain: {
        title: 'Continue Eastward',
        detail: 'Walk through the eastern archway beyond the mirror hall.',
      },
    };
  }

  if (!state.flags['had_campfire_talk']) {
    return {
      currentMain: {
        title: 'Walk Toward the Sea',
        detail: 'Cross the flooded nave to its eastern overlook and rest beside the fire.',
      },
    };
  }

  return {
    currentMain: {
      title: 'Step onto the Quiet Sea',
      detail: 'Walk east across the still water when you are ready.',
    },
  };
}
