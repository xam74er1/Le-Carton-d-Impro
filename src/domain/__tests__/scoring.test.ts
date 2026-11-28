import { changeFouls, changePoints, totalPoints, type ScoreState } from '../scoring';

const twoTeams: ScoreState = {
  teams: [
    { id: 'blue', fouls: 0, points: 0 },
    { id: 'purple', fouls: 0, points: 0 },
  ],
  penalties: [],
};
const rule = { enabled: true, foulsPerPoint: 3 };

function addFouls(state: ScoreState, teamId: string, count: number, pointsEnabled = true): ScoreState {
  let next = state;
  for (let i = 0; i < count; i++) {
    const result = changeFouls(next, teamId, 1, rule, pointsEnabled);
    next = result.state;
  }
  return next;
}

describe('scoring', () => {
  it('counts fouls without penalty when the rule is disabled', () => {
    let state = twoTeams;
    for (let i = 0; i < 3; i++) state = changeFouls(state, 'blue', 1, { ...rule, enabled: false }, true).state;
    expect(state.teams[0].fouls).toBe(3);
    expect(state.penalties).toHaveLength(0);
  });

  it('gives one point to the opponent on every 3rd foul', () => {
    const state = addFouls(twoTeams, 'blue', 6);
    expect(totalPoints(state, 'purple')).toBe(2);
    expect(totalPoints(state, 'blue')).toBe(0);
  });

  it('does not apply the rule when points are disabled', () => {
    const state = addFouls(twoTeams, 'blue', 3, false);
    expect(state.penalties).toHaveLength(0);
  });

  it('revokes the penalty when the triggering foul is removed', () => {
    let state = addFouls(twoTeams, 'blue', 3);
    const result = changeFouls(state, 'blue', -1, rule, true);
    expect(result.kind).toBe('updated');
    if (result.kind === 'updated') expect(result.revoked).not.toBeNull();
    state = result.state;
    expect(state.teams[0].fouls).toBe(2);
    expect(totalPoints(state, 'purple')).toBe(0);
  });

  it('never goes below zero fouls', () => {
    const result = changeFouls(twoTeams, 'blue', -1, rule, true);
    expect(result.state.teams[0].fouls).toBe(0);
  });

  it('asks for a beneficiary with three teams or more', () => {
    const threeTeams: ScoreState = {
      teams: [...twoTeams.teams, { id: 'green', fouls: 2, points: 0 }],
      penalties: [],
    };
    const result = changeFouls(threeTeams, 'green', 1, rule, true);
    expect(result.kind).toBe('needsBeneficiary');
    if (result.kind === 'needsBeneficiary') expect(result.candidates).toEqual(['blue', 'purple']);
  });

  it('adds manual points to penalty points', () => {
    let state = addFouls(twoTeams, 'blue', 3);
    state = { ...state, teams: changePoints(state.teams, 'purple', 2) };
    expect(totalPoints(state, 'purple')).toBe(3);
    state = { ...state, teams: changePoints(state.teams, 'purple', -5) };
    expect(totalPoints(state, 'purple')).toBe(1);
  });
});
