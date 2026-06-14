import { useReducer, useMemo, useRef } from 'react';
import { ROUNDS, REROLL_COUNT } from '../config';
import { AVAILABLE_YEARS, squadsByYear } from '../data/squads';
import { generateSpinResults, rerollCountry, freshRandom } from '../utils/rng';
import {
  getValidGroups,
  canPlayerBePlaced,
  getFitType,
  detectDeadEnd,
  findGroupToRelax,
  formationString,
} from '../utils/formation';

const ACTIONS = {
  SPIN_START:        'SPIN_START',
  SPIN_SETTLE:       'SPIN_SETTLE',
  REROLL:            'REROLL',
  REROLL_SETTLE:     'REROLL_SETTLE',
  REROLL_FROM_BUILD: 'REROLL_FROM_BUILD',
  GO_TO_BUILD:       'GO_TO_BUILD',
  PICK_PLAYER:       'PICK_PLAYER',
  UNDO_PICK:         'UNDO_PICK',
  SELECT_TOKEN:      'SELECT_TOKEN',
  ASSIGN_POSITION:   'ASSIGN_POSITION',
  NEXT_ROUND:        'NEXT_ROUND',
  GO_TO_RESULTS:     'GO_TO_RESULTS',
  NEW_GAME:          'NEW_GAME',
};

function makeInitialState(spinResults) {
  return {
    screen: 'spin',
    round: 1,
    rerollsLeft: REROLL_COUNT,
    spinResults,
    wheelState: {
      yearIdx: null,
      countryIdx: null,
      squad: null,
      phase: 'idle',
    },
    picks: [],
    formation: { GK: 0, DEF: 0, MID: 0, FWD: 0 },
    selectedPickIndex: null,
    emergencyFormation: false,
    emergencyRelaxedGroup: null,
    rerollRandom: null, // stored in ref, not state
  };
}

function resolveSquad(yearIdx, countryIdx) {
  const year = AVAILABLE_YEARS[yearIdx];
  return squadsByYear[year][countryIdx];
}

function gameReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SPIN_START: {
      const { yearIdx, countryIdx } = state.spinResults[state.round - 1];
      return {
        ...state,
        wheelState: {
          yearIdx,
          countryIdx,
          squad: null,
          phase: 'spinning',
        },
      };
    }

    case ACTIONS.SPIN_SETTLE: {
      const { yearIdx, countryIdx } = state.wheelState;
      const squad = resolveSquad(yearIdx, countryIdx);
      return {
        ...state,
        wheelState: { ...state.wheelState, squad, phase: 'settled' },
      };
    }

    case ACTIONS.REROLL: {
      if (state.rerollsLeft <= 0) return state;
      const newCountryIdx = action.newCountryIdx;
      const squad = resolveSquad(state.wheelState.yearIdx, newCountryIdx);
      const newSpinResults = state.spinResults.map((r, i) =>
        i === state.round - 1 ? { ...r, countryIdx: newCountryIdx } : r
      );
      return {
        ...state,
        rerollsLeft: state.rerollsLeft - 1,
        spinResults: newSpinResults,
        wheelState: {
          ...state.wheelState,
          countryIdx: newCountryIdx,
          squad,
          phase: 'rerolling',
        },
      };
    }

    case ACTIONS.REROLL_SETTLE: {
      return {
        ...state,
        wheelState: { ...state.wheelState, phase: 'settled' },
      };
    }

    // Reroll triggered from the Build screen: consumes a reroll, goes back to the
    // Spin screen, and re-spins Wheel 2 (same year, new country).
    case ACTIONS.REROLL_FROM_BUILD: {
      if (state.rerollsLeft <= 0) return state;
      const newCountryIdx = action.newCountryIdx;
      const squad = resolveSquad(state.wheelState.yearIdx, newCountryIdx);
      const newSpinResults = state.spinResults.map((r, i) =>
        i === state.round - 1 ? { ...r, countryIdx: newCountryIdx } : r
      );
      return {
        ...state,
        screen: 'spin',
        rerollsLeft: state.rerollsLeft - 1,
        spinResults: newSpinResults,
        wheelState: {
          ...state.wheelState,
          countryIdx: newCountryIdx,
          squad,
          phase: 'rerolling',
        },
      };
    }

    case ACTIONS.GO_TO_BUILD: {
      return { ...state, screen: 'build' };
    }

    case ACTIONS.PICK_PLAYER: {
      const { player, squadMeta } = action;
      const newPick = {
        player,
        squad: squadMeta,
        assignedGroup: null,
        fitType: null,
      };
      return {
        ...state,
        picks: [...state.picks, newPick],
        selectedPickIndex: state.picks.length, // auto-select the new pick
      };
    }

    // Removes the current round's pick so the player can choose again.
    // Also reverses the formation count if the pick was already assigned to a slot.
    // Available until the user clicks Next Round.
    case ACTIONS.UNDO_PICK: {
      if (state.picks.length === 0) return state;
      const lastPick = state.picks[state.picks.length - 1];
      const newPicks = state.picks.slice(0, -1);
      const newFormation = lastPick.assignedGroup
        ? { ...state.formation, [lastPick.assignedGroup]: Math.max(0, state.formation[lastPick.assignedGroup] - 1) }
        : { ...state.formation };
      return {
        ...state,
        picks: newPicks,
        formation: newFormation,
        selectedPickIndex: null,
        // emergencyFormation is intentionally preserved — undoing a single pick
        // doesn't retroactively clear emergency status set by earlier assignments.
      };
    }

    case ACTIONS.SELECT_TOKEN: {
      return { ...state, selectedPickIndex: action.index };
    }

    case ACTIONS.ASSIGN_POSITION: {
      const { pickIndex, group } = action;
      const pick = state.picks[pickIndex];
      if (!pick) return state;

      const fitType = getFitType(pick.player, group);
      const newPicks = state.picks.map((p, i) =>
        i === pickIndex ? { ...p, assignedGroup: group, fitType } : p
      );
      const newFormation = {
        ...state.formation,
        [group]: state.formation[group] + 1,
      };

      // Spec §6: check for dead-end after each assignment
      let emergencyFormation = state.emergencyFormation;
      let emergencyRelaxedGroup = state.emergencyRelaxedGroup;
      if (!emergencyFormation) {
        const unassignedPicks = newPicks.filter(p => p.assignedGroup === null);
        const totalAssigned = Object.values(newFormation).reduce((s, v) => s + v, 0);
        if (totalAssigned < 7 && detectDeadEnd(unassignedPicks.map(p => p.player), newFormation)) {
          emergencyRelaxedGroup = findGroupToRelax(newFormation);
          emergencyFormation = true;
          console.warn('[RetroKit] Dead-end detected — relaxing minimum for', emergencyRelaxedGroup,
            '— see spec §6 for cleaner long-term solutions');
        }
      }

      return {
        ...state,
        picks: newPicks,
        formation: newFormation,
        selectedPickIndex: null,
        emergencyFormation,
        emergencyRelaxedGroup,
      };
    }

    case ACTIONS.NEXT_ROUND: {
      if (state.round >= ROUNDS) return state;
      return {
        ...state,
        screen: 'spin',
        round: state.round + 1,
        wheelState: { yearIdx: null, countryIdx: null, squad: null, phase: 'idle' },
        selectedPickIndex: null,
      };
    }

    case ACTIONS.GO_TO_RESULTS: {
      return { ...state, screen: 'results' };
    }

    case ACTIONS.NEW_GAME: {
      return makeInitialState(action.spinResults);
    }

    default:
      return state;
  }
}

export function useGameEngine() {
  const rerollRandomRef = useRef(freshRandom());
  const initialSpinResults = useMemo(() => generateSpinResults(Math.floor(Math.random() * 0x100000000)), []);
  const [state, dispatch] = useReducer(gameReducer, null, () => makeInitialState(initialSpinResults));

  const validGroups = useMemo(
    () => getValidGroups(state.formation, state.emergencyRelaxedGroup),
    [state.formation, state.emergencyRelaxedGroup]
  );

  const currentPick = state.picks[state.picks.length - 1] ?? null;
  const currentRoundPick = state.round <= state.picks.length ? state.picks[state.round - 1] : null;
  const currentPickAssigned = currentRoundPick?.assignedGroup != null;

  const squadPlayers = state.wheelState.squad?.players ?? [];
  const disabledPlayers = new Set(
    squadPlayers
      .filter(p => !canPlayerBePlaced(p, validGroups))
      .map(p => p.name)
  );

  function spinStart() {
    dispatch({ type: ACTIONS.SPIN_START });
  }

  function spinSettle() {
    dispatch({ type: ACTIONS.SPIN_SETTLE });
  }

  function goToBuild() {
    dispatch({ type: ACTIONS.GO_TO_BUILD });
  }

  function doReroll() {
    if (state.rerollsLeft <= 0) return;
    const newCountryIdx = rerollCountry(
      state.wheelState.yearIdx,
      state.wheelState.countryIdx,
      rerollRandomRef.current
    );
    dispatch({ type: ACTIONS.REROLL, newCountryIdx });
  }

  function rerollFromBuild() {
    if (state.rerollsLeft <= 0) return;
    const newCountryIdx = rerollCountry(
      state.wheelState.yearIdx,
      state.wheelState.countryIdx,
      rerollRandomRef.current
    );
    dispatch({ type: ACTIONS.REROLL_FROM_BUILD, newCountryIdx });
  }

  function undoPick() {
    dispatch({ type: ACTIONS.UNDO_PICK });
  }

  function rerollSettle() {
    dispatch({ type: ACTIONS.REROLL_SETTLE });
  }

  function pickPlayer(player) {
    const squad = state.wheelState.squad;
    dispatch({
      type: ACTIONS.PICK_PLAYER,
      player,
      squadMeta: { year: squad.year, country: squad.country },
    });
  }

  function selectToken(index) {
    dispatch({ type: ACTIONS.SELECT_TOKEN, index });
  }

  function assignPosition(pickIndex, group) {
    dispatch({ type: ACTIONS.ASSIGN_POSITION, pickIndex, group });
  }

  function nextRound() {
    if (state.round >= ROUNDS) {
      dispatch({ type: ACTIONS.GO_TO_RESULTS });
    } else {
      dispatch({ type: ACTIONS.NEXT_ROUND });
    }
  }

  function newGame() {
    rerollRandomRef.current = freshRandom();
    const spinResults = generateSpinResults(Math.floor(Math.random() * 0x100000000));
    dispatch({ type: ACTIONS.NEW_GAME, spinResults });
  }

  const fmtString = formationString(state.formation);

  return {
    state,
    validGroups,
    currentPickAssigned,
    disabledPlayers,
    formationString: fmtString,
    actions: { spinStart, spinSettle, doReroll, rerollSettle, rerollFromBuild, goToBuild, pickPlayer, undoPick, selectToken, assignPosition, nextRound, newGame },
  };
}
